import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { AmendmentSection } from '../components/Amendment/AmendmentSection';
import { PageHeader } from '../components/Page/PageHeader';
import { changelogData } from '../data/changelog';
import { versionHistoryData } from '../data/versionHistory';

export const ChangelogPage: React.FC = () => {
  // Entry i compares version i with version i + 1. Start with the newest comparison.
  const [index, setIndex] = useState(changelogData.length - 1);
  const log = changelogData[index];

  if (!log) {
    return <p className="py-16 text-center text-textSecondary">These versions do not differ.</p>;
  }

  return (
    <>
      <PageHeader title="Changes" description="What was added, edited or removed between two versions of the constitution." />
      <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Versions to compare">
        {changelogData.map((entry, i) => (
          <button
            key={i}
            type="button"
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
            className={`flex min-h-12 items-center gap-2.5 rounded-lg border px-5 text-lg font-bold transition-colors ${
              i === index
                ? 'border-primary bg-primary text-onPrimary'
                : 'border-border bg-surface-primary text-textSecondary hover:border-primary hover:text-primary'
            }`}
          >
            v{versionHistoryData[i].meta.version}
            <ArrowRight size={18} aria-label="to" />v{versionHistoryData[i + 1].meta.version}
          </button>
        ))}
      </div>
      <AmendmentSection
        key={index}
        ruleAmendments={log.ruleAmendments}
        contentAmendments={log.contentAmendments}
        isChangelog
      />
    </>
  );
};
