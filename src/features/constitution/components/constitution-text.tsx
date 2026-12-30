import { groupRulesByPart } from '../lib/constitution-tree';
import { PREAMBLE_ANCHOR } from '../lib/part-anchor';
import type { ConstitutionVersion } from '../types';

import { ConstitutionProse } from './constitution-prose';
import { ConstitutionSection } from './constitution-section';
import { TableOfContents } from './table-of-contents';

interface ConstitutionTextProps {
  version: ConstitutionVersion;
  isLatest: boolean;
}

export function ConstitutionText({ version, isLatest }: ConstitutionTextProps) {
  const rulesByPart = groupRulesByPart(version.rules);
  return (
    <article className="min-w-0 rounded-xl border border-border bg-surface p-5 sm:p-8 lg:p-10">
      <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">Cardano Constitution</h1>
      <p className="mt-3 text-muted">
        Version {version.version}, enacted in epoch {version.enactedEpoch}
        {!isLatest && '. A newer version exists.'}
      </p>

      <details className="mt-5 rounded-lg border border-border px-3 lg:hidden">
        <summary className="flex min-h-11 cursor-pointer items-center font-semibold">Contents</summary>
        <div className="pb-3">
          <TableOfContents parts={version.parts} />
        </div>
      </details>

      <section id={PREAMBLE_ANCHOR} className="mt-8 mb-10">
        <h2 className="mb-3 text-xl font-bold sm:text-2xl">Preamble</h2>
        <ConstitutionProse>{version.preamble}</ConstitutionProse>
      </section>

      <div className="space-y-10">
        {version.parts.map((part) => (
          <ConstitutionSection key={part.id} part={part} rulesByPart={rulesByPart} />
        ))}
      </div>
    </article>
  );
}
