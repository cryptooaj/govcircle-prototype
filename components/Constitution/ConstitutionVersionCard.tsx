import React from 'react';
import { ArrowRight } from 'lucide-react';
import { shortTitle } from '../../lib/versions';
import { Constitution } from '../../types';
import { VotingBar } from '../Voting/VotingBar';

interface ConstitutionVersionCardProps {
  version: Constitution;
  onClick: (version: Constitution) => void;
  isLatest?: boolean;
}

export const ConstitutionVersionCard: React.FC<ConstitutionVersionCardProps> = ({ version, onClick, isLatest }) => {
  const { meta } = version;
  const facts = [
    ['Enacted', `Epoch ${meta.enactedEpoch}`],
    ['In force', meta.liveness],
    ['Deposit', `${meta.deposit.toLocaleString('en-US')} ADA`],
  ];

  return (
    <article className="group relative grid gap-6 rounded-xl border border-border bg-surface-primary p-5 transition-colors hover:border-primary sm:p-6 lg:grid-cols-[1fr_20rem] lg:gap-10">
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-2xl font-bold">
            <button
              type="button"
              onClick={() => onClick(version)}
              className="text-left after:absolute after:inset-0 after:rounded-xl"
            >
              {shortTitle(meta.title)}
            </button>
          </h2>
          {isLatest && (
            <span className="rounded-full bg-primary px-3 py-0.5 text-sm font-semibold text-onPrimary">Latest</span>
          )}
        </div>
        <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-3">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-textSecondary">{label}</dt>
              <dd className="font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-5 flex items-center gap-1.5 font-semibold text-primary" aria-hidden="true">
          Read this version
          <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
        </p>
      </div>
      <div className="space-y-4 self-center">
        <VotingBar label="Constitutional Committee" stats={meta.votingResults.CC} />
        <VotingBar label="DReps" stats={meta.votingResults.DRep} />
      </div>
    </article>
  );
};
