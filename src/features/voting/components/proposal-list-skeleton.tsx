import { Loading, Skeleton } from '@/components/ui/skeleton';

/** Holds the place of the proposals while they are read from the chain. */
export function ProposalListSkeleton({ count }: { count: number }) {
  return (
    <Loading
      label="Reading proposals from Cardano…"
      className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2"
    >
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="rounded-xl border border-border bg-surface p-5">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="mt-3 h-6 w-4/5" />
          <Skeleton className="mt-4 h-4" />
          <Skeleton className="mt-2 h-4" />
          <Skeleton className="mt-2 h-4 w-2/3" />
          <Skeleton className="mt-6 h-4 w-40" />
        </div>
      ))}
    </Loading>
  );
}
