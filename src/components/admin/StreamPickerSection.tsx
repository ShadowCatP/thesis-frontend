import {
  useAdminStreams,
  useSimulateChat,
  useSimulateViewers,
} from '#/api/admin';
import { Button } from '#/components/ui/button';
import { useState } from 'react';

const inputClass =
  'border-input h-9 rounded-md border bg-transparent px-2 text-sm';

export function StreamPickerSection() {
  const { data: streams } = useAdminStreams();
  const [streamId, setStreamId] = useState('');
  const simulateViewers = useSimulateViewers();
  const simulateChat = useSimulateChat();
  const [viewerCount, setViewerCount] = useState('10');
  const [chatCount, setChatCount] = useState('20');

  return (
    <section className="flex flex-col gap-3">
      <h2 className="font-bold">Simulate activity</h2>

      <select
        value={streamId}
        onChange={(e) => setStreamId(e.target.value)}
        className={inputClass}
      >
        <option value="">Select a stream...</option>
        {streams?.map((s) => (
          <option key={s.id} value={s.id}>
            {s.user.username} {s.isLive ? '(live)' : '(offline)'}
          </option>
        ))}
      </select>

      <div className="flex items-center gap-2">
        <input
          type="number"
          min={0}
          value={viewerCount}
          onChange={(e) => setViewerCount(e.target.value)}
          className={`${inputClass} w-24`}
        />
        <Button
          disabled={
            !streamId || viewerCount === '' || simulateViewers.isPending
          }
          onClick={() =>
            simulateViewers.mutate({ streamId, count: Number(viewerCount) })
          }
        >
          Set simulated viewers
        </Button>
      </div>

      <div className="flex items-center gap-2">
        <input
          type="number"
          min={1}
          value={chatCount}
          onChange={(e) => setChatCount(e.target.value)}
          className={`${inputClass} w-24`}
        />
        <Button
          disabled={!streamId || chatCount === '' || simulateChat.isPending}
          onClick={() =>
            simulateChat.mutate({ streamId, count: Number(chatCount) })
          }
        >
          {simulateChat.isPending ? 'Sending...' : 'Generate chat messages'}
        </Button>
      </div>
    </section>
  );
}
