import { getCategoriesOptions, useCategories } from '#/api/categories';
import { getRecommendedStreamOptions } from '#/api/streams';
import { CategoryCard } from '#/components/categories/CategoryCard';
import { HomePageSkeleton } from '#/components/skeletons/HomePageSkeleton';
import { RecommendedStreamCard } from '#/components/streams/RecommendedStreamCard';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/_app/')({
  loader: ({ context: { queryClient } }) =>
    Promise.all([
      queryClient.ensureQueryData(getRecommendedStreamOptions()),
      queryClient.ensureQueryData(getCategoriesOptions()),
    ]),
  component: Home,
  pendingComponent: HomePageSkeleton,
});

function Home() {
  const { data: categories = [] } = useCategories();

  return (
    <div className="mx-auto w-full max-w-5xl py-8">
      <section>
        <RecommendedStreamCard />
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-bold">Categories</h2>
        <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {categories.map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>
      </section>
    </div>
  );
}
