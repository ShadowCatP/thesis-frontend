import { useCurrentUser } from '#/api/auth';
import { useChat } from '#/hooks/useChat';
import { cn } from '#/lib/utils';
import { X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../ui/button';

interface ChatWindowProps {
  streamId: string;
  canModerate?: boolean;
  className?: string;
}

export const ChatWindow = ({
  streamId,
  canModerate = false,
  className = '',
}: ChatWindowProps) => {
  const { data: user } = useCurrentUser();
  const { messages, sendMessage, deleteMessage } = useChat(streamId);
  const [draft, setDraft] = useState('');

  return (
    <div
      className={cn('flex h-96 w-80 flex-col border-2 border-black', className)}
    >
      <div className="flex-1 overflow-y-auto p-2">
        {messages.map((m) => (
          <div key={m.id} className="group flex items-center gap-2">
            {m.isDeleted ? (
              <em>This message was deleted by {m.deletedBy}.</em>
            ) : (
              <span className="min-w-0 flex-1">
                <strong>{m.username}: </strong>
                {m.content}
              </span>
            )}
            {canModerate && !m.isDeleted && (
              <button
                type="button"
                className="shrink-0 cursor-pointer opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
                onClick={() => deleteMessage(m.id)}
                aria-label="Delete message"
                title="Delete message"
              >
                <X size={14} aria-hidden="true" />
              </button>
            )}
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
