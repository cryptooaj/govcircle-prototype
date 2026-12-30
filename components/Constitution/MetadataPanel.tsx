import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { shorten } from '../../lib/cardano/codec';
import { Constitution } from '../../types';
import { Card } from '../Card/Card';
import { VotingBar } from '../Voting/VotingBar';

export const MetadataPanel: React.FC<{ version: Constitution }> = ({ version }) => {
  const { meta } = version;
  const facts = [
    { label: 'In force', value: meta.liveness },
    { label: 'Deposit', value: `${meta.deposit.toLocaleString('en-US')} ADA` },
    { label: 'Submission transaction', value: shorten(meta.submissionTx, 12, 8), title: meta.submissionTx },
    { label: 'Guardrails script hash', value: shorten(meta.scriptHash, 12, 8), title: meta.scriptHash },
  ];

  return (
    <Card>
      <h2 className="mb-4 text-lg font-bold">About this version</h2>
      <div className="mb-5 space-y-4">
        <VotingBar label="Committee" stats={meta.votingResults.CC} />
        <VotingBar label="DReps" stats={meta.votingResults.DRep} />
      </div>
      <dl className="space-y-3 border-t border-border pt-4">
        {facts.map((fact) => (
          <div key={fact.label}>
            <dt className="text-sm text-textSecondary">{fact.label}</dt>
            <dd className="font-semibold break-words" title={fact.title}>
              {fact.value}
            </dd>
          </div>
        ))}
      </dl>
      <a
        href={meta.anchorLink}
        target="_blank"
        rel="noreferrer"
        className="mt-3 inline-flex min-h-11 items-center gap-1.5 font-semibold text-primary hover:underline"
      >
        Original on IPFS
        <ArrowUpRight size={17} aria-hidden="true" />
      </a>
    </Card>
  );
};
