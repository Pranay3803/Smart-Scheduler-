'use client';

import { useEffect, useMemo } from 'react';
import { io, type Socket } from 'socket.io-client';

export function useSocket(): Socket {
  const socket = useMemo(
    () =>
      io(process.env.NEXT_PUBLIC_SOCKET_URL ?? 'http://localhost:3000', {
        autoConnect: false,
        withCredentials: true
      }),
    []
  );

  useEffect(() => {
    socket.connect();

    return () => {
      socket.disconnect();
    };
  }, [socket]);

  return socket;
}
