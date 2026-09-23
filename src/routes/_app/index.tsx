import { getPublicStreamsOptions, useStreams } from '#/api/streams';
import { RecommendedStreamCard } from '#/components/RecommendedStreamCard';
import { createFileRoute, Link } from '@tanstack/react-router';

export const Route = createFileRoute('/_app/')({
  loader: ({ context: { queryClient } }) =>
    queryClient.ensureQueryData(getPublicStreamsOptions()),
  component: Home,
});

function Home() {
  const { data: streams, isLoading } = useStreams();

  return (
    <div className="mx-auto w-full max-w-5xl">
      <section className="mt-8">
        <RecommendedStreamCard />
        <h2 className="text-xl font-bold">Available streams</h2>
        {isLoading && <p>Loading...</p>}
        {streams?.length === 0 && <p>No streams available</p>}
        <ul className="mt-2">
          {streams?.map((s) => (
            <li key={s.id}>
              <Link
                to="/$streamId"
                params={{ streamId: s.id }}
                className="hover:underline"
              >
                <span>
                  {s.user.username}
                  {s.isLive && ' (Live)'}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
