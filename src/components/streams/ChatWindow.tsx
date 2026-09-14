import { useCurrentUser } from '#/api/auth';
import { useChat } from '#/hooks/useChat';
import { useState } from 'react';

interface ChatWindowProps {
  streamId: string;
}

export const ChatWindow = ({ streamId }: ChatWindowProps) => {
  const { data: user } = useCurrentUser();
  const { messages, sendMessage } = useChat(streamId);
  const [draft, setDraft] = useState('');

  return (
    <div className="flex h-96 w-80 flex-col border-2 border-black">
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
          className="flex border-t-2 border-black"
        >
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="flex-1 p-2"
            placeholder="Send a message"
          />
          <button type="submit" className="px-4">
            Send
          </button>
        </form>
      ) : (
        <p className="border-t-2 border-black p-2 text-sm">Log in to chat</p>
      )}
    </div>
  );
};
