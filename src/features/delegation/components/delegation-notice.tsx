'use client';

import { ButtonLink } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CARDANO_ROUTES } from '@/config/routes';
import { useWallet } from '@/features/wallet/components/wallet-provider';
import type { CardanoNetwork } from '@/lib/cardano/addresses';

import { choiceName, describeDelegation } from '../lib/describe-delegation';

/** Tells visitors where they stand before they choose. Shows nothing until a wallet is connected. */
export function DelegationNotice({ network }: { network: CardanoNetwork }) {
  const { account, isDemo, governance, awaitedChoice } = useWallet();
  if (!account) return null;
  if (isDemo) {
    return (
      <Card className="!py-4">
        <p className="text-muted">The demo account has no key, so it cannot choose anyone.</p>
      </Card>
    );
  }
  if (account.network !== network) {
    return (
      <Card className="flex flex-col gap-3 !py-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-muted">
          {network === 'preprod'
            ? 'Your wallet is on mainnet. Switch it to preprod to practise here.'
            : 'Your wallet is on a test network, so it cannot choose for real votes.'}
        </p>
        <ButtonLink href={CARDANO_ROUTES.delegation(account.network)} variant="secondary">
          {network === 'preprod' ? 'See real votes' : 'Practise'}
        </ButtonLink>
      </Card>
    );
  }
  if (governance.state !== 'ready') return null;
  const { delegatedDrep, delegatedDrepName } = governance.status;
  const { title, text } = describeDelegation(
    delegatedDrep ? { id: delegatedDrep, name: delegatedDrepName } : null,
  );
  return (
    <Card className="!py-4">
      <p className="font-bold break-words">{title}</p>
      <p className="mt-0.5 text-muted" role="status">
        {awaitedChoice ? `${choiceName(awaitedChoice)} is on its way to Cardano.` : text}
      </p>
    </Card>
  );
}
