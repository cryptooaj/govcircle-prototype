import { CopyableId } from '@/components/ui/copyable-id';
import { formatWholeAda } from '@/lib/cardano/format';

import type { ConstitutionVersionSummary } from '../types';

/** What the chain holds about a version. For the professional view. */
export function ChainRecord({ version }: { version: ConstitutionVersionSummary }) {
  return (
    <div>
      <dl className="flex flex-wrap gap-x-8 gap-y-3 pb-3">
        <div>
          <dt className="text-sm text-muted">In force</dt>
          <dd className="font-semibold">{version.inForce}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted">Deposit</dt>
          <dd className="font-semibold">{formatWholeAda(version.depositAda)}</dd>
        </div>
      </dl>
      <div className="border-t border-border">
        <CopyableId label="Submission transaction" value={version.submissionTxHash} />
        <CopyableId label="Guardrails script hash" value={version.guardrailsScriptHash} />
      </div>
    </div>
  );
}
