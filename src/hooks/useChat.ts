import { chatSocket } from '#/lib/socket';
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
      chatSocket.emit('joinRoom', { streamId });
    };

    const handleMessage = (message: ChatMessage) => {
      setMessages((prev) => [...prev, message]);
    };

    chatSocket.on('connect', joinRoom);
    chatSocket.on('message', handleMessage);

    if (chatSocket.connected) {
      joinRoom();
    } else {
      chatSocket.connect();
    }

    return () => {
      chatSocket.emit('leaveRoom', { streamId });
      chatSocket.off('connect', joinRoom);
      chatSocket.off('message', handleMessage);
    };
  }, [streamId]);

  const sendMessage = (content: string) => {
    chatSocket.emit('sendMessage', { streamId, content });
  };

  return { messages, sendMessage };
};
