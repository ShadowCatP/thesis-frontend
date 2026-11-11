import { io } from 'socket.io-client';
import type { Socket } from 'socket.io-client';

const WS_URL = import.meta.env.VITE_WS_URL || window.location.origin;

const socketOptions = {
  withCredentials: true,
  autoConnect: false,
};

export const chatSocket: Socket = io(`${WS_URL}/chat`, socketOptions);
export const streamsSocket: Socket = io(`${WS_URL}/streams`, socketOptions);
