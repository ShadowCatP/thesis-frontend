import { io } from 'socket.io-client';
import type { Socket } from 'socket.io-client';

const WS_URL = import.meta.env.VITE_WS_URL;

export const socket: Socket = io(WS_URL, {
  withCredentials: true,
  autoConnect: false,
});
