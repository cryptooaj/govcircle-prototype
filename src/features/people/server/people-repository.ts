import 'server-only';

import type { Person } from '../types';

import { samplePeople } from './sample-people';

/** The people who can be mentioned in a comment or invited to an event. */
export async function getPeople(): Promise<Person[]> {
  return Object.values(samplePeople).toSorted((a, b) => a.username.localeCompare(b.username));
}
