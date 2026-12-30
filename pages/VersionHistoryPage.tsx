import React, { useState } from 'react';
import { ConstitutionVersionCard } from '../components/Constitution/ConstitutionVersionCard';
import { PageHeader } from '../components/Page/PageHeader';
import { SearchField } from '../components/Page/SearchField';
import { latestVersion, versionsByEpoch } from '../lib/versions';
import { Constitution } from '../types';

export const VersionHistoryPage: React.FC<{ onSelectVersion: (version: Constitution) => void }> = ({
  onSelectVersion,
}) => {
  const [search, setSearch] = useState('');
  const term = search.trim().toLowerCase();
  const results = versionsByEpoch.filter(({ meta }) =>
    [meta.title, `v${meta.version}`, `epoch ${meta.enactedEpoch}`, meta.liveness, meta.submissionTx].some((field) =>
      field.toLowerCase().includes(term),
    ),
  );

  return (
    <>
      <PageHeader title="Constitution versions" description="Every version in this archive, newest first.">
        <SearchField label="Search by version or epoch" value={search} onChange={setSearch} />
      </PageHeader>
      <div className="space-y-4">
        {results.map((version) => (
          <ConstitutionVersionCard
            key={version.id}
            version={version}
            onClick={onSelectVersion}
            isLatest={version === latestVersion}
          />
        ))}
        {results.length === 0 && (
          <p className="py-16 text-center text-textSecondary">No version matches “{search}”. Try an epoch number.</p>
        )}
      </div>
    </>
  );
};
