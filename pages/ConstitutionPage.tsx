import React, { useState } from 'react';
import { MetadataPanel } from '../components/Constitution/MetadataPanel';
import { OpinionPanel } from '../components/Constitution/OpinionPanel';
import { QuickAccess } from '../components/Constitution/QuickAccess';
import { RuleCard } from '../components/Constitution/RuleCard';
import { latestVersion } from '../lib/versions';
import { Constitution, ConstitutionContent } from '../types';

/** Ids from the root down to the target, or null when it is not in this tree. */
const findPath = (contents: ConstitutionContent[], targetId: string): string[] | null => {
  for (const content of contents) {
    const id = String(content.id);
    if (id === targetId) return [id];
    const path = findPath(content.children, targetId);
    if (path) return [id, ...path];
  }
  return null;
};

interface ConstitutionPageProps {
  data: Constitution;
  onOpinionClick: (id: string) => void;
}

export const ConstitutionPage: React.FC<ConstitutionPageProps> = ({ data, onOpinionClick }) => {
  const [activeId, setActiveId] = useState('');
  const [expandedIds, setExpandedIds] = useState<string[]>([]);

  const jumpTo = (id: string) => {
    setActiveId(id);
    setExpandedIds(findPath(data.constitutionContent, id) ?? []);
    // Wait for collapsed parents to open.
    setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 50);
  };

  const contents = <QuickAccess items={data.constitutionContent} onNavigate={jumpTo} activeId={activeId} />;
  const isLatest = data === latestVersion;

  return (
    <div className="grid items-start grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[16rem_minmax(0,1fr)] xl:grid-cols-[16rem_minmax(0,1fr)_18rem]">
      <aside className="sticky top-22 hidden max-h-[calc(100dvh-7rem)] overflow-y-auto lg:block">
        <h2 className="mb-2 px-2 text-lg font-bold">Contents</h2>
        {contents}
      </aside>

      <article className="min-w-0 rounded-xl border border-border bg-surface-primary p-5 sm:p-8 lg:p-10">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">Cardano Constitution</h1>
        <p className="mt-3 text-textSecondary">
          Version {data.meta.version}, enacted in epoch {data.meta.enactedEpoch}
          {!isLatest && '. A newer version exists.'}
        </p>

        <details className="mt-5 rounded-lg border border-border px-3 lg:hidden">
          <summary className="flex min-h-11 cursor-pointer items-center font-semibold">Contents</summary>
          <div className="pb-3">{contents}</div>
        </details>

        <section id="preamble" className="mt-8 mb-10">
          <h2 className="mb-3 text-xl font-bold sm:text-2xl">Preamble</h2>
          <p className="max-w-[68ch] font-serif text-[1.075rem] leading-[1.7] whitespace-pre-line">{data.preamble.content}</p>
        </section>

        <div className="space-y-10">
          {data.constitutionContent.map((content) => (
            <RuleCard
              key={content.id}
              content={content}
              allRules={data.rules}
              expandedIds={expandedIds}
              activeId={activeId}
            />
          ))}
        </div>
      </article>

      <aside className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 lg:col-start-2 xl:sticky xl:top-22 xl:col-start-3 xl:max-h-[calc(100dvh-7rem)] xl:grid-cols-1 xl:overflow-y-auto">
        <MetadataPanel version={data} />
        {isLatest && <OpinionPanel onOpinionClick={onOpinionClick} />}
      </aside>
    </div>
  );
};
