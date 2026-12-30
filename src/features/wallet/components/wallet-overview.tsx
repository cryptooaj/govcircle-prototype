'use client';

import { LogOut, RefreshCw } from 'lucide-react';
import { type ReactNode, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Notice } from '@/components/ui/notice';
import { PageHeader } from '@/components/ui/page-header';

import { BalanceCard } from './balance-card';
import { ConnectPrompt } from './connect-prompt';
import { CopyableId } from './copyable-id';
import { DelegationCard } from './delegation-card';
import { ProfileCard } from './profile-card';
import { useWallet } from './wallet-provider';

/** Everything about the connected account. `children` follow the account cards once a wallet is connected. */
export function WalletOverview({ children }: { children: ReactNode }) {
  const { account, profile, isDemo, governance, refresh, disconnect, setDisplayName } = useWallet();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState('');

  if (!account || !profile) {
    return (
      <ConnectPrompt
        title="No wallet connected"
        text="Connect a Cardano wallet to see your balance, who votes for you, and the opinions you have written."
      />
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
      <PageHeader title="Your wallet" description="What GovCircle can see about your account.">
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

      <div className="mb-4 space-y-3 empty:hidden">
        {error && <Notice tone="error">{error}</Notice>}
        {isDemo && (
          <Notice tone="warning">This is a demo account with made-up figures. No wallet is connected.</Notice>
        )}
        {account.network !== 'mainnet' && (
          <Notice tone="warning">
            Your wallet is on a test network, so these figures have no value. Delegation is looked up on
            preprod.
          </Notice>
        )}
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[1fr_1.35fr]">
        <div className="space-y-4">
          <BalanceCard account={account} />
          {!isDemo && (
            <Card className="!py-3">
              <CopyableId label="Address" value={account.address} />
              <CopyableId label="Stake address" value={account.stakeAddress} />
              {account.drepId && <CopyableId label="DRep ID" value={account.drepId} />}
            </Card>
          )}
        </div>
        <div className="space-y-4">
          <DelegationCard account={account} governance={governance} onRetry={handleRefresh} />
          <ProfileCard profile={profile} onRename={setDisplayName} />
          {children}
        </div>
      </div>
      <p className="mt-6 text-sm text-muted">
        Balance and addresses come from your wallet. Delegation is looked up through Koios, a public Cardano
        service, which receives your stake address and DRep id.
      </p>
    </>
  );
}
