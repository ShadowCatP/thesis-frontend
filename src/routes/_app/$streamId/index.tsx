import { useStream } from '#/api/streams';
import { ChatWindow } from '#/components/streams/ChatWindow';
import { StreamControls } from '#/components/streams/StreamControls';
import { VideoPlayer } from '#/components/streams/VideoPlayer';
import { Badge } from '#/components/ui/badge';
import { UserAvatar } from '#/components/user/UserAvatar';
import { useViewerHeartbeat } from '#/hooks/useHeartbeat';

import { OfflineView } from '#/components/streams/OfflineView';
import { createFileRoute, Link } from '@tanstack/react-router';

const HLS_URL = import.meta.env.VITE_HLS_URL;

export const Route = createFileRoute('/_app/$streamId/')({
  component: RouteComponent,
});

function RouteComponent() {
  const { streamId } = Route.useParams();
  const { data: stream, isLoading, error } = useStream(streamId);
  useViewerHeartbeat(streamId);

  if (isLoading) return <p>Loading...</p>;
  if (error) throw error;
  if (!stream) return <p>Stream not found</p>;

  return (
    <div className="mx-auto flex min-h-[calc(100svh-var(--header-height))] w-full">
      <div className="flex min-w-0 flex-1 flex-col">
        {stream.isLive ? (
          <div className="relative mb-3 aspect-video w-full overflow-hidden bg-black">
            <VideoPlayer
              src={`${HLS_URL}/${stream.id}/index.m3u8`}
              isLive={stream.isLive}
              isInitialMuted={stream.isOwner}
            />
          </div>
        ) : (
          <OfflineView
            streamId={stream.id}
            username={stream.user.username}
            isOwner={stream.isOwner}
          />
        )}

        <div className="flex items-center gap-4 px-4">
          <UserAvatar
            size="2xl"
            avatarUrl={stream.user.avatarUrl}
            username={stream.user.username}
            color={stream.user.color}
          />

          <div className="flex w-full flex-col text-sm">
            <StreamControls stream={stream} />

            <span>{stream.title ?? 'Untitled stream'}</span>

            {stream.category && (
              <Badge className="mt-2">
                <Link
                  to="/categories/$categorySlug"
                  params={{ categorySlug: stream.category.slug }}
                  className="hover:underline"
                >
                  {stream.category.name}
                </Link>
              </Badge>
            )}
          </div>
        </div>
      </div>

      {stream.isLive && (
        <ChatWindow
          canModerate={stream.isOwner || stream.isModerator}
          streamId={streamId}
        />
      )}
    </div>
  );
}
