import { useMyStream, useStreams } from '#/api/streams';
import { requireAuth } from '#/lib/auth';
import { createFileRoute, Link } from '@tanstack/react-router';

export const Route = createFileRoute('/')({
  beforeLoad: requireAuth,
  component: Home,
});

function Home() {
  const { data: myStream } = useMyStream();
  const { data: streams, isLoading } = useStreams();

  return (
    <div className="p-8">
      <h1 className="text-4xl font-bold">Streams</h1>

      {myStream && (
        <div className="mt-6">
          <p>RTMP URL: rtmp://localhost:1935</p>
          <p>
            Stream key: {myStream.id}?token={myStream.streamKey}
          </p>
        </div>
      )}

      <div className="mt-8">
        <h2 className="text-xl font-bold">Available streams</h2>
        {isLoading && <p>Loading...</p>}
        <ul className="mt-2">
          {streams?.map((s) => (
            <li key={s.id}>
              <Link to="/$streamId" params={{ streamId: s.id }}>
                {s.title ?? s.id} {s.isLive ? '(live)' : ''}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
