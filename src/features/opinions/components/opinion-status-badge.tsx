import type { OpinionStatus } from '../types';

const STYLES: Record<OpinionStatus, string> = {
  Live: 'bg-success/10 text-success',
  Voting: 'bg-warning/10 text-warning',
  Ratified: 'bg-info/10 text-info',
  Denied: 'bg-error/10 text-error',
  Closed: 'bg-muted/10 text-muted',
  Draft: 'bg-muted/10 text-muted',
};

export function OpinionStatusBadge({ status }: { status: OpinionStatus }) {
  return (
    <span className={`inline-block shrink-0 rounded-full px-3 py-1 text-sm font-semibold ${STYLES[status]}`}>
      {status}
    </span>
  );
}
