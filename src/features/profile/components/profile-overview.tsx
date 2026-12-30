'use client';

import { LogOut, RefreshCw } from 'lucide-react';
import { type ReactNode, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CopyableId } from '@/components/ui/copyable-id';
import { Notice } from '@/components/ui/notice';
import { PageHeader } from '@/components/ui/page-header';
import { ShownIn } from '@/features/view-mode/components/shown-in';
import { BalanceCard } from '@/features/wallet/components/balance-card';
import { ConnectPrompt } from '@/features/wallet/components/connect-prompt';
import { DelegationCard } from '@/features/wallet/components/delegation-card';
import { useWallet } from '@/features/wallet/components/wallet-provider';

import { AccountsCard } from './accounts-card';
import { GoogleSignInCard } from './google-sign-in-card';
import { IdentityCard } from './identity-card';
import { useProfile } from './profile-provider';
import { RolesCard } from './roles-card';

/** The visitor's person, accounts and roles. `children` follow once a wallet is connected. */
export function ProfileOverview({ children }: { children: ReactNode }) {
  const { account, isDemo, governance, refresh, disconnect } = useWallet();
  const { viewer } = useProfile();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState('');

  if (!account || !viewer) {
    return (
      <>
        <ConnectPrompt
          title="Your profile"
          text="Connect a Cardano wallet to choose a name, bring your accounts together and see who votes for you."
        />
        <div className="mx-auto max-w-lg">
          <GoogleSignInCard />
        </div>
      </>
    );
  }

  const handleRefresh = async () => {
    setError('');
    setIsRefreshing(true);
    try {
      await refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The wallet did not answer.');
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <>
      <PageHeader title="Your profile" description="Who you are in GovCircle, and the accounts behind it.">
        {!isDemo && (
          <Button
            variant="secondary"
            disabled={isRefreshing}
            onClick={handleRefresh}
            icon={<RefreshCw size={17} className={isRefreshing ? 'animate-spin' : ''} />}
          >
            Refresh
          </Button>
        )}
        <Button variant="secondary" onClick={disconnect} icon={<LogOut size={17} />}>
          Disconnect
        </Button>
      </PageHeader>

      <div className="mb-4 space-y-3">
        {error && <Notice tone="error">{error}</Notice>}
        {isDemo ? (
          <Notice tone="warning">This is a demo account with made-up figures. No wallet is connected.</Notice>
        ) : (
          <Notice tone="neutral">
            Your picture, added accounts and proven roles last until you reload this tab. GovCircle cannot
            save them yet.
          </Notice>
        )}
        {account.network !== 'mainnet' && (
          <Notice tone="warning">
            Your wallet is on a test network, so these figures have no value. Delegation is looked up on
            preprod.
          </Notice>
        )}
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[1.35fr_1fr]">
        <div className="space-y-4">
          <IdentityCard viewer={viewer} />
          <AccountsCard />
          <RolesCard viewer={viewer} />
          {children}
        </div>
        <div className="space-y-4">
          <BalanceCard account={account} />
          {!isDemo && (
            <ShownIn mode="professional">
              <Card className="!py-3">
                <CopyableId label="Address" value={account.address} />
                <CopyableId label="Stake address" value={account.stakeAddress} />
                {account.drepId && <CopyableId label="DRep ID" value={account.drepId} />}
              </Card>
            </ShownIn>
          )}
          <DelegationCard account={account} governance={governance} onRetry={handleRefresh} />
          <GoogleSignInCard />
        </div>
      </div>
      <p className="mt-6 text-sm text-muted">
        Balance and addresses come from your wallet. Delegation and roles are looked up through Koios, a
        public Cardano service, which receives your stake address and the ids of your roles.
      </p>
    </>
  );
}
