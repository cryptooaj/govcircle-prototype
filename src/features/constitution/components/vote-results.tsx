import type { ConstitutionVersionSummary } from '../types';

import { VotingBar } from './voting-bar';

export function VoteResults({ votes }: { votes: ConstitutionVersionSummary['votes'] }) {
  return (
    <div className="space-y-4">
      <VotingBar label="Constitutional Committee" result={votes.committee} />
      <VotingBar label="DReps" result={votes.dreps} />
    </div>
  );
}
