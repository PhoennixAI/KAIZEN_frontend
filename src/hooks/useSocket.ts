import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';

const SOCKET_URL = (process.env.NEXT_PRIVATE_API_URL || 'http://localhost:3002/api').replace(/\/api\/?$/, '');

export function useSocket(userId?: string) {
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    if (!userId) return;

    console.log('[Socket] Connecting to:', SOCKET_URL, '| userId:', userId);

    const socketInstance = io(SOCKET_URL, {
      withCredentials: true,
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      transports: ['websocket', 'polling'], // prefer websocket, fall back to polling
    });

    setSocket(socketInstance);

    socketInstance.on('connect', () => {
      console.log('[Socket] Connected! socket.id:', socketInstance.id);
      socketInstance.emit('join_user', userId);
    });

    socketInstance.on('disconnect', (reason) => {
      console.warn('[Socket] Disconnected:', reason);
    });

    socketInstance.on('connect_error', (err) => {
      console.error('[Socket] Connection error:', err.message);
    });

    return () => {
      socketInstance.disconnect();
    };
  }, [userId]);

  return socket;
}
