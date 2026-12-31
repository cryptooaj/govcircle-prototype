import { Suspense } from 'react';

import { Card } from '@/components/ui/card';
import { CopyableId } from '@/components/ui/copyable-id';
import { ExternalLink } from '@/components/ui/external-link';
import { Notice } from '@/components/ui/notice';
import { Stat, StatList } from '@/components/ui/stat';
import { DelegateButton } from '@/features/delegation/components/delegate-button';
import { canDelegateOn } from '@/features/delegation/lib/delegation-networks';
import { ShownIn } from '@/features/view-mode/components/shown-in';
import { formatCompactAda, formatPercent, formatShortAda } from '@/lib/cardano/format';
import { govToolDrepUrl } from '@/lib/cardano/tool-links';
import { formatDate } from '@/lib/dates';

import { actorName } from '../lib/actor-name';
import {
  type Directory,
  getPoolDetail,
  getPowerHistory,
  getRecord,
  getStatement,
  type PoolDetail,
} from '../server/actor-repository';
import type { ActorSummary, Statement } from '../types';

import { ParticipationStats } from './participation-stats';
import { PowerChart } from './power-chart';
import { ProfileHeader } from './profile-header';
import { VotingRecord } from './voting-record';

interface ActorProfileProps {
  communityId: string;
  actor: ActorSummary;
  directory: Directory;
}

/** Everything about one DRep or pool. */
export async function ActorProfile({ communityId, actor, directory }: ActorProfileProps) {
  const isDrep = actor.role === 'DRep';
  const [record, statement, pool] = await Promise.all([
    getRecord(actor, directory.ballot),
    isDrep ? getStatement(actor.id) : null,
    isDrep ? null : getPoolDetail(actor.id),
  ]);

  const active = directory.actors.filter(({ isActive }) => isActive);
  const totalPower = active.reduce((sum, { power }) => sum + BigInt(power), 0n);
  const name = actorName(actor);
  const people = actor.people ?? pool?.people;
  const powerShare = totalPower > 0n ? Number((BigInt(actor.power) * 100_000n) / totalPower) / 100_000 : 0;

  return (
    <article>
      <ProfileHeader role={actor.role} id={actor.id} name={name} status={actor.isActive ? null : 'Inactive'}>
        <p>
          {isDrep ? 'Votes for' : 'Runs a pool for'} {describePeople(people)} with{' '}
          {formatCompactAda(BigInt(actor.power))}.
        </p>
        {isDrep && (
          <div className="mt-3">
            <LetThemVote drep={actor} />
          </div>
        )}
      </ProfileHeader>

      <div className="space-y-5">
        {!actor.isActive && (
          <Notice tone="warning">
            They have not voted for a long time, so the ADA behind them does not count until they vote again.
          </Notice>
        )}
        <StatList>
          <ParticipationStats participation={actor} record={record} peers={active} />
          <Stat
            label="Voting power"
            value={formatCompactAda(BigInt(actor.power))}
            detail={
              actor.isActive &&
              `${powerShare < 0.001 ? 'Less than 0.1%' : formatPercent(powerShare, 1)} of all ${isDrep ? 'active power' : 'stake'}`
            }
          />
        </StatList>

        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[1.5fr_1fr]">
          <VotingRecord communityId={communityId} voterId={actor.id} voterName={name} record={record} />
          <div className="space-y-5">
            {/* The history can take many seconds, and nothing else waits for it. */}
            <Suspense fallback={<PowerNotice>Reading the history from Cardano…</PowerNotice>}>
              <PowerHistory actor={actor} />
            </Suspense>
            {statement && <StatementCard statement={statement} />}
            {pool && <PoolCard pool={pool} />}
            <ShownIn mode="professional">
              <Card>
                <h2 className="mb-2 text-xl font-bold">On the chain</h2>
                <CopyableId label={isDrep ? 'DRep id' : 'Pool id'} value={actor.id} />
                <Fact label="Voting power" value={`${formatShortAda(BigInt(actor.power))} ADA`} />
                <Fact label="Can vote since" value={formatDate(actor.since)} />
              </Card>
            </ShownIn>
          </div>
        </div>
      </div>
    </article>
  );
}

/** The lists of actors show mainnet, where choosing inside GovCircle opens last. */
function LetThemVote({ drep }: { drep: ActorSummary }) {
  if (canDelegateOn('mainnet')) {
    return <DelegateButton network="mainnet" choice={{ id: drep.id, name: drep.name }} />;
  }
  return (
    <ExternalLink href={govToolDrepUrl('mainnet', drep.id)}>Let them vote for you on GovTool</ExternalLink>
  );
}

function describePeople(people: number | undefined) {
  if (people === undefined) return 'people';
  return people === 1 ? '1 person' : `${people.toLocaleString('en-US')} people`;
}

async function PowerHistory({ actor }: { actor: ActorSummary }) {
  const points = await getPowerHistory(actor);
  if (points === null)
    return <PowerNotice>It could not be read from Cardano. Try again in a moment.</PowerNotice>;
  if (points.length < 2) return <PowerNotice>There is no history yet.</PowerNotice>;
  return <PowerChart points={points} />;
}

function PowerNotice({ children }: { children: string }) {
  return (
    <Card>
      <h2 className="text-xl font-bold">Voting power over time</h2>
      <p className="mt-2 text-muted">{children}</p>
    </Card>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <p className="flex flex-wrap justify-between gap-x-4 border-t border-border py-3 text-[15px]">
      <span className="text-muted">{label}</span>
      <span className="font-semibold tabular-nums">{value}</span>
    </p>
  );
}

function StatementCard({ statement }: { statement: Statement }) {
  const parts = [
    { title: 'What they want', text: statement.objectives },
    { title: 'Why they do it', text: statement.motivations },
    { title: 'What they bring', text: statement.qualifications },
  ].filter(({ text }) => text !== null);
  if (parts.length === 0 && statement.links.length === 0) return null;
  return (
    <Card>
      <h2 className="text-xl font-bold">In their own words</h2>
      {parts.map(({ title, text }, index) => (
        <details
          key={title}
          open={index === 0}
          className="mt-3 border-t border-border pt-2 first-of-type:border-0"
        >
          <summary className="min-h-11 cursor-pointer py-2 font-bold">{title}</summary>
          <p className="font-serif text-[17px] leading-relaxed break-words whitespace-pre-line">{text}</p>
        </details>
      ))}
      {statement.links.length > 0 && (
        <ul className="mt-4 border-t border-border pt-2">
          {statement.links.map(({ url, label }) => (
            <li key={url} className="[&_a]:max-w-full [&_a]:wrap-anywhere">
              <ExternalLink href={url}>{label}</ExternalLink>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

const SILENT_VOTES: Record<PoolDetail['silentVote'], string> = {
  abstain: 'When it does not vote, its stake stays out of the count.',
  'no-confidence': 'When it does not vote, its stake counts as no confidence in the committee.',
  no: 'When it does not vote, its stake counts as a no.',
};

function PoolCard({ pool }: { pool: PoolDetail }) {
  return (
    <Card>
      <h2 className="text-xl font-bold">About the pool</h2>
      {pool.description && <p className="mt-2 break-words">{pool.description}</p>}
      <p className="mt-2 text-muted">{SILENT_VOTES[pool.silentVote]}</p>
      <ExternalLink href={pool.homepage ?? undefined}>Website of the pool</ExternalLink>
      <ShownIn mode="professional">
        <div className="mt-3">
          <Fact label="Pledge" value={`${formatShortAda(BigInt(pool.pledge))} ADA`} />
          <Fact label="Margin" value={formatPercent(pool.margin, 2)} />
          <Fact label="Fixed cost" value={`${formatShortAda(BigInt(pool.fixedCost))} ADA`} />
          <Fact label="Saturation" value={`${pool.saturation.toFixed(1)}%`} />
          <Fact label="Blocks made" value={pool.blocks.toLocaleString('en-US')} />
        </div>
      </ShownIn>
    </Card>
  );
}
