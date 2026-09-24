import { useRecommendedStream } from '#/api/streams';
import { Link } from '@tanstack/react-router';
import { Card, CardContent } from './ui/card';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { getUsernameFallbackText } from '#/lib/utils';
import { VideoPlayer } from './streams/VideoPlayer';
import { useViewerHeartbeat } from '#/hooks/useHeartbeat';

export const RecommendedStreamCard = () => {
  const { data: stream, isPending, isError } = useRecommendedStream();
  useViewerHeartbeat(isError ? undefined : stream?.id);

  if (isPending || isError || !stream) return null;

  return (
    <Card className="p-0 pr-8">
      <CardContent className="flex p-0">
        <div className="relative aspect-video flex-1 overflow-hidden bg-black">
          <VideoPlayer
            isLive={stream.isLive}
            streamId={stream.id}
            isInitialMuted
          />
        </div>

        <Link to="/$streamId" params={{ streamId: stream.id }}>
          <div className="grid shrink-0 grid-cols-[auto_1fr] items-center gap-2 self-start p-3">
            <Avatar size="lg">
              <AvatarImage src={stream.user.avatarUrl ?? undefined} />
              <AvatarFallback>
                {getUsernameFallbackText(stream.user.username)}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <span>{stream.user.username}</span>
              <span>{stream.viewerCount}</span>
            </div>
          </div>
        </Link>
      </CardContent>
    </Card>
  );
};
