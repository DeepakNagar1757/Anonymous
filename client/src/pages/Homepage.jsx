import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { io } from 'socket.io-client';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function Homepage() {
  const navigate = useNavigate();
  const { guestId, displayName, setDisplayName, setSocket, setCurrentRoom } = useStore();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [roomName, setRoomName] = useState('');
  const [roomType, setRoomType] = useState('public');
  const [publicRooms, setPublicRooms] = useState([]);
  const [inviteLink, setInviteLink] = useState('');
  const [joinError, setJoinError] = useState('');

  useEffect(() => {
    fetchPublicRooms();
    const interval = setInterval(fetchPublicRooms, 5000); // Refresh every 5 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchPublicRooms = async () => {
    try {
      const response = await fetch(`${API_URL}/api/rooms`);
      const rooms = await response.json();
      setPublicRooms(rooms);
    } catch (error) {
      console.error('Error fetching rooms:', error);
    }
  };

  const handleCreateRoom = () => {
    if (!roomName.trim()) {
      alert('Please enter a room name');
      return;
    }

    // Clean up existing socket if any
    const existingSocket = useStore.getState().socket;
    if (existingSocket) {
      existingSocket.removeAllListeners();
      if (existingSocket.connected) {
        existingSocket.disconnect();
      }
    }

    const socket = io(API_URL);
    setSocket(socket);

    const handleConnect = () => {
      socket.emit('create-room', {
        roomName: roomName.trim(),
        roomType: roomType,
        guestId,
        displayName: displayName || guestId
      });
    };

    const handleRoomCreated = ({ roomId, inviteToken, roomName, roomType }) => {
      setCurrentRoom({ roomId, roomName, roomType });
      if (roomType === 'private' && inviteToken) {
        const link = `${window.location.origin}/room/${roomId}?invite=${inviteToken}`;
        setInviteLink(link);
      }
      // Clean up listeners before navigating
      socket.off('connect', handleConnect);
      socket.off('room-created', handleRoomCreated);
      socket.off('connect_error', handleConnectError);
      navigate(`/room/${roomId}${roomType === 'private' ? `?invite=${inviteToken}` : ''}`);
    };

    const handleConnectError = (error) => {
      console.error('Connection error:', error);
      alert('Failed to connect to server');
      socket.off('connect', handleConnect);
      socket.off('room-created', handleRoomCreated);
      socket.off('connect_error', handleConnectError);
      socket.disconnect();
    };

    socket.on('connect', handleConnect);
    socket.on('room-created', handleRoomCreated);
    socket.on('connect_error', handleConnectError);
  };

  const handleJoinPublicRoom = (roomId) => {
    // Clean up existing socket if any
    const currentSocket = useStore.getState().socket;
    if (currentSocket) {
      currentSocket.removeAllListeners();
      if (currentSocket.connected) {
        currentSocket.disconnect();
      }
    }

    const socket = io(API_URL);
    setSocket(socket);

    const handleConnect = () => {
      socket.emit('join-room', {
        roomId,
        guestId,
        displayName: displayName || guestId
      });
    };

    const handleRoomJoined = (roomData) => {
      setCurrentRoom(roomData);
      // Clean up listeners before navigating
      socket.off('connect', handleConnect);
      socket.off('room-joined', handleRoomJoined);
      socket.off('join-error', handleJoinError);
      navigate(`/room/${roomId}`);
    };

    const handleJoinError = ({ message }) => {
      alert(message);
      socket.off('connect', handleConnect);
      socket.off('room-joined', handleRoomJoined);
      socket.off('join-error', handleJoinError);
      socket.disconnect();
    };

    socket.on('connect', handleConnect);
    socket.on('room-joined', handleRoomJoined);
    socket.on('join-error', handleJoinError);
  };

  const handleJoinByInvite = () => {
    const url = inviteLink.trim();
    if (!url) {
      setJoinError('Please enter an invite link');
      return;
    }

    try {
      const urlObj = new URL(url);
      const pathParts = urlObj.pathname.split('/');
      const roomId = pathParts[pathParts.length - 1];
      const inviteToken = urlObj.searchParams.get('invite');

      if (!roomId) {
        setJoinError('Invalid invite link');
        return;
      }

      // Clean up existing socket if any
      const currentSocket = useStore.getState().socket;
      if (currentSocket) {
        currentSocket.removeAllListeners();
        if (currentSocket.connected) {
          currentSocket.disconnect();
        }
      }

      const socket = io(API_URL);
      setSocket(socket);

      const handleConnect = () => {
        socket.emit('join-room', {
          roomId,
          inviteToken,
          guestId,
          displayName: displayName || guestId
        });
      };

      const handleRoomJoined = (roomData) => {
        setCurrentRoom(roomData);
        // Clean up listeners before navigating
        socket.off('connect', handleConnect);
        socket.off('room-joined', handleRoomJoined);
        socket.off('join-error', handleJoinError);
        navigate(`/room/${roomId}${inviteToken ? `?invite=${inviteToken}` : ''}`);
      };

      const handleJoinError = ({ message }) => {
        setJoinError(message);
        socket.off('connect', handleConnect);
        socket.off('room-joined', handleRoomJoined);
        socket.off('join-error', handleJoinError);
        socket.disconnect();
      };

      socket.on('connect', handleConnect);
      socket.on('room-joined', handleRoomJoined);
      socket.on('join-error', handleJoinError);
    } catch (error) {
      setJoinError('Invalid invite link format');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold text-center text-gray-800 mb-2">
            Real-Time Rooms
          </h1>
          <p className="text-center text-gray-600 mb-8">
            Create or join chat rooms instantly - no signup required
          </p>

          {/* Guest Info */}
          <div className="bg-white rounded-lg shadow-md p-4 mb-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <p className="text-sm text-gray-600">Your Guest ID</p>
                <p className="font-mono text-lg font-semibold text-indigo-600">{guestId}</p>
              </div>
              <div className="flex-1 max-w-xs">
                <label className="block text-sm text-gray-600 mb-1">Display Name (optional)</label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* Create Room Button */}
          <div className="text-center mb-8">
            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-8 rounded-lg shadow-lg transition duration-200 transform hover:scale-105"
            >
              Create Room
            </button>
          </div>

          {/* Create Room Modal */}
          {showCreateModal && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
                <h2 className="text-2xl font-bold mb-4">Create New Room</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Room Name
                    </label>
                    <input
                      type="text"
                      value={roomName}
                      onChange={(e) => setRoomName(e.target.value)}
                      placeholder="Enter room name"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      autoFocus
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Room Type
                    </label>
                    <div className="flex gap-4">
                      <label className="flex items-center">
                        <input
                          type="radio"
                          value="public"
                          checked={roomType === 'public'}
                          onChange={(e) => setRoomType(e.target.value)}
                          className="mr-2"
                        />
                        <span>Public (listed on homepage)</span>
                      </label>
                      <label className="flex items-center">
                        <input
                          type="radio"
                          value="private"
                          checked={roomType === 'private'}
                          onChange={(e) => setRoomType(e.target.value)}
                          className="mr-2"
                        />
                        <span>Private (invite only)</span>
                      </label>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={handleCreateRoom}
                      className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-md transition"
                    >
                      Create
                    </button>
                    <button
                      onClick={() => {
                        setShowCreateModal(false);
                        setRoomName('');
                      }}
                      className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 px-4 rounded-md transition"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Join by Invite Link */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">Join Private Room</h2>
            <div className="flex gap-2">
              <input
                type="text"
                value={inviteLink}
                onChange={(e) => {
                  setInviteLink(e.target.value);
                  setJoinError('');
                }}
                placeholder="Paste invite link here"
                className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                onClick={handleJoinByInvite}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-6 rounded-md transition"
              >
                Join
              </button>
            </div>
            {joinError && (
              <p className="text-red-600 text-sm mt-2">{joinError}</p>
            )}
          </div>

          {/* Public Rooms List */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">Public Rooms</h2>
            {publicRooms.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No public rooms available</p>
            ) : (
              <div className="space-y-2">
                {publicRooms.map((room) => (
                  <div
                    key={room.roomId}
                    className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition"
                  >
                    <div>
                      <h3 className="font-semibold text-gray-800">{room.name}</h3>
                      <p className="text-sm text-gray-500">
                        {room.userCount} {room.userCount === 1 ? 'user' : 'users'}
                      </p>
                    </div>
                    <button
                      onClick={() => handleJoinPublicRoom(room.roomId)}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-md transition"
                    >
                      Join
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

