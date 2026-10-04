import { chatSocket } from '#/lib/socket';
import { useEffect, useState } from 'react';

export type ChatMessage = {
  id: string;
  userId: string;
  username: string;
  color: string;
  role: 'viewer' | 'moderator' | 'owner';
  content: string;
  sentAt: string;
  isDeleted?: boolean;
  deletedBy?: 'moderator' | 'owner';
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

    const handleMessageDeleted = ({
      messageId,
      deletedBy,
    }: {
      messageId: string;
      deletedBy: 'moderator' | 'owner';
    }) => {
      setMessages((prev) =>
        prev.map((message) =>
          message.id === messageId
            ? { ...message, isDeleted: true, deletedBy }
            : message,
        ),
      );
    };

    chatSocket.on('connect', joinRoom);
    chatSocket.on('message', handleMessage);
    chatSocket.on('messageDeleted', handleMessageDeleted);

    if (chatSocket.connected) {
      joinRoom();
    } else {
      chatSocket.connect();
    }

    return () => {
      chatSocket.emit('leaveRoom', { streamId });
      chatSocket.off('connect', joinRoom);
      chatSocket.off('message', handleMessage);
      chatSocket.off('messageDeleted', handleMessageDeleted);
    };
  }, [streamId]);

  const sendMessage = (content: string) => {
    chatSocket.emit('sendMessage', { streamId, content });
  };

  const deleteMessage = (messageId: string) => {
    chatSocket.emit(
      'deleteMessage',
      { streamId, messageId },
      ({ deletedBy }: { deletedBy: 'moderator' | 'owner' }) => {
        setMessages((prev) =>
          prev.map((message) =>
            message.id === messageId
              ? { ...message, isDeleted: true, deletedBy }
              : message,
          ),
        );
      },
    );
  };

  return { messages, sendMessage, deleteMessage };
};
