import { socket } from '#/lib/socket';
import { useEffect, useState } from 'react';

export type ChatMessage = {
  userId: string;
  username: string;
  content: string;
  sentAt: string;
};

export const useChat = (streamId: string) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  useEffect(() => {
    setMessages([]);

    const joinRoom = () => {
      socket.emit('joinRoom', { streamId });
    };

    const handleMessage = (message: ChatMessage) => {
      setMessages((prev) => [...prev, message]);
    };

    socket.on('connect', joinRoom);
    socket.on('message', handleMessage);

    if (socket.connected) {
      joinRoom();
    } else {
      socket.connect();
    }

    return () => {
      socket.emit('leaveRoom', { streamId });
      socket.off('connect', joinRoom);
      socket.off('message', handleMessage);
    };
  }, [streamId]);

  const sendMessage = (content: string) => {
    socket.emit('sendMessage', { streamId, content });
  };

  return { messages, sendMessage };
};
