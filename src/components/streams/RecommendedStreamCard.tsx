import { useRecommendedStream } from '#/api/streams';
import { UserAvatar } from '../user/UserAvatar';
import { Link } from '@tanstack/react-router';
import { Card, CardContent } from '../ui/card';
import { VideoPlayer } from './VideoPlayer';
import { useViewerHeartbeat } from '#/hooks/useHeartbeat';
import { Badge } from '../ui/badge';

const HLS_URL = import.meta.env.VITE_HLS_URL;

export const RecommendedStreamCard = () => {
  const { data: stream, isPending, isError } = useRecommendedStream();
  useViewerHeartbeat(isError ? undefined : stream?.id);

  if (isPending || isError || !stream) return null;

  return (
    <Card className="p-0 pr-8">
      <CardContent className="flex p-0">
        <div className="relative aspect-video flex-1 overflow-hidden bg-black">
          <VideoPlayer
            src={stream.isLive ? `${HLS_URL}/${stream.id}/index.m3u8` : ''}
            isLive={stream.isLive}
            isInitialMuted
          />
        </div>

        <div className="flex flex-col gap-4 p-3">
          <Link
            to="/$streamId"
            params={{ streamId: stream.id }}
            className="grid shrink-0 grid-cols-[auto_1fr] items-center gap-2 self-start"
          >
            <UserAvatar
              size="lg"
              avatarUrl={stream.user.avatarUrl}
              username={stream.user.username}
              color={stream.user.color}
            />
            <div className="flex flex-col">
              <span>{stream.user.username}</span>
              <span>{stream.viewerCount}</span>
            </div>
          </Link>

          {stream.category && (
            <Badge
              render={
                <Link
                  to={'/categories/$categorySlug'}
                  params={{ categorySlug: stream.category.slug }}
                />
              }
            >
              {stream.category.name}
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
