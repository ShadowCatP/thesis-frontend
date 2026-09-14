import { useMyStream, useStreams } from '#/api/streams';
import { createFileRoute, Link } from '@tanstack/react-router';

export const Route = createFileRoute('/_app/')({
  component: Home,
});

function Home() {
  const { data: myStream } = useMyStream();
  const { data: streams, isLoading } = useStreams();

  return (
    <div className="mx-auto w-full max-w-5xl py-8">
      <h1 className="text-3xl font-bold tracking-wide">Streams</h1>

      {myStream && (
        <section className="mt-8 border border-black p-4">
          <dl>
            <div>
              <dt>Server</dt>
              <dd>rtmp://localhost:1935</dd>
            </div>
            <div>
              <dt>Stream key</dt>
              <dd>
                {myStream.id}?token={myStream.streamKey}
              </dd>
            </div>
          </dl>
        </section>
      )}

      <section className="mt-8">
        <h2 className="text-xl font-bold">Available streams</h2>
        {isLoading && <p>Loading...</p>}
        {streams?.length === 0 && <p>No streams available</p>}
        <ul className="mt-2">
          {streams?.map((s) => (
            <li key={s.id}>
              <Link
                to="/$streamId"
                params={{ streamId: s.id }}
                className="flex items-center justify-between hover:underline"
              >
                <span>{s.user.username}</span>
                {s.isLive && <span>Live</span>}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
