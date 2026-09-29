import type { PublicStream } from '#/api/streams';
import { Link } from '@tanstack/react-router';
import { FollowButton } from './FollowButton';

const pluralRules = new Intl.PluralRules('en');

interface StreamControlsProps {
  stream: PublicStream;
}

export const StreamControls = ({ stream }: StreamControlsProps) => {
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
          <Link to={'/settings/stream'} className="hover:underline">
            Edit
          </Link>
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
    </div>
  );
};
