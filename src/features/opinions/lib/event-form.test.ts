import { expect, it } from 'vitest';

import { EMPTY_EVENT_FORM, toEvent } from './event-form';

const form = { ...EMPTY_EVENT_FORM, subject: ' Call ', startsAt: '2027-01-12T18:00' };

it('reads the time as UTC', () => {
  expect(toEvent(form, [], 'e1')).toMatchObject({
    subject: 'Call',
    startsAt: '2027-01-12T18:00:00.000Z',
    status: 'Upcoming',
    link: undefined,
  });
});

it.each([
  [{ subject: ' ' }, 'subject'],
  [{ startsAt: '' }, 'date'],
  [{ link: 'javascript:alert(1)' }, 'link'],
])('refuses %j', (changes, reason) => {
  expect(toEvent({ ...form, ...changes }, [], 'e1')).toEqual({ error: expect.stringContaining(reason) });
});
