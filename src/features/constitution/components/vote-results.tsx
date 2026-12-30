'use client';

import { useViewMode } from '@/features/view-mode/components/view-mode-provider';

import type { ConstitutionVersionSummary } from '../types';

import { VotingBar } from './voting-bar';

const LABELS = {
  general: { committee: 'Committee that guards the constitution', dreps: 'Representatives of ADA holders' },
  professional: { committee: 'Constitutional Committee', dreps: 'DReps' },
};

export function VoteResults({ votes }: { votes: ConstitutionVersionSummary['votes'] }) {
  const labels = LABELS[useViewMode().viewMode];
  return (
    <div className="space-y-4">
      <VotingBar label={labels.committee} result={votes.committee} />
      <VotingBar label={labels.dreps} result={votes.dreps} />
    </div>
  );
}
