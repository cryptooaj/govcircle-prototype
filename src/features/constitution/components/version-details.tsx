import { Card } from '@/components/ui/card';
import { ExternalLink } from '@/components/ui/external-link';
import { formatWholeAda, shorten } from '@/lib/cardano/format';

import type { ConstitutionVersionSummary } from '../types';

import { VoteResults } from './vote-results';

export function VersionDetails({ version }: { version: ConstitutionVersionSummary }) {
  const facts = [
    { label: 'In force', value: version.inForce },
    { label: 'Deposit', value: formatWholeAda(version.depositAda) },
    {
      label: 'Submission transaction',
      value: shorten(version.submissionTxHash, 12, 8),
      title: version.submissionTxHash,
    },
    {
      label: 'Guardrails script hash',
      value: shorten(version.guardrailsScriptHash, 12, 8),
      title: version.guardrailsScriptHash,
    },
  ];

  return (
    <Card>
      <h2 className="mb-4 text-lg font-bold">About this version</h2>
      <VoteResults votes={version.votes} />
      <dl className="mt-5 mb-3 space-y-3 border-t border-border pt-4">
        {facts.map((fact) => (
          <div key={fact.label}>
            <dt className="text-sm text-muted">{fact.label}</dt>
            <dd className="font-semibold break-words" title={fact.title}>
              {fact.value}
            </dd>
          </div>
        ))}
      </dl>
      <ExternalLink href={version.anchorUrl}>Original on IPFS</ExternalLink>
    </Card>
  );
}
