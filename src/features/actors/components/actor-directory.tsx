import { Notice } from '@/components/ui/notice';
import { Stat, StatList } from '@/components/ui/stat';
import { formatCompactAda, formatPercent } from '@/lib/cardano/format';

import { GROUP_OF_ROLE } from '../lib/actor-groups';
import { actorName } from '../lib/actor-name';
import {
  cumulativeShares,
  type DirectoryView,
  matchesFilter,
  matchesQuery,
  PAGE_SIZE,
  sortActors,
} from '../lib/directory-view';
import { isRegular, votedShare } from '../lib/participation';
import { getDrepDirectory, getPoolDirectory } from '../server/actor-repository';
import type { ActorSummary } from '../types';

import { ActorTable } from './actor-table';
import { ConcentrationChart } from './concentration-chart';
import { DirectoryControls } from './directory-controls';
import { Pagination } from './pagination';
import { ParticipationChart } from './participation-chart';

const toAda = (actor: ActorSummary) => Number(BigInt(actor.power) / 1_000_000n);

interface ActorDirectoryProps {
  communityId: string;
  role: 'DRep' | 'SPO';
  view: DirectoryView;
}

/** The list of DReps or of pools, with what is worth knowing about the group. */
export async function ActorDirectory({ communityId, role, view }: ActorDirectoryProps) {
  const isDrep = role === 'DRep';
  const directory = await (isDrep ? getDrepDirectory() : getPoolDirectory()).catch((error: unknown) => {
    console.error(`The list of ${role}s is unavailable`, error);
    return null;
  });
  if (!directory) {
    return <Notice tone="error">The list could not be read from Cardano. Try again in a minute.</Notice>;
  }

  const { actors } = directory;
  const group = GROUP_OF_ROLE[role];
  const noun = isDrep ? 'representative' : 'pool';
  const active = actors.filter(({ isActive }) => isActive);
  const regular = active.filter(isRegular);
  const totalPower = active.reduce((sum, { power }) => sum + BigInt(power), 0n);
  const shares = cumulativeShares(active.map(toAda));

  const matches = actors.filter(
    (actor) => matchesFilter(actor, view.filter) && matchesQuery(actor, view.query),
  );
  const matchIds = new Set(matches.map(({ id }) => id));
  const sorted = sortActors(matches, view.sort, new Date().toISOString().slice(0, 10));
  const points = active
    .filter(({ cast }) => cast > 0)
    .flatMap((actor) => {
      const voted = votedShare(actor);
      const isMatch = matchIds.has(actor.id);
      return voted === null
        ? []
        : [{ id: actor.id, name: actorName(actor), voted, ada: toAda(actor), isMatch }];
    });
  const voters = actors.filter(({ cast }) => cast > 0).length;
  const count = (value: number) => value.toLocaleString('en-US');

  return (
    <div className="space-y-5">
      <StatList>
        <Stat
          label={isDrep ? 'Active representatives' : 'Pools that have voted'}
          value={count(isDrep ? active.length : voters)}
          detail={`of ${count(actors.length)} registered`}
        />
        <Stat label="Vote regularly" value={count(regular.length)} detail="on at least 70% of proposals" />
        <Stat
          label="Voting power"
          value={formatCompactAda(totalPower)}
          detail={isDrep ? 'given to active representatives' : 'staked with all pools'}
        />
        <Stat
          label="Ten largest"
          value={formatPercent(shares[Math.min(10, shares.length) - 1] ?? 0)}
          detail="of that power"
        />
      </StatList>

      <DirectoryControls role={role} view={view}>
        {/* Phones show the list before the second chart. */}
        <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[2fr_1fr]">
          <ParticipationChart communityId={communityId} group={group} noun={noun} points={points} />
          <div className="order-last grid grid-cols-[minmax(0,1fr)] lg:order-none">
            <ConcentrationChart noun={`${noun}s`} shares={shares} />
          </div>
          <div className="space-y-5 lg:col-span-2">
            <p role="status" className="text-[15px] text-muted">
              {count(matches.length)} {noun}
              {matches.length !== 1 && 's'}
              {view.query && ` for “${view.query}”`}
              {view.sort === 'voted' && matches.length > 1 && '. Equal ones change places every day.'}
            </p>
            {sorted.length > 0 ? (
              <ActorTable
                communityId={communityId}
                group={group}
                actors={sorted.slice((view.page - 1) * PAGE_SIZE, view.page * PAGE_SIZE)}
              />
            ) : (
              <p className="rounded-xl border border-border bg-surface p-8 text-center text-muted">
                Nobody matches. Try another name, or show all.
              </p>
            )}
            <Pagination communityId={communityId} group={group} view={view} total={sorted.length} />
          </div>
        </div>
      </DirectoryControls>
    </div>
  );
}
