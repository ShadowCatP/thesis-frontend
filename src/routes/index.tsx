import { useMyStream } from '#/api/streams';
import { VideoPlayer } from '#/components/streams/VideoPlayer';
import { requireAuth } from '#/lib/auth';
import { createFileRoute } from '@tanstack/react-router';

const HLS_BASE_URL = import.meta.env.VITE_HLS_BASE_URL;

export const Route = createFileRoute('/')({
  beforeLoad: requireAuth,
  component: Home,
});

function Home() {
  const { data: stream, isLoading, error } = useMyStream();

  if (isLoading) return <p>Loading...</p>;
  if (error) return <p>Failed to load stream info {error.message}</p>;
  if (!stream) return null;

  const hlsUrl = `${HLS_BASE_URL}/${stream.streamKey}/index.m3u8`;

  return (
    <div className="p-8">
      <h1 className="text-4xl font-bold">Welcome to TanStack Start</h1>

      <div className="mt-8">
        <p>
          <strong>Stream Key:</strong> {stream.streamKey}
        </p>
      </div>

      <div className="mt-8">
        <VideoPlayer src={hlsUrl} />
      </div>
    </div>
  );
}
