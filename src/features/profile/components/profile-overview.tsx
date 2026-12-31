'use client';

import { LogOut, RefreshCw } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { type ReactNode, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CopyableId } from '@/components/ui/copyable-id';
import { Notice } from '@/components/ui/notice';
import { PageHeader } from '@/components/ui/page-header';
import { DelegationCard } from '@/features/delegation/components/delegation-card';
import type { SignInProblem } from '@/features/sign-in/types';
import { ShownIn } from '@/features/view-mode/components/shown-in';
import { BalanceCard } from '@/features/wallet/components/balance-card';
import { ConnectPrompt } from '@/features/wallet/components/connect-prompt';
import { useWallet } from '@/features/wallet/components/wallet-provider';

import { AccountsCard } from './accounts-card';
import { GoogleSignInCard } from './google-sign-in-card';
import { IdentityCard } from './identity-card';
import { useProfile } from './profile-provider';
import { RolesCard } from './roles-card';

const SIGN_IN_PROBLEMS: Record<SignInProblem, string> = {
  cancelled: 'You did not sign in with Google. Nothing has changed.',
  failed: 'The sign-in with Google did not work. Start it again from this page.',
};

interface ProfileOverviewProps {
  signInProblem: SignInProblem | null;
  children: ReactNode;
}

/** The visitor's person, accounts and roles. `children` follow once a wallet is connected. */
export function ProfileOverview({ signInProblem, children }: ProfileOverviewProps) {
  const { account, isDemo, refresh } = useWallet();
  const { viewer, google, isRemembered, signOut } = useProfile();
  const router = useRouter();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(signInProblem ? SIGN_IN_PROBLEMS[signInProblem] : '');

  const handleSignOut = async () => {
    setError('');
    try {
      await signOut();
      // The ways to sign in come from the server, which has just forgotten this visitor.
      router.refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Signing out did not work. Try again.');
    }
  };

  const signOutButton = (
    <Button variant="secondary" onClick={handleSignOut} icon={<LogOut size={17} />}>
      Sign out
    </Button>
  );

  if (!account || !viewer) {
    return (
      <>
        {error && (
          <div className="mx-auto max-w-lg">
            <Notice tone="error">{error}</Notice>
          </div>
        )}
        <ConnectPrompt
          title={google ? 'Now connect your wallet' : 'Your profile'}
          text="Connect a Cardano wallet to choose a name, bring your accounts together and see who votes for you."
        />
        <div className="mx-auto max-w-lg space-y-4 text-center">
          <div className="text-left">
            <GoogleSignInCard />
          </div>
          {google && signOutButton}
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
        {signOutButton}
      </PageHeader>

      <div className="mb-4 space-y-3">
        {error && <Notice tone="error">{error}</Notice>}
        {isDemo ? (
          <Notice tone="warning">This is a demo account with made-up figures. No wallet is connected.</Notice>
        ) : (
          <Notice tone="neutral">
            {isRemembered
              ? 'This browser remembers your accounts for a week. Your picture and proven roles last until you reload this tab.'
              : 'Your picture, added accounts and proven roles last until you reload this tab. GovCircle cannot save them yet.'}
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
          <DelegationCard onRetry={handleRefresh} />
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
