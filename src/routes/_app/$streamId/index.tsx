import { useStream } from '#/api/streams';
import { ChatWindow } from '#/components/streams/ChatWindow';
import { StreamControls } from '#/components/streams/StreamControls';
import { VideoPlayer } from '#/components/streams/VideoPlayer';
import { useViewerHeartbeat } from '#/hooks/useHeartbeat';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/_app/$streamId/')({
  component: RouteComponent,
});

function RouteComponent() {
  const { streamId } = Route.useParams();
  const { data: stream, isLoading, error } = useStream(streamId);
  useViewerHeartbeat(streamId);

  if (isLoading) return <p>Loading...</p>;
  if (error || !stream) return <p>Stream not found</p>;

  return (
    <div className="mx-auto w-full py-8 pl-8">
      <div className="flex gap-6">
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <div className="relative aspect-video w-full overflow-hidden bg-black">
            {stream.isLive ? (
              <VideoPlayer
                streamId={stream.id}
                isInitialMuted={stream.isOwner}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center font-medium text-white">
                <span>{stream.user.username} is currently offline</span>
              </div>
            )}
          </div>

          <StreamControls stream={stream} />
        </div>

        <ChatWindow
          className="h-auto w-80 shrink-0 border-r-0"
          streamId={streamId}
        />
      </div>
    </div>
  );
}
