'use client';

import { useViewMode } from '@/features/view-mode/components/view-mode-provider';

import type { Tally } from '../types';

const LABELS = {
  general: { DRep: 'Representatives', SPO: 'Pool operators', CC: 'Constitutional Committee' },
  professional: { DRep: 'DReps', SPO: 'SPOs', CC: 'Constitutional Committee' },
};

const WIDTH = 100;
const HEIGHT = 3;

/** How far each group is from passing a proposal. */
export function TallyList({ tallies }: { tallies: Tally[] }) {
  const { viewMode } = useViewMode();
  return (
    <ul className="space-y-5">
      {tallies.map(({ role, yesPercent, neededPercent, votesCast }) => (
        <li key={role}>
          <p className="flex flex-wrap justify-between gap-x-3 text-[15px]">
            <span className="font-semibold">{LABELS[viewMode][role]}</span>
            <span className="text-muted">
              <strong className="text-foreground">{Math.round(yesPercent)}% yes</strong>
              {neededPercent !== null && `, needs ${Math.round(neededPercent)}%`}
            </span>
          </p>
          <svg
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            preserveAspectRatio="none"
            className="mt-2 h-2.5 w-full rounded-full"
            aria-hidden="true"
          >
            <rect width={WIDTH} height={HEIGHT} className="fill-border" />
            <rect width={Math.min(yesPercent, WIDTH)} height={HEIGHT} className="grow-in fill-primary" />
            {neededPercent !== null && (
              <rect x={neededPercent} width="0.8" height={HEIGHT} className="fill-foreground" />
            )}
          </svg>
          {viewMode === 'professional' && (
            <p className="mt-1.5 text-sm text-muted">
              Votes cast: {votesCast.Yes} yes, {votesCast.No} no, {votesCast.Abstain} abstain
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
