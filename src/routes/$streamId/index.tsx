import { useStream } from '#/api/streams';
import { VideoPlayer } from '#/components/streams/VideoPlayer';
import { createFileRoute } from '@tanstack/react-router';
import { useEffect } from 'react';

export const Route = createFileRoute('/$streamId/')({
  component: RouteComponent,
});

const HLS_BASE_URL = import.meta.env.VITE_HLS_BASE_URL;

function RouteComponent() {
  const { streamId } = Route.useParams();
  const { data: stream, isLoading, error } = useStream(streamId);

  useEffect(() => {
    console.log('stream:', stream);
  }, [stream]);

  if (isLoading) return <p>Loading...</p>;
  if (error || !stream) return <p>Stream not found</p>;

  const hlsUrl = `${HLS_BASE_URL}/${stream.id}/index.m3u8`;

  console.log('hls url:', hlsUrl);

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold">
        {stream.title ?? 'Untitled stream'}
      </h1>
      <div className="mt-4">
        <VideoPlayer src={hlsUrl} />
      </div>
    </div>
  );
}
