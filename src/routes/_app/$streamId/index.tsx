import { useStream } from '#/api/streams';
import { ChatWindow } from '#/components/streams/ChatWindow';
import { StreamControls } from '#/components/streams/StreamControls';
import { VideoPlayer } from '#/components/streams/VideoPlayer';
import { useViewerHeartbeat } from '#/hooks/useHeartbeat';
import { createFileRoute, Link } from '@tanstack/react-router';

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
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="relative mb-2 aspect-video w-full overflow-hidden bg-black">
            <VideoPlayer
              streamId={stream.id}
              isLive={stream.isLive}
              isInitialMuted={stream.isOwner}
            />
          </div>

          <StreamControls stream={stream} />

          {stream.category && (
            <Link
              to="/categories/$categorySlug"
              params={{ categorySlug: stream.category.slug }}
              className="hover:underline"
            >
              {stream.category.name}
            </Link>
          )}
        </div>

        <ChatWindow
          className="h-auto w-80 shrink-0 border-r-0"
          canModerate={stream.isOwner || stream.isModerator}
          streamId={streamId}
        />
      </div>
    </div>
  );
}
