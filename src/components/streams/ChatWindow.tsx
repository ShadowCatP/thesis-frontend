import { useCurrentUser } from '#/api/auth';
import { useChat } from '#/hooks/useChat';
import { cn } from '#/lib/utils';
import { useState } from 'react';
import { Button } from '../ui/button';

interface ChatWindowProps {
  streamId: string;
  className?: string;
}

export const ChatWindow = ({ streamId, className = '' }: ChatWindowProps) => {
  const { data: user } = useCurrentUser();
  const { messages, sendMessage } = useChat(streamId);
  const [draft, setDraft] = useState('');

  return (
    <div
      className={cn('flex h-96 w-80 flex-col border-2 border-black', className)}
    >
      <div className="flex-1 overflow-y-auto p-2">
        {messages.map((m, i) => (
          <div key={i}>
            <strong>{m.username}: </strong>
            {m.content}
          </div>
        ))}
      </div>

      {user ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!draft.trim()) return;
            sendMessage(draft.trim());
            setDraft('');
          }}
          className="flex items-center border-t-2 border-black pr-1"
        >
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="flex-1 p-2"
            placeholder="Send a message"
          />
          <Button type="submit" className="px-4">
            Send
          </Button>
        </form>
      ) : (
        <p className="border-t-2 border-black p-2 text-sm">Log in to chat</p>
      )}
    </div>
  );
};
