import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import SocketContext from './SocketContextObject';
import { useAuth } from '../hooks/useAuth';
import { API_BASE_URL } from '../api/client';

// Derive the socket server URL from the API URL (strip the trailing /api)
const SOCKET_URL = API_BASE_URL.replace(/\/api\/?$/, '');

export function SocketProvider({ children }) {
  const { user } = useAuth();
  const [connected, setConnected] = useState(false);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');

    if (!user || !token) {
      return undefined;
    }

    const nextSocket = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    // All setState calls happen inside async event callbacks, never
    // synchronously in the effect body, so creating the socket doesn't
    // itself trigger a cascading render.
    nextSocket.on('connect', () => {
      setSocket(nextSocket);
      setConnected(true);
    });
    nextSocket.on('disconnect', () => {
      setConnected(false);
    });
    nextSocket.on('connect_error', (err) => {
      console.warn('Socket connection error:', err.message);
      setConnected(false);
    });

    return () => {
      nextSocket.disconnect();
      setSocket(null);
      setConnected(false);
    };
  }, [user]);

  const value = { socket, connected };

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}
