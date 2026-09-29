import {
  useAddModerator,
  useModerators,
  useRemoveModerator,
} from '#/api/moderation';
import { getErrorMessage } from '#/lib/utils';
import { useState } from 'react';
import { Button } from '../ui/button';
import { Label } from '../ui/label';

interface ModeratorsSectionProps {
  streamId: string;
}

export const ModeratorsSection = ({ streamId }: ModeratorsSectionProps) => {
  const { data: moderators, isLoading } = useModerators(streamId);
  const addModerator = useAddModerator(streamId);
  const removeModerator = useRemoveModerator(streamId);
  const [username, setUsername] = useState('');
  const [error, setError] = useState<string | null>(null);

  return (
    <section className="flex flex-col gap-3">
      <Label>Moderators</Label>

      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setError(null);
          try {
            await addModerator.mutateAsync(username);
            setUsername('');
          } catch (err) {
            setError(getErrorMessage(err, 'Could not add moderator'));
          }
        }}
        className="flex items-center gap-2"
      >
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Username"
          className="border-input h-9 flex-1 rounded-md border bg-transparent px-2 text-sm"
        />
        <Button type="submit" disabled={addModerator.isPending || !username}>
          Add
        </Button>
      </form>
      {error && <p className="text-sm text-red-600">{error}</p>}

      {isLoading && <p className="text-sm text-gray-500">Loading...</p>}
      {moderators?.length === 0 && (
        <p className="text-sm text-gray-500">No moderators yet</p>
      )}

      <ul className="flex flex-col gap-1">
        {moderators?.map((m) => (
          <li
            key={m.user.id}
            className="flex justify-between text-center text-sm"
          >
            <span>{m.user.username}</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => removeModerator.mutate(m.user.id)}
            >
              Remove
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
};
