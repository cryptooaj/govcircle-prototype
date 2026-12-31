import Link from 'next/link';

import { LinkPending } from '@/components/motion/link-pending';
import { Avatar } from '@/components/ui/avatar';
import { communityRoutes } from '@/config/routes';
import { RoleBadges } from '@/features/people/components/role-badges';
import { formatDate } from '@/lib/dates';

import type { OpinionSummary } from '../types';

import { OpinionStatusBadge } from './opinion-status-badge';

const count = (amount: number, noun: string) => `${amount} ${noun}${amount === 1 ? '' : 's'}`;

export function OpinionCard({ opinion }: { opinion: OpinionSummary }) {
  const { author } = opinion;
  return (
    <article className="relative overflow-hidden rounded-xl border border-border bg-surface p-5 lift hover:border-primary">
      <div className="flex items-start gap-3">
        <Avatar src={author.avatarUrl} size="md" />
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-bold">
            {/* The stretched link makes the whole card one target. */}
            <Link
              href={communityRoutes(opinion.communityId).opinion(opinion.id)}
              className="after:absolute after:inset-0 after:rounded-xl"
            >
              {author.username}
              <LinkPending />
            </Link>
          </h3>
          <p className="mt-0.5 flex flex-wrap items-center gap-2 text-[15px] text-muted">
            {author.handle}
            <RoleBadges roles={author.roles} />
          </p>
        </div>
        <OpinionStatusBadge status={opinion.status} />
      </div>
      <p className="mt-4 line-clamp-3 leading-relaxed">{opinion.intent}</p>
      <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
        <span>{count(opinion.amendmentCount, 'proposed change')}</span>
        <span>{count(opinion.commentCount, 'comment')}</span>
        <span>Updated {formatDate(opinion.updatedAt)}</span>
      </p>
    </article>
  );
}
