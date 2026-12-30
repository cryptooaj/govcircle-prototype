import React from 'react';
import { ArrowUpRight, CalendarClock } from 'lucide-react';
import { EventStatus, OpinionEvent, SocialPlatform } from '../../types';
import { RoleBadge } from '../RoleBadge/RoleBadge';

const STATUS: Record<EventStatus, { label: string; style: string; action?: string }> = {
  'Live Now': { label: 'Live now', style: 'text-success bg-success/10', action: 'Join now' },
  Waiting: { label: 'Upcoming', style: 'text-info bg-info/10', action: 'Open event link' },
  Finished: { label: 'Finished', style: 'text-textSecondary bg-textSecondary/10', action: 'Open event link' },
  Canceled: { label: 'Canceled', style: 'text-error bg-error/10' },
};

const PLATFORM: Record<SocialPlatform, string> = {
  x: 'X',
  youtube: 'YouTube',
  discord: 'Discord',
  facebook: 'Facebook',
  instagram: 'Instagram',
};

interface EventCardProps {
  event: OpinionEvent;
  /** Given while drafting: the author can cancel or remove the event. */
  onCancel?: () => void;
  onDelete?: () => void;
}

export const EventCard: React.FC<EventCardProps> = ({ event, onCancel, onDelete }) => {
  const status = STATUS[event.status];
  const canCancel = onCancel && event.status !== 'Canceled' && event.status !== 'Finished';
  const link = event.link && /^https?:\/\//i.test(event.link) ? event.link : null;

  return (
    <article className="rounded-xl border border-border p-4">
      <span className={`inline-block rounded-full px-3 py-0.5 text-sm font-semibold ${status.style}`}>{status.label}</span>
      <h3 className="mt-2 text-lg leading-snug font-bold">{event.subject}</h3>
      {event.description && <p className="mt-1 text-[15px] text-textSecondary">{event.description}</p>}
      <p className="mt-3 flex items-start gap-2 text-[15px]">
        <CalendarClock size={18} className="mt-0.5 shrink-0 text-textSecondary" aria-hidden="true" />
        {event.startDate.replace(' | ', ', ')}, {event.duration}, on {PLATFORM[event.socialMedia]}
      </p>
      <ul className="mt-3 space-y-2 border-t border-border pt-3">
        {event.hosts.map((host) => (
          <li key={host.username} className="flex items-center gap-2.5">
            <img src={host.avatar} alt="" className="size-8 shrink-0 rounded-full border border-border object-cover" />
            <span className="min-w-0 truncate text-[15px] font-semibold">{host.username}</span>
            <span className="text-sm text-textSecondary">{host.duty}</span>
            <span className="ml-auto flex shrink-0 gap-1">
              {host.roles.map((role) => (
                <RoleBadge key={role.type} role={role} />
              ))}
            </span>
          </li>
        ))}
      </ul>
      {link && status.action && !onDelete && (
        <a
          href={link}
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-flex min-h-11 items-center gap-1.5 font-semibold text-primary hover:underline"
        >
          {status.action}
          <ArrowUpRight size={17} aria-hidden="true" />
        </a>
      )}
      {onDelete && (
        <div className="mt-2 flex gap-4 text-[15px] font-semibold">
          {canCancel && (
            <button type="button" onClick={onCancel} className="min-h-11 text-textSecondary hover:text-textPrimary">
              Mark as canceled
            </button>
          )}
          <button type="button" onClick={onDelete} className="min-h-11 text-error hover:underline">
            Remove
          </button>
        </div>
      )}
    </article>
  );
};
