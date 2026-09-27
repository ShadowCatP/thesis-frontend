import { getCategoriesOptions, useCategories } from '#/api/categories';
import { getPublicStreamsOptions, useStreams } from '#/api/streams';
import { StreamPreviewCard } from '#/components/streams/StreamPreviewCard';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/_app/categories/$categorySlug')({
  loader: ({ context: { queryClient }, params: { categorySlug } }) =>
    Promise.all([
      queryClient.ensureQueryData(getCategoriesOptions()),
      queryClient.ensureQueryData(getPublicStreamsOptions(categorySlug)),
    ]),
  component: RouteComponent,
});

function RouteComponent() {
  const { categorySlug } = Route.useParams();
  const { data: categories } = useCategories();
  const { data: streams, isPending } = useStreams(categorySlug);

  const category = categories?.find((c) => c.slug === categorySlug);

  return (
    <div className="mx-auto w-full max-w-5xl py-8">
      <h1 className="text-2xl font-bold">{category?.name ?? categorySlug}</h1>

      {isPending && <p className="mt-4">Loading...</p>}
      {streams?.length === 0 && (
        <p className="mt-4">No live streams in this category</p>
      )}

      <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {streams?.map((stream) => (
          <StreamPreviewCard key={stream.id} stream={stream} />
        ))}
      </div>
    </div>
  );
}
