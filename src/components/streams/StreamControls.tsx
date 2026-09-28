import type { PublicStream } from '#/api/streams';
import { useState } from 'react';
import { Button } from '../ui/button';
import { EditStreamDialog } from './EditStreamDialog';
import { FollowButton } from './FollowButton';

const pluralRules = new Intl.PluralRules('en');

interface StreamControlsProps {
  stream: PublicStream;
}

export const StreamControls = ({ stream }: StreamControlsProps) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const followerLabel =
    pluralRules.select(stream.followerCount) === 'one'
      ? 'follower'
      : 'followers';
  const viewerLabel =
    pluralRules.select(stream.viewerCount) === 'one' ? 'viewer' : 'viewers';

  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-2">
        <h1 className="text-xl font-bold">
          {stream.title ?? 'Untitled stream'}
        </h1>
        {stream.isOwner && (
          <Button onClick={() => setIsDialogOpen(true)}>Edit</Button>
        )}
      </div>
      <div className="flex items-center gap-2">
        <FollowButton
          streamOwnerId={stream.ownerId}
          isFollowing={stream.isFollowing}
        />
        <span>
          {stream.followerCount} {followerLabel}
        </span>
        <span>
          {stream.viewerCount} {viewerLabel}
        </span>
      </div>

      {stream.isOwner && (
        <EditStreamDialog
          stream={stream}
          open={isDialogOpen}
          onOpenChange={setIsDialogOpen}
        />
      )}
    </div>
  );
};
