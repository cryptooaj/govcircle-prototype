import { toExternalUrl } from '@/lib/external-url';

import type { EventHost, EventPlatform, OpinionEvent } from '../types';

export interface EventForm {
  subject: string;
  description: string;
  /** From a `datetime-local` field, read as UTC. For example "2027-01-12T18:00". */
  startsAt: string;
  duration: string;
  platform: EventPlatform;
  link: string;
}

export const EMPTY_EVENT_FORM: EventForm = {
  subject: '',
  description: '',
  startsAt: '',
  duration: '1h',
  platform: 'x',
  link: '',
};

/** Turns the form into an event, or returns the reason why it cannot. */
export function toEvent(form: EventForm, hosts: EventHost[], id: string): OpinionEvent | { error: string } {
  const [subject, link] = [form.subject.trim(), form.link.trim()];
  const startsAt = Date.parse(`${form.startsAt}Z`);
  if (!subject) return { error: 'Give the event a subject.' };
  if (Number.isNaN(startsAt)) return { error: 'Choose a date and time.' };
  if (link && !toExternalUrl(link)) return { error: 'The link must start with https:// or http://.' };
  return {
    id,
    subject,
    description: form.description.trim(),
    startsAt: new Date(startsAt).toISOString(),
    duration: form.duration.trim() || EMPTY_EVENT_FORM.duration,
    platform: form.platform,
    status: 'Upcoming',
    link: link || undefined,
    hosts,
  };
}
