import { Card } from '@/components/ui/card';
import { Loading, Skeleton } from '@/components/ui/skeleton';

/** Holds the place of the charts and the list. Reading every vote can take a few seconds, so it says so. */
export function ActorsSkeleton() {
  return (
    <Loading label="Reading every vote from Cardano…">
      <p aria-hidden="true" className="mb-4 text-muted">
        Reading every vote from Cardano. This can take a few seconds…
      </p>
      <div className="grid gap-4 lg:grid-cols-2">
        {[0, 1].map((index) => (
          <Card key={index}>
            <Skeleton className="h-5 w-48" />
            <Skeleton className="mt-2 h-4 w-64 max-w-full" />
            <Skeleton className="mt-5 h-64" />
          </Card>
        ))}
      </div>
      <Card className="mt-4 space-y-5">
        {[0, 1, 2, 3, 4, 5].map((index) => (
          <Skeleton key={index} className="h-6" />
        ))}
      </Card>
    </Loading>
  );
}
