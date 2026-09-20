import { Skeleton } from '../ui/skeleton';

export const DefaultSkeleton = () => {
  return (
    <div className="mx-auto w-full max-w-5xl">
      <section className="mt-8">
        <Skeleton className="h-7 w-48" />

        <div className="mt-2 space-y-3">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-5 w-56" />
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-5 w-48" />
        </div>
      </section>
    </div>
  );
};
