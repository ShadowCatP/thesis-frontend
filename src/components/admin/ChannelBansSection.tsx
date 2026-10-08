import { useState } from 'react';
import { useAdminStreams, useBanStream, useUnbanStream } from '#/api/admin';
import type { AdminStream } from '#/api/admin';
import { Button } from '#/components/ui/button';

const inputClass =
  'border-input h-9 rounded-md border bg-transparent px-2 text-sm';

const matches = (s: AdminStream, query: string) => {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return (
    s.user.username.toLowerCase().includes(q) ||
    (s.title ?? '').toLowerCase().includes(q)
  );
};

export function ChannelBansSection() {
  const { data: streams, isLoading } = useAdminStreams();
  const banStream = useBanStream();
  const unbanStream = useUnbanStream();

  const [searchQuery, setSearchQuery] = useState('');
  const [bannedQuery, setBannedQuery] = useState('');
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [reason, setReason] = useState('');

  const candidates = (streams ?? [])
    .filter((s) => !s.isBanned && matches(s, searchQuery))
    .slice(0, 8);

  const banned = (streams ?? []).filter(
    (s) => s.isBanned && matches(s, bannedQuery),
  );
  const totalBanned = (streams ?? []).filter((s) => s.isBanned).length;

  const cancel = () => {
    setPendingId(null);
    setReason('');
  };

  const confirmBan = async (streamId: string) => {
    await banStream.mutateAsync({
      streamId,
      reason: reason.trim() || undefined,
    });
    cancel();
  };

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <h2 className="font-bold">Ban channel</h2>
        <input
          placeholder="Search channels by username or title..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className={`${inputClass} w-full`}
        />

        {isLoading && <p className="text-sm text-gray-500">Loading...</p>}
        {!isLoading && candidates.length === 0 && (
          <p className="text-sm text-gray-500">No matching channels</p>
        )}

        <ul className="flex flex-col divide-y text-sm">
          {candidates.map((s) => (
            <li key={s.id} className="flex flex-col gap-2 py-2">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="font-medium">{s.user.username}</span>{' '}
                  <span className="text-gray-500">
                    {s.isLive ? '(live)' : '(offline)'}
                    {s.title ? ` · ${s.title}` : ''}
                  </span>
                </div>
                {pendingId !== s.id && (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={s.user.isAdmin}
                    title={s.user.isAdmin ? "Can't ban an admin" : undefined}
                    onClick={() => {
                      setPendingId(s.id);
                      setReason('');
                    }}
                  >
                    Ban
                  </Button>
                )}
              </div>

              {pendingId === s.id && (
                <div className="flex items-center gap-2">
                  <input
                    autoFocus
                    placeholder="Reason (optional)"
                    maxLength={500}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className={`${inputClass} flex-1`}
                  />
                  <Button
                    size="sm"
                    disabled={banStream.isPending}
                    onClick={() => confirmBan(s.id)}
                  >
                    {banStream.isPending ? 'Banning...' : 'Confirm ban'}
                  </Button>
                  <Button size="sm" variant="outline" onClick={cancel}>
                    Cancel
                  </Button>
                </div>
              )}
            </li>
          ))}
        </ul>

        {banStream.isError && (
          <p className="text-sm text-red-500">{banStream.error.message}</p>
        )}
      </div>

      <div className="flex flex-col gap-3">
        <h2 className="font-bold">Banned channels ({totalBanned})</h2>
        <input
          placeholder="Search banned channels..."
          value={bannedQuery}
          onChange={(e) => setBannedQuery(e.target.value)}
          className={`${inputClass} w-full`}
        />

        {banned.length === 0 && (
          <p className="text-sm text-gray-500">
            {totalBanned === 0 ? 'No banned channels' : 'No matches'}
          </p>
        )}

        <ul className="flex flex-col divide-y text-sm">
          {banned.map((s) => (
            <li
              key={s.id}
              className="flex items-center justify-between gap-2 py-2"
            >
              <div className="min-w-0">
                <p className="font-medium">{s.user.username}</p>
                <p className="text-xs text-gray-500">
                  {s.banReason ?? 'No reason given'}
                  {s.bannedAt
                    ? ` · ${new Date(s.bannedAt).toLocaleString()}`
                    : ''}
                </p>
              </div>
              <Button
                size="sm"
                variant="outline"
                disabled={unbanStream.isPending}
                onClick={() => unbanStream.mutate(s.id)}
              >
                Unban
              </Button>
            </li>
          ))}
        </ul>

        {unbanStream.isError && (
          <p className="text-sm text-red-500">{unbanStream.error.message}</p>
        )}
      </div>
    </section>
  );
}
