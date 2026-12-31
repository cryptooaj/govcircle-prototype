import { Stat } from '@/components/ui/stat';
import { formatPercent } from '@/lib/cardano/format';

import { explainedShare, medianDaysToVote, MIN_ELIGIBLE, shareBelow, votedShare } from '../lib/participation';
import type { Participation, RecordItem } from '../types';

interface ParticipationStatsProps {
  participation: Participation;
  record: RecordItem[];
  /** Everyone to compare with. Left out for groups too small to rank. */
  peers?: Participation[];
}

/** Null for shares that say too little, and nobody hears that they beat 0% of the others. */
function compare(value: number | null, peers: (number | null)[]): string | null {
  if (value === null || peers.length === 0) return null;
  const below = shareBelow(
    value,
    peers.filter((share) => share !== null),
  );
  // Rounded down, so that nobody beats 100% of the others.
  const percent = Math.floor(below * 100);
  return percent > 0 ? `More than ${percent}% of the others.` : null;
}

function describeDays(days: number | null) {
  if (days === null) return '–';
  const rounded = Math.round(days);
  if (rounded === 0) return 'Same day';
  return rounded === 1 ? '1 day' : `${rounded} days`;
}

/** Three numbers about how someone votes. Belongs in a `StatList`. */
export function ParticipationStats({ participation, record, peers = [] }: ParticipationStatsProps) {
  const { eligible, voted, cast, explained } = participation;
  const share = votedShare(participation);
  const reasons = explainedShare(participation);
  // Whoever is too new to rank does not count for the others either.
  const ranked = share === null ? [] : peers.filter((peer) => votedShare(peer) !== null);
  return (
    <>
      <Stat
        label="Voted on"
        value={share === null ? '–' : formatPercent(share)}
        detail={
          <>
            {voted} of {eligible} closed proposals.{' '}
            {share === null
              ? `A share shows after ${MIN_ELIGIBLE} of them.`
              : compare(share, ranked.map(votedShare))}
          </>
        }
      />
      <Stat
        label="Gave reasons"
        value={reasons === null ? '–' : formatPercent(reasons)}
        detail={
          <>
            For {explained} of {cast} votes. {compare(reasons, ranked.map(explainedShare))}
          </>
        }
      />
      <Stat
        label="Usually votes after"
        value={describeDays(medianDaysToVote(record))}
        detail="Half of the votes came sooner."
      />
    </>
  );
}
