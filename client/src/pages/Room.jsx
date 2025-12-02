import { useState, useEffect, useRef } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { io } from 'socket.io-client';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function Room() {
  const { roomId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { guestId, displayName, socket, setSocket, setCurrentRoom, currentRoom } = useStore();
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState('');
  const [users, setUsers] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [notification, setNotification] = useState(null);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    let socketInstance = socket;
    let isNewSocket = false;

    if (!socket || !socket.connected) {
      socketInstance = io(API_URL);
      setSocket(socketInstance);
      isNewSocket = true;
    }

    // Get invite token from URL search params
    const inviteToken = searchParams.get('invite');

    const handleConnect = () => {
      socketInstance.emit('join-room', {
        roomId,
        inviteToken,
        guestId,
        displayName: displayName || guestId
      });
    };

    const handleRoomJoined = (roomData) => {
      setCurrentRoom(roomData);
      setMessages(roomData.messages || []);
      setUsers(roomData.userList || []);
    };

    const handleNewMessage = (message) => {
      setMessages((prev) => [...prev, message]);
      scrollToBottom();
    };

    const handleUserJoined = ({ guestId, displayName, userList }) => {
      setUsers(userList);
      showNotification(`${displayName || guestId} joined the room`);
    };

    const handleUserLeft = ({ guestId, displayName, userList }) => {
      setUsers(userList);
      showNotification(`${displayName || guestId} left the room`);
    };

    const handleRoomClosed = ({ message }) => {
      showNotification(message, 'error');
      setTimeout(() => {
        navigate('/');
      }, 2000);
    };

    const handleJoinError = ({ message }) => {
      alert(message);
      navigate('/');
    };

    // Register listeners
    socketInstance.on('connect', handleConnect);
    socketInstance.on('room-joined', handleRoomJoined);
    socketInstance.on('new-message', handleNewMessage);
    socketInstance.on('user-joined', handleUserJoined);
    socketInstance.on('user-left', handleUserLeft);
    socketInstance.on('room-closed', handleRoomClosed);
    socketInstance.on('join-error', handleJoinError);

    // If socket was already connected, emit join immediately
    if (socketInstance.connected) {
      handleConnect();
    }

    // Cleanup function
    return () => {
      socketInstance.off('connect', handleConnect);
      socketInstance.off('room-joined', handleRoomJoined);
      socketInstance.off('new-message', handleNewMessage);
      socketInstance.off('user-joined', handleUserJoined);
      socketInstance.off('user-left', handleUserLeft);
      socketInstance.off('room-closed', handleRoomClosed);
      socketInstance.off('join-error', handleJoinError);
      
      // Only disconnect if we created a new socket
      if (isNewSocket && socketInstance.connected) {
        socketInstance.disconnect();
      }
    };
  }, [roomId]); // Only re-run when roomId changes


  const showNotification = (text, type = 'info') => {
    setNotification({ text, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = () => {
    if (!messageInput.trim() || !socket) return;

    socket.emit('send-message', {
      message: messageInput.trim()
    });

    setMessageInput('');
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file || !socket) return;

    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(`${API_URL}/api/upload`, {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const { fileUrl, fileName, fileSize, fileType } = await response.json();

      // Validate and construct file URL
      let finalFileUrl;
      if (fileUrl.startsWith('http://') || fileUrl.startsWith('https://')) {
        // Already a full URL
        finalFileUrl = fileUrl;
      } else {
        // Construct full URL
        finalFileUrl = `${API_URL}${fileUrl.startsWith('/') ? fileUrl : '/' + fileUrl}`;
      }

      // Remove any query parameters that might have been accidentally added
      finalFileUrl = finalFileUrl.split('?')[0];

      socket.emit('send-message', {
        message: '',
        fileType,
        fileUrl: finalFileUrl,
        fileName,
        fileSize
      });
    } catch (error) {
      console.error('Upload error:', error);
      alert('Failed to upload file');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files[0];
    if (file) {
      const fakeEvent = { target: { files: [file] } };
      handleFileUpload(fakeEvent);
    }
  };

  const getFileIcon = (fileType) => {
    if (fileType?.startsWith('image/')) return '🖼️';
    if (fileType?.startsWith('video/')) return '🎥';
    if (fileType?.includes('pdf')) return '📄';
    if (fileType?.includes('word') || fileType?.includes('document')) return '📝';
    return '📎';
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const copyInviteLink = () => {
    const inviteToken = searchParams.get('invite');
    const link = `${window.location.origin}/room/${roomId}${inviteToken ? `?invite=${inviteToken}` : ''}`;
    navigator.clipboard.writeText(link);
    showNotification('Invite link copied to clipboard!');
  };

  if (!currentRoom) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Joining room...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Header */}
      <div className="bg-white shadow-md">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">{currentRoom.roomName}</h1>
              <p className="text-sm text-gray-500">
                {currentRoom.roomType === 'private' ? '🔒 Private Room' : '🌐 Public Room'}
              </p>
            </div>
            <div className="flex items-center gap-4">
              {currentRoom.roomType === 'private' && (
                <button
                  onClick={copyInviteLink}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-semibold transition"
                >
                  Copy Invite Link
                </button>
              )}
              <button
                onClick={() => navigate('/')}
                className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded-md text-sm font-semibold transition"
              >
                Leave Room
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex container mx-auto px-4 py-4 gap-4">
        {/* Chat Area */}
        <div className="flex-1 flex flex-col bg-white rounded-lg shadow-md">
          {/* Messages */}
          <div
            className="flex-1 overflow-y-auto p-4 space-y-4"
            onDragOver={handleDragOver}
            onDrop={handleDrop}
          >
            {messages.length === 0 ? (
              <div className="text-center text-gray-500 py-12">
                <p className="text-lg mb-2">No messages yet</p>
                <p className="text-sm">Start the conversation!</p>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.guestId === guestId ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                      msg.guestId === guestId
                        ? 'bg-indigo-600 text-white'
                        : 'bg-gray-200 text-gray-800'
                    }`}
                  >
                    {msg.guestId !== guestId && (
                      <p className="text-xs font-semibold mb-1 opacity-80">
                        {msg.displayName || msg.guestId}
                      </p>
                    )}
                    {msg.message && <p className="break-words">{msg.message}</p>}
                    {msg.fileUrl && (
                      <div className="mt-2">
                        {msg.fileType?.startsWith('image/') ? (
                          <>
                            <img
                              src={msg.fileUrl.split('?')[0]}
                              alt={msg.fileName || 'Uploaded image'}
                              className="max-w-full rounded-lg cursor-pointer"
                              onClick={() => window.open(msg.fileUrl.split('?')[0], '_blank')}
                              onError={(e) => {
                                e.target.style.display = 'none';
                                const errorDiv = e.target.nextElementSibling;
                                if (errorDiv) {
                                  errorDiv.style.display = 'block';
                                }
                              }}
                            />
                            <div style={{ display: 'none' }} className="p-2 bg-gray-100 rounded text-sm text-gray-600">
                              <p>Image not available (file may have been deleted)</p>
                              {msg.fileName && <p className="text-xs mt-1">Original: {msg.fileName}</p>}
                            </div>
                          </>
                        ) : msg.fileType?.startsWith('video/') ? (
                          <div>
                            <video
                              src={msg.fileUrl.split('?')[0]}
                              controls
                              className="max-w-full rounded-lg"
                              onError={(e) => {
                                e.target.style.display = 'none';
                                const errorDiv = e.target.nextElementSibling;
                                if (errorDiv) {
                                  errorDiv.style.display = 'block';
                                }
                              }}
                            >
                              Your browser does not support video playback.
                            </video>
                            <div style={{ display: 'none' }} className="p-2 bg-gray-100 rounded text-sm text-gray-600 mt-2">
                              <p>Video not available (file may have been deleted)</p>
                              {msg.fileName && <p className="text-xs mt-1">Original: {msg.fileName}</p>}
                            </div>
                          </div>
                        ) : (
                          <a
                            href={msg.fileUrl.split('?')[0]}
                            download={msg.fileName}
                            className="flex items-center gap-2 p-2 bg-black bg-opacity-20 rounded hover:bg-opacity-30 transition"
                            onClick={(e) => {
                              // Check if file exists before downloading
                              const cleanUrl = msg.fileUrl.split('?')[0];
                              fetch(cleanUrl, { method: 'HEAD' })
                                .then(res => {
                                  if (!res.ok) {
                                    e.preventDefault();
                                    alert('File no longer available. It may have been deleted when the room closed.');
                                  }
                                })
                                .catch(() => {
                                  e.preventDefault();
                                  alert('File no longer available. It may have been deleted when the room closed.');
                                });
                            }}
                          >
                            <span className="text-2xl">{getFileIcon(msg.fileType)}</span>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-semibold truncate">{msg.fileName}</p>
                              {msg.fileSize && (
                                <p className="text-xs opacity-80">{formatFileSize(msg.fileSize)}</p>
                              )}
                            </div>
                          </a>
                        )}
                      </div>
                    )}
                    <p className="text-xs mt-1 opacity-70">{formatTime(msg.timestamp)}</p>
                  </div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="border-t p-4">
            <div className="flex gap-2">
              <input
                type="text"
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder="Type a message..."
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                disabled={isUploading}
              />
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept="image/*,video/*,.pdf,.doc,.docx"
                className="hidden"
                id="file-input"
              />
              <label
                htmlFor="file-input"
                className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded-lg cursor-pointer transition flex items-center"
                title="Upload file"
              >
                📎
              </label>
              <button
                onClick={handleSendMessage}
                disabled={!messageInput.trim() || isUploading}
                className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-6 py-2 rounded-lg font-semibold transition"
              >
                {isUploading ? 'Uploading...' : 'Send'}
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-2 text-center">
              Drag & drop files here or click 📎 to upload
            </p>
          </div>
        </div>

        {/* Sidebar - Participants */}
        <div className="w-64 bg-white rounded-lg shadow-md p-4">
          <h2 className="font-semibold text-gray-800 mb-4">Participants ({users.length})</h2>
          <div className="space-y-2">
            {users.map((user, index) => (
              <div
                key={index}
                className="flex items-center gap-2 p-2 rounded hover:bg-gray-50"
              >
                <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                  {(user.displayName || user.guestId)[0].toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">
                    {user.displayName || user.guestId}
                  </p>
                  {user.guestId === guestId && (
                    <p className="text-xs text-indigo-600">You</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Notification */}
      {notification && (
        <div
          className={`fixed bottom-4 right-4 px-6 py-3 rounded-lg shadow-lg z-50 ${
            notification.type === 'error'
              ? 'bg-red-500 text-white'
              : 'bg-indigo-600 text-white'
          }`}
        >
          {notification.text}
        </div>
      )}
    </div>
  );
}

