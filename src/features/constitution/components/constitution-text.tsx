import { groupRulesByPart } from '../lib/constitution-tree';
import { PREAMBLE_ANCHOR } from '../lib/part-anchor';
import type { ConstitutionVersion } from '../types';

import { ConstitutionProse } from './constitution-prose';
import { ConstitutionSection } from './constitution-section';
import { ContentsButton } from './contents-button';
import { EnactmentDate } from './enactment-date';

interface ConstitutionTextProps {
  title: string;
  version: ConstitutionVersion;
  isLatest: boolean;
}

export function ConstitutionText({ title, version, isLatest }: ConstitutionTextProps) {
  const rulesByPart = groupRulesByPart(version.rules);
  return (
    <article className="min-w-0 rounded-xl border border-border bg-surface p-5 sm:p-8 lg:p-10">
      <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">{title}</h1>
      <p className="mt-3 text-muted">
        Version {version.version}, in force since <EnactmentDate epoch={version.enactedEpoch} />
        {!isLatest && '. A newer version exists.'}
      </p>

      <section id={PREAMBLE_ANCHOR} className="mt-8 mb-10">
        <h2 className="mb-3 text-xl font-bold sm:text-2xl">Preamble</h2>
        <ConstitutionProse>{version.preamble}</ConstitutionProse>
      </section>

      <div className="space-y-10">
        {version.parts.map((part) => (
          <ConstitutionSection key={part.id} part={part} rulesByPart={rulesByPart} />
        ))}
      </div>

      <ContentsButton parts={version.parts} />
    </article>
  );
}
