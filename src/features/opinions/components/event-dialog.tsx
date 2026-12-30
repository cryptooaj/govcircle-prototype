'use client';

import { type FormEvent, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Dialog, DialogBody, DialogFooter } from '@/components/ui/dialog';
import { FormField } from '@/components/ui/form-field';
import { Notice } from '@/components/ui/notice';
import type { Person } from '@/features/people/types';

import { EMPTY_EVENT_FORM, type EventForm, toEvent } from '../lib/event-form';
import { PLATFORM_NAMES } from '../lib/event-platforms';
import type { EventHost, EventPlatform, OpinionEvent } from '../types';

import { EventHostsField } from './event-hosts-field';

interface EventDialogProps {
  /** Always the first host. */
  author: Person;
  people: Person[];
  onSave: (event: OpinionEvent) => void;
  onClose: () => void;
}

export function EventDialog({ author, people, onSave, onClose }: EventDialogProps) {
  const [form, setForm] = useState<EventForm>(EMPTY_EVENT_FORM);
  const [hosts, setHosts] = useState<EventHost[]>([{ person: author, duty: 'Host' }]);
  const [error, setError] = useState('');

  const change = (changes: Partial<EventForm>) => {
    setForm({ ...form, ...changes });
    setError('');
  };

  const handleSubmit = (submission: FormEvent) => {
    submission.preventDefault();
    const event = toEvent(form, hosts, crypto.randomUUID());
    if ('error' in event) {
      setError(event.error);
      return;
    }
    onSave(event);
    onClose();
  };

  return (
    <Dialog title="Add an event" onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
        <DialogBody className="space-y-4">
          <FormField label="Subject">
            <input
              value={form.subject}
              onChange={(event) => change({ subject: event.target.value })}
              placeholder="Community call"
              className="field font-normal"
            />
          </FormField>
          <FormField label="Description">
            <textarea
              value={form.description}
              onChange={(event) => change({ description: event.target.value })}
              placeholder="What is this event about?"
              className="field min-h-24 font-normal"
            />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Date and time, in UTC">
              <input
                type="datetime-local"
                value={form.startsAt}
                onChange={(event) => change({ startsAt: event.target.value })}
                className="field font-normal"
              />
            </FormField>
            <FormField label="Duration">
              <input
                value={form.duration}
                onChange={(event) => change({ duration: event.target.value })}
                placeholder="1h 30m"
                className="field font-normal"
              />
            </FormField>
            <FormField label="Platform">
              <select
                value={form.platform}
                onChange={(event) => change({ platform: event.target.value as EventPlatform })}
                className="field font-normal"
              >
                {Object.entries(PLATFORM_NAMES).map(([value, name]) => (
                  <option key={value} value={value}>
                    {name}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label="Link">
              <input
                type="url"
                value={form.link}
                onChange={(event) => change({ link: event.target.value })}
                placeholder="https://"
                className="field font-normal"
              />
            </FormField>
          </div>
          <EventHostsField hosts={hosts} people={people} onChange={setHosts} />
          {error && <Notice tone="error">{error}</Notice>}
        </DialogBody>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Add event</Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
