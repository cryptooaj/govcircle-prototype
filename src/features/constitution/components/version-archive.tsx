'use client';

import { useState } from 'react';

import { PageHeader } from '@/components/ui/page-header';
import { SearchField } from '@/components/ui/search-field';

import type { ConstitutionVersionSummary } from '../types';

import { VersionCard } from './version-card';

const searchableText = (version: ConstitutionVersionSummary) =>
  [
    version.label,
    `v${version.version}`,
    `epoch ${version.enactedEpoch}`,
    version.inForce,
    version.submissionTxHash,
  ]
    .join('\n')
    .toLowerCase();

/** The list of versions with a search field. Expects the newest version first. */
export function VersionArchive({ versions }: { versions: ConstitutionVersionSummary[] }) {
  const [search, setSearch] = useState('');
  const results = versions.filter((version) => searchableText(version).includes(search.trim().toLowerCase()));

  return (
    <>
      <PageHeader title="Constitution versions" description="Every version in this archive, newest first.">
        <SearchField label="Search by version or epoch" value={search} onChange={setSearch} />
      </PageHeader>
      <div className="space-y-4">
        {results.map((version) => (
          <VersionCard key={version.version} version={version} isLatest={version === versions[0]} />
        ))}
        {results.length === 0 && (
          <p className="py-16 text-center text-muted">No version matches “{search}”. Try an epoch number.</p>
        )}
      </div>
    </>
  );
}
