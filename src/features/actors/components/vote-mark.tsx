import { Check, type LucideIcon, Minus, X } from 'lucide-react';

import type { RecordChoice } from '../lib/record-choices';

const MARKS: Record<RecordChoice, { icon: LucideIcon | null; className: string }> = {
  Yes: { icon: Check, className: 'bg-vote-yes text-surface' },
  No: { icon: X, className: 'bg-vote-no text-surface' },
  Abstain: { icon: Minus, className: 'bg-vote-abstain text-foreground' },
  None: { icon: null, className: 'border-2 border-border bg-surface' },
};

/** A small square for one vote. The sign inside says the same as the colour. */
export function VoteMark({ choice, className = '' }: { choice: RecordChoice; className?: string }) {
  const { icon: Icon, className: colors } = MARKS[choice];
  return (
    <span
      aria-hidden="true"
      className={`inline-flex size-5 shrink-0 items-center justify-center rounded ${colors} ${className}`}
    >
      {Icon && <Icon size={13} strokeWidth={3} />}
    </span>
  );
}
