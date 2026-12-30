import 'server-only';

import { getVersionSummaries } from '@/features/constitution/server/constitution-repository';
import { getPeople } from '@/features/people/server/people-repository';

import type { ReferenceOptions } from '../types';

/** What comments can point to, reduced to what the browser needs. */
export async function getReferenceOptions(): Promise<ReferenceOptions> {
  const [people, versions] = await Promise.all([getPeople(), getVersionSummaries()]);
  return {
    people: people.map(({ username, handle }) => ({ username, handle })),
    versions: versions.map(({ version, label }) => ({ version, label })),
  };
}
