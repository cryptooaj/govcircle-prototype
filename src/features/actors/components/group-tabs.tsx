import Link from 'next/link';

import { ActiveMark } from '@/components/motion/active-mark';
import { LinkPending } from '@/components/motion/link-pending';
import { type ActorGroup, communityRoutes } from '@/config/routes';

const TABS: { group: ActorGroup; label: string; code: string }[] = [
  { group: 'dreps', label: 'Representatives', code: 'DReps' },
  { group: 'pools', label: 'Pool operators', code: 'SPOs' },
  { group: 'committee', label: 'Committee', code: 'CC' },
];

/** Switches between the three lists. */
export function GroupTabs({ communityId, current }: { communityId: string; current: ActorGroup }) {
  return (
    <nav
      aria-label="Actors"
      className="isolate grid w-full grid-cols-3 gap-1 rounded-xl bg-surface-muted p-1 md:w-auto"
    >
      {TABS.map(({ group, label, code }) => (
        <Link
          key={group}
          href={communityRoutes(communityId).actorGroup(group)}
          aria-current={group === current ? 'page' : undefined}
          className="relative flex min-h-12 flex-col items-center justify-center rounded-lg px-2 text-center text-[13px] leading-tight font-semibold text-muted transition-colors hover:text-foreground aria-[current]:text-foreground sm:px-5 sm:text-[15px]"
        >
          {label}
          <span className="text-xs font-normal">{code}</span>
          <LinkPending />
          {group === current && (
            <ActiveMark group="actors" className="inset-0 -z-10 rounded-lg bg-surface shadow-sm" />
          )}
        </Link>
      ))}
    </nav>
  );
}
