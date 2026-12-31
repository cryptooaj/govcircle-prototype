'use client';

import { BadgeCheck, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';

import { Button, IconButton } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CopyableId } from '@/components/ui/copyable-id';
import { Notice } from '@/components/ui/notice';
import { ShownIn } from '@/features/view-mode/components/shown-in';
import { useWallet } from '@/features/wallet/components/wallet-provider';
import { shorten } from '@/lib/cardano/format';

import { useProfile } from './profile-provider';

/** The Cardano accounts that together make up one person. */
export function AccountsCard() {
  const { account, isDemo, governance, openWalletDialog } = useWallet();
  const { accounts, isCurrentAccountLinked, linkCurrentAccount, unlinkAccount } = useProfile();
  const [isSigning, setIsSigning] = useState(false);
  const [error, setError] = useState('');

  const showError = (reason: unknown) =>
    setError(reason instanceof Error ? reason.message : 'The wallet did not answer.');

  const handleLink = async () => {
    setError('');
    setIsSigning(true);
    await linkCurrentAccount().catch(showError);
    setIsSigning(false);
  };

  const handleUnlink = (stakeAddress: string) => {
    setError('');
    unlinkAccount(stakeAddress).catch(showError);
  };

  return (
    <Card>
      <h2 className="text-xl font-bold">Your accounts</h2>
      <p className="mt-1 mb-4 text-muted">
        Do you use more than one wallet? Add them all, and act in GovCircle as one person.
      </p>
      {error && (
        <div className="mb-4">
          <Notice tone="error">{error}</Notice>
        </div>
      )}

      <ul className="space-y-3 empty:hidden">
        {accounts.map(({ stakeAddress, walletName }, index) => {
          // The first account identifies the person, so it goes last.
          const canRemove = index > 0 || accounts.length === 1;
          return (
            <li key={stakeAddress} className="rounded-xl border border-border p-4">
              <div className="flex items-center gap-3">
                <BadgeCheck size={20} className="shrink-0 text-success" aria-label="Proven" />
                <p className="min-w-0 flex-1">
                  <span className="font-semibold">{walletName}</span>
                  {index === 0 && <span className="text-sm text-muted"> · main account</span>}
                  <ShownIn mode="general">
                    <span className="block truncate text-sm text-muted">{shorten(stakeAddress, 9, 5)}</span>
                  </ShownIn>
                </p>
                {canRemove && (
                  <IconButton
                    label={`Remove ${walletName} ${shorten(stakeAddress, 9, 5)}`}
                    icon={<Trash2 size={18} />}
                    onClick={() => handleUnlink(stakeAddress)}
                  />
                )}
              </div>
              <ShownIn mode="professional">
                <CopyableId label="Stake address" value={stakeAddress} />
              </ShownIn>
            </li>
          );
        })}
      </ul>

      {account && !isCurrentAccountLinked && (
        <div className="mt-3 rounded-xl bg-surface-muted p-4 first:mt-0">
          <p className="font-semibold">{account.walletName} is connected but not part of your profile</p>
          <p className="mt-1 mb-4 text-[15px] text-muted">
            {isDemo
              ? 'The demo account has no key, so it cannot be added.'
              : 'Your wallet will ask you to sign a short message. It is not a transaction and costs nothing.'}
          </p>
          <Button onClick={handleLink} disabled={isDemo || isSigning || governance.state === 'loading'}>
            {isSigning ? 'Waiting for your signature…' : 'Prove it is yours and add it'}
          </Button>
        </div>
      )}

      {isCurrentAccountLinked && (
        <>
          <Button variant="secondary" className="mt-4" icon={<Plus size={17} />} onClick={openWalletDialog}>
            Add another wallet
          </Button>
          <p className="mt-2 text-sm text-muted">
            To add another account of the same wallet, switch to it in the wallet and connect again.
          </p>
        </>
      )}
    </Card>
  );
}
