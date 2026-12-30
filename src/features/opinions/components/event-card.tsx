import { CalendarClock } from 'lucide-react';

import { Avatar } from '@/components/ui/avatar';
import { ExternalLink } from '@/components/ui/external-link';
import { RoleBadges } from '@/features/people/components/role-badges';
import { formatDateTime } from '@/lib/dates';

import { PLATFORM_NAMES } from '../lib/event-platforms';
import type { EventStatus, OpinionEvent } from '../types';

const STATUSES: Record<EventStatus, { label: string; className: string; linkText: string }> = {
  Live: { label: 'Live now', className: 'bg-success/10 text-success', linkText: 'Join now' },
  Upcoming: { label: 'Upcoming', className: 'bg-info/10 text-info', linkText: 'Open event link' },
  Finished: { label: 'Finished', className: 'bg-muted/10 text-muted', linkText: 'Open event link' },
  Canceled: { label: 'Canceled', className: 'bg-error/10 text-error', linkText: '' },
};

interface EventCardProps {
  event: OpinionEvent;
  /** Given while the author is still writing. */
  onRemove?: () => void;
}

export function EventCard({ event, onRemove }: EventCardProps) {
  const status = STATUSES[event.status];
  return (
    <article className="rounded-xl border border-border p-4">
      <span className={`inline-block rounded-full px-3 py-0.5 text-sm font-semibold ${status.className}`}>
        {status.label}
      </span>
      <h3 className="mt-2 text-lg leading-snug font-bold">{event.subject}</h3>
      {event.description && <p className="mt-1 text-[15px] text-muted">{event.description}</p>}
      <p className="mt-3 flex items-start gap-2 text-[15px]">
        <CalendarClock size={18} className="mt-0.5 shrink-0 text-muted" aria-hidden="true" />
        {formatDateTime(event.startsAt)}, {event.duration}, on {PLATFORM_NAMES[event.platform]}
      </p>
      <ul className="mt-3 space-y-2 border-t border-border pt-3">
        {event.hosts.map(({ person, duty }) => (
          <li key={person.handle} className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <Avatar src={person.avatarUrl} />
            <span className="min-w-0 truncate text-[15px] font-semibold">{person.username}</span>
            <span className="mr-auto text-sm text-muted">{duty}</span>
            <RoleBadges roles={person.roles} />
          </li>
        ))}
      </ul>
      {event.status !== 'Canceled' && <ExternalLink href={event.link}>{status.linkText}</ExternalLink>}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="block min-h-11 font-semibold text-error hover:underline"
        >
          Remove event
        </button>
      )}
    </article>
  );
}
