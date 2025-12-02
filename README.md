# Real-Time Rooms

A lightweight, real-time web application that allows users to create and join chat rooms without any signup or login. Users can create private or public rooms, share invite links, and communicate via text chat, images, videos, and documents.

## Features

- **No Authentication Required** - Guest-only access with auto-generated guest IDs
- **Room Types**:
  - **Public Rooms**: Listed on homepage, anyone can join
  - **Private Rooms**: Invite-only via shareable links
- **Real-Time Chat**: Instant messaging with WebSocket support
- **File Sharing**: Upload and share images, videos, and documents
- **Room Lifecycle**: Rooms automatically close when the owner disconnects
- **Auto-Redirect**: All participants redirected to homepage when room closes

## Tech Stack

### Frontend
- React.js with Vite
- TailwindCSS for styling
- Socket.io-client for WebSocket communication
- Zustand for state management
- React Router for navigation

### Backend
- Node.js + Express
- Socket.io for WebSocket server
- Multer for file uploads
- In-memory room storage

## Installation

1. Install dependencies for all projects:
```bash
npm run install:all
```

Or install separately:
```bash
# Root dependencies
npm install

# Server dependencies
cd server && npm install

# Client dependencies
cd client && npm install
```

## Running the Application

### Development Mode (runs both server and client)
```bash
npm run dev
```

### Run Separately

**Server** (runs on port 3000):
```bash
npm run dev:server
# or
cd server && npm run dev
```

**Client** (runs on port 5173):
```bash
npm run dev:client
# or
cd client && npm run dev
```

## Usage

1. Open your browser to `http://localhost:5173`
2. A guest ID is automatically generated and stored in localStorage
3. Create a room (public or private) or join an existing public room
4. For private rooms, share the invite link with others
5. Chat in real-time and share files
6. When the room owner disconnects, the room closes and all participants are redirected

## File Uploads

- Supported file types:
  - Images: JPG, PNG, GIF
  - Videos: MP4, WebM
  - Documents: PDF, DOC, DOCX
- Maximum file size: 50MB
- Files are stored temporarily in `server/uploads/` and deleted when rooms close

## Environment Variables

Create a `.env` file in the server directory (optional):
```
PORT=3000
CLIENT_URL=http://localhost:5173
```

## Project Structure

```
realtime-rooms/
├── server/
│   ├── server.js          # Express + Socket.io server
│   ├── package.json
│   └── uploads/           # Temporary file storage
├── client/
│   ├── src/
│   │   ├── pages/         # React pages
│   │   ├── store.js       # Zustand store
│   │   └── App.jsx        # Main app component
│   ├── package.json
│   └── vite.config.js
└── package.json           # Root package.json
```

## Deployment

Want to deploy this app for free? Check out our deployment guides:

### 🚀 Vercel + Render (Recommended):
- **[Complete Vercel + Render Guide](VERCEL_RENDER_DEPLOY.md)** - Step-by-step for Vercel + Render
- **[Render Setup Reference](RENDER_SETUP.md)** - Quick Render configuration
- **[Vercel Setup Reference](VERCEL_SETUP.md)** - Quick Vercel configuration

### Other Options:
- **[Quick Deployment Guide](QUICK_DEPLOY.md)** - Get live in 5 minutes (Railway + Vercel)
- **[Detailed Deployment Steps](DEPLOYMENT_STEPS.md)** - Step-by-step instructions
- **[Full Deployment Guide](DEPLOYMENT_GUIDE.md)** - Comprehensive guide with all options

### Recommended Free Hosting:
- **Frontend**: Vercel (always free, excellent performance)
- **Backend**: Render (completely free) or Railway (free $5/month credit)

## Notes

- Rooms are stored in-memory and will be lost on server restart
- For production, consider using Redis for room storage and horizontal scaling
- File uploads are stored locally; consider cloud storage (S3, Firebase) for production

