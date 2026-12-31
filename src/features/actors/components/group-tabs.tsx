import Link from 'next/link';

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
      className="grid w-full grid-cols-3 gap-1 rounded-xl bg-surface-muted p-1 md:w-auto"
    >
      {TABS.map(({ group, label, code }) => (
        <Link
          key={group}
          href={communityRoutes(communityId).actorGroup(group)}
          aria-current={group === current ? 'page' : undefined}
          className="flex min-h-12 flex-col items-center justify-center rounded-lg px-2 text-center text-[13px] leading-tight font-semibold text-muted hover:text-foreground aria-[current]:bg-surface aria-[current]:text-foreground aria-[current]:shadow-sm sm:px-5 sm:text-[15px]"
        >
          {label}
          <span className="text-xs font-normal">{code}</span>
        </Link>
      ))}
    </nav>
  );
}
