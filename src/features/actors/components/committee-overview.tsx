import Link from 'next/link';

import { CopyableId } from '@/components/ui/copyable-id';
import { Notice } from '@/components/ui/notice';
import { ShareMeter } from '@/components/ui/share-meter';
import { Stat, StatList } from '@/components/ui/stat';
import { communityRoutes } from '@/config/routes';
import { ShownIn } from '@/features/view-mode/components/shown-in';
import { formatPercent, shorten } from '@/lib/cardano/format';
import { formatDate, formatMonth } from '@/lib/dates';

import { explainedShare, votedShare } from '../lib/participation';
import { choiceOf } from '../lib/record-choices';
import { getCommittee } from '../server/committee-repository';
import type { CommitteeMember } from '../types';

import { AgreementMatrix, type MatrixColumn } from './agreement-matrix';
import { SeatsTimeline } from './seats-timeline';

const MATRIX_COLUMNS = 20;

const nameOf = ({ name, id }: CommitteeMember) => name ?? shorten(id);

/** Proposals that everyone who answered yes or no answered alike, between 0 and 1. */
function agreementShare(columns: MatrixColumn[]) {
  const answers = columns
    .map(({ choices }) => Object.values(choices).filter((choice) => choice === 'Yes' || choice === 'No'))
    .filter(({ length }) => length > 1);
  if (answers.length === 0) return null;
  return answers.filter((choices) => new Set(choices).size === 1).length / answers.length;
}

/** The Constitutional Committee: who sits on it, how they vote and for how long. */
export async function CommitteeOverview({ communityId }: { communityId: string }) {
  const committee = await getCommittee().catch((error: unknown) => {
    console.error('The committee is unavailable', error);
    return null;
  });
  if (!committee) {
    return <Notice tone="error">The list could not be read from Cardano. Try again in a moment.</Notice>;
  }

  const { members, quorum, minimumSize, ballot } = committee;
  const current = members.filter(({ isCurrent }) => isCurrent);
  const former = members.filter(({ isCurrent }) => !isCurrent);
  const byProposal = new Map(
    current.map(({ id, record }) => [id, new Map(record.map((item) => [item.id, choiceOf(item)]))]),
  );
  const columns: MatrixColumn[] = ballot.toReversed().map((item) => ({
    ...item,
    choices: Object.fromEntries(current.map(({ id }) => [id, byProposal.get(id)?.get(item.id) ?? 'None'])),
  }));
  const closed = columns.filter(({ closedAt }) => closedAt !== null);
  const agreement = agreementShare(closed.slice(0, MATRIX_COLUMNS));
  const firstEnd = current.map(({ endsAt }) => endsAt).sort()[0];
  const leaving = current.filter(({ endsAt }) => endsAt === firstEnd).length;
  const seats = members.flatMap((member) =>
    member.firstVotedAt
      ? [
          {
            id: member.id,
            name: nameOf(member),
            startsAt: member.firstVotedAt,
            endsAt: member.endsAt,
            isCurrent: member.isCurrent,
          },
        ]
      : [],
  );

  return (
    <div className="space-y-5">
      <StatList>
        <Stat label="Members" value={current.length} detail={`At least ${minimumSize} are needed.`} />
        <Stat
          label="Yes votes to pass"
          value={`${Math.ceil(quorum * current.length)} of ${current.length}`}
          detail="When nobody abstains."
        />
        <Stat
          label="Agree with each other"
          value={agreement === null ? '–' : formatPercent(agreement)}
          detail={`On the last ${Math.min(closed.length, MATRIX_COLUMNS)} closed proposals.`}
        />
        <Stat
          label="Next terms end"
          value={firstEnd ? formatMonth(firstEnd) : '–'}
          detail={leaving === 1 ? 'For one member.' : `For ${leaving} members.`}
        />
      </StatList>
      <MemberTable communityId={communityId} title="Current members" members={current} />
      <AgreementMatrix
        communityId={communityId}
        members={current.map((member) => ({ id: member.id, name: nameOf(member) }))}
        columns={columns.slice(0, MATRIX_COLUMNS)}
      />
      <SeatsTimeline seats={seats} now={new Date().toISOString()} />
      {former.length > 0 && <MemberTable communityId={communityId} title="Former members" members={former} />}
    </div>
  );
}

interface MemberTableProps {
  communityId: string;
  title: string;
  members: CommitteeMember[];
}

const HEAD = 'px-3 py-3 text-left text-sm font-semibold text-muted first:pl-5 last:pr-5';
const CELL = 'px-3 py-3 align-middle first:pl-5 last:pr-5';

function MemberTable({ communityId, title, members }: MemberTableProps) {
  return (
    <section>
      <h2 className="mb-3 text-xl font-bold">{title}</h2>
      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        <table className="w-full table-fixed">
          <thead className="border-b border-border">
            <tr>
              <th scope="col" className={HEAD}>
                Member
              </th>
              <th scope="col" className={`${HEAD} w-24 sm:w-44`}>
                Voted on
              </th>
              <th scope="col" className={`${HEAD} hidden w-44 md:table-cell`}>
                Gave reasons
              </th>
              <th scope="col" className={`${HEAD} hidden w-40 text-right md:table-cell`}>
                {members[0]?.isCurrent ? 'Term ends' : 'Last vote'}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {members.map((member) => (
              <tr key={member.id} className="relative transition-colors hover:bg-hover">
                <th scope="row" className={`${CELL} text-left font-normal`}>
                  <Link
                    href={communityRoutes(communityId).actor('committee', member.id)}
                    className="block truncate font-bold after:absolute after:inset-0"
                  >
                    {nameOf(member)}
                  </Link>
                  <span className="text-sm text-muted md:hidden">
                    {member.isCurrent ? 'until' : 'left'} {formatMonth(member.endsAt)}
                  </span>
                  <ShownIn mode="professional">
                    <div className="relative z-10">
                      <CopyableId label="Hot id" value={member.id} />
                    </div>
                  </ShownIn>
                </th>
                <td className={CELL}>
                  <ShareMeter share={votedShare(member)} emptyText="Too new" />
                </td>
                <td className={`${CELL} hidden md:table-cell`}>
                  <ShareMeter share={explainedShare(member)} emptyText="No votes yet" />
                </td>
                <td className={`${CELL} hidden text-right tabular-nums md:table-cell`}>
                  {formatDate(member.endsAt)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
