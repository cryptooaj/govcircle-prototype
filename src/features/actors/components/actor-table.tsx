import Link from 'next/link';

import { LinkPending } from '@/components/motion/link-pending';
import { CopyableId } from '@/components/ui/copyable-id';
import { ShareMeter } from '@/components/ui/share-meter';
import { type ActorGroup, communityRoutes } from '@/config/routes';
import { ShownIn } from '@/features/view-mode/components/shown-in';
import { formatCompactAda, shorten } from '@/lib/cardano/format';

import { actorName } from '../lib/actor-name';
import { explainedShare, votedShare } from '../lib/participation';
import type { ActorSummary } from '../types';

interface ActorTableProps {
  communityId: string;
  group: ActorGroup;
  actors: ActorSummary[];
}

const HEAD = 'px-3 py-3 text-left text-sm font-semibold text-muted first:pl-5 last:pr-5';
const CELL = 'px-3 py-3 align-middle first:pl-5 last:pr-5';

/** Phones show the name, the share of votes and the power below the name. Wider screens show every column. */
export function ActorTable({ communityId, group, actors }: ActorTableProps) {
  const isDrep = group === 'dreps';
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface">
      <table className="w-full table-fixed">
        <thead className="border-b border-border">
          <tr>
            <th scope="col" className={HEAD}>
              {isDrep ? 'Representative' : 'Pool'}
            </th>
            <th scope="col" className={`${HEAD} w-24 sm:w-44`}>
              Voted on
            </th>
            <th scope="col" className={`${HEAD} hidden w-44 md:table-cell`}>
              Gave reasons
            </th>
            <th scope="col" className={`${HEAD} hidden w-36 text-right md:table-cell`}>
              Voting power
            </th>
            {isDrep && (
              <th scope="col" className={`${HEAD} hidden w-24 text-right lg:table-cell`}>
                People
              </th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {actors.map((actor) => {
            const power = formatCompactAda(BigInt(actor.power));
            return (
              <tr key={actor.id} className="relative transition-colors hover:bg-hover">
                <th scope="row" className={`${CELL} text-left font-normal`}>
                  {/* The stretched link makes the whole row one target. */}
                  <Link
                    href={communityRoutes(communityId).actor(group, actor.id)}
                    className="block truncate font-bold after:absolute after:inset-0"
                  >
                    {actorName(actor)}
                    <LinkPending />
                  </Link>
                  <span className="flex flex-wrap gap-x-2 text-sm text-muted">
                    {!isDrep && <span>{actor.ticker ?? shorten(actor.id)}</span>}
                    {!actor.isActive && <span>Inactive</span>}
                    <span className="md:hidden">{power}</span>
                  </span>
                  <ShownIn mode="professional">
                    <div className="relative z-10">
                      <CopyableId label={isDrep ? 'DRep id' : 'Pool id'} value={actor.id} />
                    </div>
                  </ShownIn>
                </th>
                <td className={CELL}>
                  <ShareMeter share={votedShare(actor)} emptyText="Too new" />
                </td>
                <td className={`${CELL} hidden md:table-cell`}>
                  <ShareMeter share={explainedShare(actor)} emptyText="No votes yet" />
                </td>
                <td className={`${CELL} hidden text-right tabular-nums md:table-cell`}>{power}</td>
                {isDrep && (
                  <td className={`${CELL} hidden text-right tabular-nums lg:table-cell`}>
                    {(actor.people ?? 0).toLocaleString('en-US')}
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
