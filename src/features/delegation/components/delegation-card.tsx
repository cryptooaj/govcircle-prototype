'use client';

import { RefreshCw } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { Button, ButtonLink } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CopyableId } from '@/components/ui/copyable-id';
import { CARDANO_ROUTES } from '@/config/routes';
import { isStandingChoice } from '@/features/governance/lib/standing-choices';
import type { GovernanceStatus } from '@/features/governance/types';
import { ShownIn } from '@/features/view-mode/components/shown-in';
import { useWallet } from '@/features/wallet/components/wallet-provider';
import type { WalletAccount } from '@/features/wallet/types';
import { formatAda } from '@/lib/cardano/format';

import { choiceName, describeDelegation } from '../lib/describe-delegation';

function describeDrepStatus(status: GovernanceStatus, sharesDrepKey: boolean) {
  if (!sharesDrepKey) return 'Unknown, this wallet shares no DRep key';
  if (!status.isDrepRegistered) return 'No, not registered';
  const power = formatAda(BigInt(status.drepVotingPower));
  return `Yes, ${status.isDrepActive ? 'active' : 'inactive'}, with ${power} ADA`;
}

/** Who votes with the connected account's ADA. */
export function DelegationCard({ onRetry }: { onRetry: () => void }) {
  const { account, governance } = useWallet();
  if (!account) return null;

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
    content = <DelegationStatus account={account} status={governance.status} />;
  }

  return (
    <Card>
      <h2 className="mb-4 text-xl font-bold">Your voice in governance</h2>
      {content}
    </Card>
  );
}

function DelegationStatus({ account, status }: { account: WalletAccount; status: GovernanceStatus }) {
  const { awaitedChoice, isDemo } = useWallet();
  const { delegatedDrep, delegatedDrepName } = status;
  const choice = delegatedDrep ? { id: delegatedDrep, name: delegatedDrepName } : null;
  const { title, text } = describeDelegation(choice);
  const hasRepresentative = delegatedDrep !== null && !isStandingChoice(delegatedDrep);
  return (
    <>
      <div className="rounded-xl bg-surface-muted p-4">
        <p className="text-lg font-bold break-words">{title}</p>
        <p className="mt-1 text-muted">{text}</p>
        {/* The lists of actors show mainnet only. */}
        {hasRepresentative && account.network === 'mainnet' && (
          <Link
            href={CARDANO_ROUTES.actor('dreps', delegatedDrep)}
            className="inline-flex min-h-11 items-center font-semibold text-primary hover:underline"
          >
            See how they vote
          </Link>
        )}
      </div>
      {awaitedChoice && (
        <p role="status" className="mt-3 rounded-xl border border-border p-4 text-[15px]">
          <strong>{choiceName(awaitedChoice)}</strong> is on its way to Cardano. It shows here after a minute
          or two.
        </p>
      )}
      <ShownIn mode="professional">
        {hasRepresentative && <CopyableId label="Your DRep" value={delegatedDrep} />}
        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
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
      {!isDemo && (
        <ButtonLink
          href={CARDANO_ROUTES.delegation(account.network)}
          variant={choice ? 'secondary' : 'primary'}
          className="mt-4"
        >
          {choice ? 'Change who votes for you' : 'Choose who votes for you'}
        </ButtonLink>
      )}
    </>
  );
}
