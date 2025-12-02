import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true
  }
});

app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true
}));
app.use(express.json());
app.use('/uploads', express.static(join(__dirname, 'uploads')));

// Ensure uploads directory exists
const uploadsDir = join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit
  fileFilter: (req, file, cb) => {
    const allowedMimes = [
      'image/jpeg', 'image/jpg', 'image/png', 'image/gif',
      'video/mp4', 'video/webm',
      'application/pdf', 'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only images, videos, and documents are allowed.'));
    }
  }
});

// In-memory room storage
const rooms = new Map();
const userRooms = new Map(); // Maps socketId to roomId

// Room data structure
class Room {
  constructor(roomId, ownerId, name, type, inviteToken = null) {
    this.roomId = roomId;
    this.ownerId = ownerId;
    this.name = name;
    this.type = type; // 'public' or 'private'
    this.inviteToken = inviteToken;
    this.users = new Map(); // Maps socketId to user info
    this.createdAt = new Date();
    this.messages = [];
  }

  addUser(socketId, guestId, displayName) {
    this.users.set(socketId, { guestId, displayName, joinedAt: new Date() });
  }

  removeUser(socketId) {
    this.users.delete(socketId);
  }

  getUserList() {
    return Array.from(this.users.values());
  }

  isOwner(socketId) {
    return this.ownerId === socketId;
  }
}

// Generate invite token
function generateInviteToken() {
  return uuidv4();
}

// Cleanup room and files
function cleanupRoom(roomId) {
  const room = rooms.get(roomId);
  if (!room) return;

  // Delete uploaded files for this room
  room.messages.forEach(msg => {
    if (msg.fileUrl) {
      try {
        // Handle both full URLs and relative paths
        let fileName = msg.fileUrl.split('/').pop();
        // Remove query parameters if any
        fileName = fileName.split('?')[0];
        const filePath = join(uploadsDir, fileName);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      } catch (error) {
        console.error('Error deleting file:', error);
      }
    }
  });

  rooms.delete(roomId);
}

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('create-room', ({ roomName, roomType, guestId, displayName }) => {
    const roomId = uuidv4();
    const inviteToken = roomType === 'private' ? generateInviteToken() : null;
    
    const room = new Room(roomId, socket.id, roomName, roomType, inviteToken);
    room.addUser(socket.id, guestId, displayName);
    rooms.set(roomId, room);
    userRooms.set(socket.id, roomId);

    socket.join(roomId);
    socket.emit('room-created', {
      roomId,
      inviteToken,
      roomName,
      roomType
    });

    io.to(roomId).emit('user-joined', {
      guestId,
      displayName,
      userList: room.getUserList()
    });

    console.log(`Room created: ${roomId} by ${socket.id}`);
  });

  socket.on('join-room', ({ roomId, inviteToken, guestId, displayName }) => {
    const room = rooms.get(roomId);

    if (!room) {
      socket.emit('join-error', { message: 'Room does not exist' });
      return;
    }

    // Check if room is private and token is required
    if (room.type === 'private' && room.inviteToken !== inviteToken) {
      socket.emit('join-error', { message: 'Invalid invite token' });
      return;
    }

    // Check if owner is still connected
    const ownerSocket = io.sockets.sockets.get(room.ownerId);
    if (!ownerSocket || !ownerSocket.connected) {
      socket.emit('join-error', { message: 'Room owner has disconnected. Room is closed.' });
      cleanupRoom(roomId);
      return;
    }

    room.addUser(socket.id, guestId, displayName);
    userRooms.set(socket.id, roomId);
    socket.join(roomId);

    socket.emit('room-joined', {
      roomId,
      roomName: room.name,
      roomType: room.type,
      messages: room.messages.slice(-50), // Last 50 messages
      userList: room.getUserList()
    });

    socket.to(roomId).emit('user-joined', {
      guestId,
      displayName,
      userList: room.getUserList()
    });

    console.log(`User ${socket.id} joined room ${roomId}`);
  });

  socket.on('send-message', ({ message, fileType, fileUrl, fileName, fileSize }) => {
    const roomId = userRooms.get(socket.id);
    if (!roomId) return;

    const room = rooms.get(roomId);
    if (!room) return;

    const user = room.users.get(socket.id);
    if (!user) return;

    const messageData = {
      id: uuidv4(),
      guestId: user.guestId,
      displayName: user.displayName,
      message,
      fileType,
      fileUrl,
      fileName,
      fileSize,
      timestamp: new Date().toISOString()
    };

    room.messages.push(messageData);
    io.to(roomId).emit('new-message', messageData);
  });

  socket.on('disconnect', () => {
    const roomId = userRooms.get(socket.id);
    if (!roomId) {
      console.log('User disconnected:', socket.id);
      return;
    }

    const room = rooms.get(roomId);
    if (!room) {
      userRooms.delete(socket.id);
      return;
    }

    const user = room.users.get(socket.id);
    const isOwner = room.isOwner(socket.id);

    if (isOwner) {
      // Owner disconnected - close room
      console.log(`Owner disconnected, closing room: ${roomId}`);
      io.to(roomId).emit('room-closed', { message: 'Room owner has disconnected. Room is closing.' });
      cleanupRoom(roomId);
      
      // Remove all users from userRooms map
      room.users.forEach((_, socketId) => {
        userRooms.delete(socketId);
      });
    } else {
      // Participant disconnected
      room.removeUser(socket.id);
      userRooms.delete(socket.id);
      
      socket.to(roomId).emit('user-left', {
        guestId: user?.guestId,
        displayName: user?.displayName,
        userList: room.getUserList()
      });
    }

    console.log(`User disconnected from room ${roomId}:`, socket.id);
  });
});

// API Routes
app.get('/api/rooms', (req, res) => {
  const publicRooms = Array.from(rooms.values())
    .filter(room => room.type === 'public')
    .map(room => ({
      roomId: room.roomId,
      name: room.name,
      userCount: room.users.size,
      createdAt: room.createdAt
    }));
  res.json(publicRooms);
});

// File upload endpoint
app.post('/api/upload', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const fileUrl = `/uploads/${req.file.filename}`;
  res.json({
    fileUrl,
    fileName: req.file.originalname,
    fileSize: req.file.size,
    fileType: req.file.mimetype
  });
});

const PORT = process.env.PORT || 3000;
httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

