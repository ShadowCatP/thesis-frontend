import { getCategoriesOptions, useCategories } from '#/api/categories';
import { getPublicStreamsOptions, useStreams } from '#/api/streams';
import { CategoryCard } from '#/components/categories/CategoryCard';
import { RecommendedStreamCard } from '#/components/streams/RecommendedStreamCard';
import { createFileRoute, Link } from '@tanstack/react-router';

export const Route = createFileRoute('/_app/')({
  loader: ({ context: { queryClient } }) =>
    Promise.all([
      queryClient.ensureQueryData(getPublicStreamsOptions()),
      queryClient.ensureQueryData(getCategoriesOptions()),
    ]),
  component: Home,
});

function Home() {
  const { data: streams, isLoading } = useStreams();
  const { data: categories, isLoading: isLoadingCategories } = useCategories();

  return (
    <div className="mx-auto w-full max-w-5xl">
      <section className="mt-8">
        <RecommendedStreamCard />
      </section>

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

      <section className="mt-8">
        <h2 className="text-xl font-bold">Categories</h2>
        {isLoadingCategories && <p>Loading...</p>}
        <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {categories?.map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>
      </section>
    </div>
  );
}
