import { useStream, useUpdateStream } from '#/api/streams';
import { ChatWindow } from '#/components/streams/ChatWindow';
import { VideoPlayer } from '#/components/streams/VideoPlayer';
import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';

export const Route = createFileRoute('/_app/$streamId/')({
  component: RouteComponent,
});

const HLS_URL = import.meta.env.VITE_HLS_URL;

function RouteComponent() {
  const { streamId } = Route.useParams();
  const { data: stream, isLoading, error } = useStream(streamId);
  const updateStream = useUpdateStream();

  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState('');

  if (isLoading) return <p>Loading...</p>;
  if (error || !stream) return <p>Stream not found</p>;

  const hlsUrl = `${HLS_URL}/${stream.id}/index.m3u8`;

  return (
    <div className="mx-auto w-full max-w-5xl py-8">
      {isEditing ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateStream.mutate(
              { id: stream.id, data: { title } },
              { onSuccess: () => setIsEditing(false) },
            );
          }}
          className="flex flex-wrap items-center gap-3"
        >
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="border-2 border-black p-1"
          />
          <button type="submit" disabled={updateStream.isPending}>
            Save
          </button>
          <button type="button" onClick={() => setIsEditing(false)}>
            Cancel
          </button>
        </form>
      ) : (
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-bold">
            {stream.title ?? 'Untitled stream'}
          </h1>
          {stream.isOwner && (
            <button
              onClick={() => {
                setTitle(stream.title ?? '');
                setIsEditing(true);
              }}
            >
              Edit
            </button>
          )}
        </div>
      )}

      <div className="mt-4 flex gap-20">
        <VideoPlayer src={hlsUrl} />
        <ChatWindow streamId={streamId} />
      </div>
    </div>
  );
}
