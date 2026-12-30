'use client';

import { X } from 'lucide-react';
import { useState } from 'react';

import { Avatar } from '@/components/ui/avatar';
import { Button, IconButton } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import type { Person } from '@/features/people/types';

import type { EventDuty, EventHost } from '../types';

/** The author is the host, so only these can be given to others. */
const DUTIES: EventDuty[] = ['Speaker', 'Co-Host'];

interface EventHostsFieldProps {
  hosts: EventHost[];
  people: Person[];
  onChange: (hosts: EventHost[]) => void;
}

export function EventHostsField({ hosts, people, onChange }: EventHostsFieldProps) {
  const [handle, setHandle] = useState('');
  const [duty, setDuty] = useState<EventDuty>('Speaker');

  const available = people.filter((person) => hosts.every((host) => host.person.handle !== person.handle));
  const selected = available.find((person) => person.handle === handle);

  const addHost = () => {
    if (!selected) return;
    onChange([...hosts, { person: selected, duty }]);
    setHandle('');
  };

  return (
    <fieldset>
      <legend className="mb-2 font-bold">Hosts and speakers</legend>
      <ul className="mb-3 space-y-2">
        {hosts.map((host) => (
          <li
            key={host.person.handle}
            className="flex min-h-12 items-center gap-3 rounded-lg bg-surface-muted px-3"
          >
            <Avatar src={host.person.avatarUrl} />
            <span className="min-w-0 flex-1 truncate font-semibold">{host.person.username}</span>
            <span className="text-sm text-muted">{host.duty}</span>
            {host.duty !== 'Host' && (
              <IconButton
                label={`Remove ${host.person.username}`}
                icon={<X size={17} />}
                onClick={() => onChange(hosts.filter((other) => other !== host))}
                className="-mr-2"
              />
            )}
          </li>
        ))}
      </ul>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <FormField label="Add a person" className="flex-1">
          <select
            value={handle}
            onChange={(event) => setHandle(event.target.value)}
            className="field font-normal"
          >
            <option value="">Choose a person</option>
            {available.map((person) => (
              <option key={person.handle} value={person.handle}>
                {person.username}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="As" className="sm:w-32">
          <select
            value={duty}
            onChange={(event) => setDuty(event.target.value as EventDuty)}
            className="field font-normal"
          >
            {DUTIES.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </FormField>
        <Button variant="secondary" onClick={addHost} disabled={!selected}>
          Add person
        </Button>
      </div>
    </fieldset>
  );
}
