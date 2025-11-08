import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from '../contexts/AuthContext';

const SOCKET_SERVER_URL = 'http://localhost:5001';

export const useSocket = (boardId) => {
  const [socket, setSocket] = useState(null);
  const { token } = useAuth(); // Get our login token

  useEffect(() => {
    
    // 1. Create the socket connection immediately
    const newSocket = io(SOCKET_SERVER_URL, {
      auth: {
        token: token, // Send the token (even if null, auth middleware will catch it)
      },
      transports: ['websocket']
    });

    // 2. Set the socket in state immediately
    setSocket(newSocket);

    // 3. Handle connection event
    newSocket.on('connect', () => {
      // 4. NOW check for token and boardId
      if (!token) {
        console.error('Socket connected, but no token. Auth will fail.');
        return;
      }
      
      console.log('Socket.IO Connected:', newSocket.id);
      
      if (boardId) {
        newSocket.emit('join_board', boardId);
      }
    });

    // 5. Handle disconnection event
    newSocket.on('disconnect', () => {
      console.log('Socket.IO Disconnected');
    });

    // 6. Handle auth errors
    newSocket.on('connect_error', (err) => {
      console.error('Socket.IO Connection Error:', err.message);
    });

    // 7. Cleanup function
    return () => {
      console.log('Cleaning up socket...');
      newSocket.disconnect();
    };

  }, [boardId, token]); // Keep dependencies

  return socket; // Return the socket instance
};