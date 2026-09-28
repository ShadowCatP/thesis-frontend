import type { PublicStream } from '#/api/streams';
import { Link } from '@tanstack/react-router';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { getUsernameFallbackText } from '#/lib/utils';

interface StreamPreviewCardProps {
  stream: PublicStream;
}

export const StreamPreviewCard = ({ stream }: StreamPreviewCardProps) => {
  return (
    <Link to="/$streamId" params={{ streamId: stream.id }} className="block">
      <div className="relative aspect-video overflow-hidden rounded bg-black">
        {stream.thumbnailUrl ? (
          <img
            src={stream.thumbnailUrl}
            alt={stream.title ?? stream.user.username}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm text-white/50">
            No preview yet
          </div>
        )}
        <span className="absolute top-2 left-2 rounded bg-red-600 px-1.5 py-0.5 text-xs font-medium text-white">
          LIVE
        </span>
        <span className="absolute right-2 bottom-2 rounded bg-black/70 px-1.5 py-0.5 text-xs text-white">
          {stream.viewerCount} watching
        </span>
      </div>

      <div className="mt-2 flex items-center gap-2">
        <Avatar size="sm">
          <AvatarImage src={stream.user.avatarUrl ?? undefined} />
          <AvatarFallback>
            {getUsernameFallbackText(stream.user.username)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">
            {stream.title ?? 'Untitled stream'}
          </p>
          <p className="truncate text-xs text-gray-500">
            {stream.user.username}
          </p>
        </div>
      </div>
    </Link>
  );
};
