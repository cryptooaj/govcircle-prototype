'use client';

import { useState } from 'react';

import { SearchField } from '@/components/ui/search-field';

import type { Community, CommunityKind } from '../types';

import { CommunityCard } from './community-card';

const GROUPS: { kind: CommunityKind; title: string }[] = [
  { kind: 'blockchain', title: 'Blockchains and DAOs' },
  { kind: 'country', title: 'Countries' },
];

/** Every listed constitution, open ones first. */
export function CommunityDirectory({ communities }: { communities: Community[] }) {
  const [search, setSearch] = useState('');
  const query = search.trim().toLowerCase();
  const results = communities.filter(({ name, constitutionTitle }) =>
    `${name}\n${constitutionTitle}`.toLowerCase().includes(query),
  );

  return (
    <>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Choose a constitution</h2>
        <SearchField label="Search countries and blockchains" value={search} onChange={setSearch} />
      </div>
      <div className="space-y-10">
        {GROUPS.map(({ kind, title }) => {
          const group = results
            .filter((community) => community.kind === kind)
            .toSorted((a, b) => Number(b.isOpen) - Number(a.isOpen));
          if (group.length === 0) return null;
          return (
            <section key={kind}>
              <h3 className="mb-3 text-lg font-bold text-muted">{title}</h3>
              <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {group.map((community) => (
                  <CommunityCard key={community.id} community={community} />
                ))}
              </div>
            </section>
          );
        })}
        {results.length === 0 && (
          <p className="py-12 text-center text-muted">No constitution matches “{search}” yet.</p>
        )}
      </div>
    </>
  );
}
