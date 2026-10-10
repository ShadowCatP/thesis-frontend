import { Card, CardContent } from '../ui/card';
import { Skeleton } from '../ui/skeleton';

export const HomePageSkeleton = () => {
  return (
    <div
      aria-label="Loading home page"
      className="mx-auto w-full max-w-5xl py-8"
      role="status"
    >
      <section>
        <Card className="overflow-hidden p-0 pr-8">
          <CardContent className="flex min-h-56 flex-col p-0 sm:flex-row">
            <Skeleton className="aspect-video w-full shrink-0 rounded-none sm:w-2/3" />

            <div className="flex flex-1 flex-col gap-4 p-3">
              <div className="flex items-center gap-2">
                <Skeleton className="size-10 shrink-0 rounded-full" />
                <div className="flex flex-1 flex-col gap-2">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-3 w-16" />
                </div>
              </div>
              <Skeleton className="h-6 w-24" />
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="mt-8">
        <Skeleton className="h-7 w-32" />

        <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {Array.from({ length: 5 }, (_, index) => (
            <Card className="overflow-hidden pt-0" key={index}>
              <Skeleton className="aspect-3/4 rounded-none" />
              <CardContent>
                <Skeleton className="h-4 w-3/4" />
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
};
