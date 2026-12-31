import { formatPercent } from '@/lib/cardano/format';

/** A share as a number and a bar. Null shows as a dash. */
export function ShareMeter({ share, emptyText }: { share: number | null; emptyText: string }) {
  if (share === null) return <span className="text-sm text-muted">{emptyText}</span>;
  return (
    <span className="flex items-center gap-3">
      <span className="w-11 shrink-0 text-right font-semibold tabular-nums">{formatPercent(share)}</span>
      <svg className="hidden h-1.5 w-20 shrink-0 rounded-full sm:block" aria-hidden="true">
        <rect width="100%" height="100%" className="fill-primary/15" />
        <rect width={`${share * 100}%`} height="100%" rx="3" className="fill-primary" />
      </svg>
    </span>
  );
}
