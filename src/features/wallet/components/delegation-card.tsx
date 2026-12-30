import { RefreshCw } from 'lucide-react';
import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CopyableId } from '@/components/ui/copyable-id';
import { ExternalLink } from '@/components/ui/external-link';
import type { GovernanceStatus } from '@/features/governance/types';
import { ShownIn } from '@/features/view-mode/components/shown-in';
import { formatAda } from '@/lib/cardano/format';

import { describeDelegation } from '../lib/describe-delegation';
import type { GovernanceLookup, WalletAccount } from '../types';

const GOVTOOL_URL = { mainnet: 'https://gov.tools', preprod: 'https://preprod.gov.tools' };

function describeDrepStatus(status: GovernanceStatus, sharesDrepKey: boolean) {
  if (!sharesDrepKey) return 'Unknown, this wallet shares no DRep key';
  if (!status.isDrepRegistered) return 'No, not registered';
  const power = formatAda(BigInt(status.drepVotingPower));
  return `Yes, ${status.isDrepActive ? 'active' : 'inactive'}, with ${power} ADA`;
}

interface DelegationCardProps {
  account: WalletAccount;
  governance: GovernanceLookup;
  onRetry: () => void;
}

/** Who votes with this account's ADA. */
export function DelegationCard({ account, governance, onRetry }: DelegationCardProps) {
  let content: ReactNode;
  if (governance.state === 'loading') {
    content = (
      <p role="status" className="animate-pulse text-muted">
        Looking up your delegation on Cardano…
      </p>
    );
  } else if (governance.state === 'unavailable') {
    content = (
      <>
        <p className="mb-4 text-muted">
          Your wallet is connected, but the chain lookup did not answer. Your delegation may still be in
          place.
        </p>
        <Button variant="secondary" onClick={onRetry} icon={<RefreshCw size={17} />}>
          Try again
        </Button>
      </>
    );
  } else {
    const { status } = governance;
    const delegation = describeDelegation(status.delegatedDrep);
    content = (
      <>
        <div className="rounded-xl bg-surface-muted p-4">
          <p className="text-lg font-bold">{delegation.title}</p>
          <p className="mt-1 text-muted">{delegation.text}</p>
        </div>
        <ShownIn mode="professional">
          {status.delegatedDrep?.startsWith('drep1') && (
            <CopyableId label="Your DRep" value={status.delegatedDrep} />
          )}
          <dl className="my-4 grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-sm text-muted">Stake key</dt>
              <dd className="font-semibold">
                {status.isStakeRegistered ? 'Registered' : 'Not registered yet'}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-muted">Are you a DRep?</dt>
              <dd className="font-semibold">{describeDrepStatus(status, account.drepId !== null)}</dd>
            </div>
          </dl>
        </ShownIn>
        <ExternalLink href={GOVTOOL_URL[account.network]}>Change your delegation in GovTool</ExternalLink>
      </>
    );
  }

  return (
    <Card>
      <h2 className="mb-4 text-xl font-bold">Your voice in governance</h2>
      {content}
    </Card>
  );
}
