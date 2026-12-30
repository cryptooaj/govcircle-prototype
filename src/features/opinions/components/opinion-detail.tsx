import { Avatar } from '@/components/ui/avatar';
import { Card } from '@/components/ui/card';
import { ProposedChanges } from '@/features/amendments/components/proposed-changes';
import { RoleBadges } from '@/features/people/components/role-badges';
import { RoleIds } from '@/features/people/components/role-ids';
import { formatDate } from '@/lib/dates';

import type { Opinion, ReferenceOptions } from '../types';

import { CommentsSection } from './comments-section';
import { EventCard } from './event-card';
import { OpinionStatusBadge } from './opinion-status-badge';

export function OpinionDetail({ opinion, references }: { opinion: Opinion; references: ReferenceOptions }) {
  const { author, events, amendments } = opinion;
  return (
    <div className="space-y-5">
      <div
        className={`grid grid-cols-[minmax(0,1fr)] items-start gap-5 ${events.length > 0 ? 'lg:grid-cols-[1.5fr_1fr]' : ''}`}
      >
        <Card className="sm:!p-8">
          <div className="flex flex-wrap items-center gap-4">
            <Avatar src={author.avatarUrl} size="lg" />
            <div className="min-w-0 flex-1">
              <h1 className="text-2xl font-extrabold tracking-tight break-words sm:text-3xl">
                {author.username}
              </h1>
              <p className="mt-1 flex flex-wrap items-center gap-2 text-muted">
                {author.handle}
                <RoleBadges roles={author.roles} />
              </p>
            </div>
            <OpinionStatusBadge status={opinion.status} />
          </div>
          <RoleIds roles={author.roles} />
          <p className="mt-6 max-w-[65ch] font-serif text-xl leading-relaxed whitespace-pre-line">
            {opinion.intent}
          </p>
          <p className="mt-6 text-[15px] text-muted">
            Created {formatDate(opinion.createdAt)}. Updated {formatDate(opinion.updatedAt)}.
          </p>
        </Card>

        {events.length > 0 && (
          <Card>
            <h2 className="mb-4 text-xl font-bold">Events</h2>
            <div className="space-y-4">
              {events.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          </Card>
        )}
      </div>

      <ProposedChanges amendments={amendments} />
      <CommentsSection opinion={opinion} amendmentCount={amendments.length} references={references} />
    </div>
  );
}
