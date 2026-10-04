import { useCurrentUser } from '#/api/auth';
import { useChat } from '#/hooks/useChat';
import { X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../ui/button';

interface ChatWindowProps {
  streamId: string;
  canModerate?: boolean;
}

export const ChatWindow = ({
  streamId,
  canModerate = false,
}: ChatWindowProps) => {
  const { data: user } = useCurrentUser();
  const { messages, sendMessage, deleteMessage } = useChat(streamId);
  const [draft, setDraft] = useState('');

  return (
    <div className="bg-sidebar flex h-[calc(100svh-var(--header-height))] min-h-0 w-80 min-w-0 shrink-0 flex-col overflow-hidden border">
      <div className="flex min-h-0 flex-1 flex-col-reverse overflow-y-auto p-2">
        {[...messages].reverse().map((m) => (
          <div key={m.id} className="group flex min-w-0 items-start gap-2">
            {m.isDeleted ? (
              <em>This message was deleted by {m.deletedBy}.</em>
            ) : (
              <span className="min-w-0 flex-1 break-all">
                <strong style={{ color: m.color }}>{m.username}: </strong>
                {m.content}
              </span>
            )}
            {canModerate && !m.isDeleted && (
              <button
                type="button"
                className="mt-1 shrink-0 cursor-pointer opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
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
          className="flex items-center gap-2 border-t pr-2"
        >
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="focus:ring-primary flex-1 p-2 outline-none focus:ring-2"
            placeholder="Send a message..."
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
