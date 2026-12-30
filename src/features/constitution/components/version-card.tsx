import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

import { formatWholeAda } from '@/lib/cardano/format';

import type { ConstitutionVersionSummary } from '../types';

import { VoteResults } from './vote-results';

interface VersionCardProps {
  version: ConstitutionVersionSummary;
  isLatest: boolean;
}

export function VersionCard({ version, isLatest }: VersionCardProps) {
  const facts = [
    ['Enacted', `Epoch ${version.enactedEpoch}`],
    ['In force', version.inForce],
    ['Deposit', formatWholeAda(version.depositAda)],
  ];

  return (
    <article className="group relative grid gap-6 rounded-xl border border-border bg-surface p-5 transition-colors hover:border-primary sm:p-6 lg:grid-cols-[1fr_20rem] lg:gap-10">
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-2xl font-bold">
            {/* The stretched link makes the whole card one target. */}
            <Link
              href={`/constitution/${version.version}`}
              className="after:absolute after:inset-0 after:rounded-xl"
            >
              {version.label}
            </Link>
          </h2>
          {isLatest && (
            <span className="rounded-full bg-primary px-3 py-0.5 text-sm font-semibold text-on-primary">
              Latest
            </span>
          )}
        </div>
        <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-3">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-muted">{label}</dt>
              <dd className="font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-5 flex items-center gap-1.5 font-semibold text-primary" aria-hidden="true">
          Read this version
          <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
        </p>
      </div>
      <div className="self-center">
        <VoteResults votes={version.votes} />
      </div>
    </article>
  );
}
