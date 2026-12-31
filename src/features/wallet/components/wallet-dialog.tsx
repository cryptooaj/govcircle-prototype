'use client';

import { ChevronRight, LoaderCircle, ShieldCheck } from 'lucide-react';
import { type ReactNode, useState } from 'react';

import { Dialog, DialogBody } from '@/components/ui/dialog';
import { ExternalLink } from '@/components/ui/external-link';
import { Notice } from '@/components/ui/notice';

import { WalletIcon } from './wallet-icon';
import { useWallet } from './wallet-provider';

/** Wallets the CIP-95 specification lists as implementers, so governance features work. */
const SUGGESTED_WALLETS = [
  { name: 'Lace', url: 'https://www.lace.io' },
  { name: 'Eternl', url: 'https://eternl.io' },
  { name: 'Yoroi', url: 'https://yoroi-wallet.com' },
  { name: 'Vespr', url: 'https://vespr.xyz' },
];

interface WalletDialogProps {
  otherSignIn?: ReactNode;
  onClose: () => void;
}

export function WalletDialog({ otherSignIn, onClose }: WalletDialogProps) {
  const { installedWallets, isSearchingWallets, connect, connectDemo } = useWallet();
  const [connectingId, setConnectingId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const handleConnect = async (walletId: string) => {
    setError('');
    setConnectingId(walletId);
    try {
      await connect(walletId);
      onClose();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The wallet did not answer.');
      setConnectingId(null);
    }
  };

  const connectingName = installedWallets.find((wallet) => wallet.id === connectingId)?.name;

  return (
    <Dialog
      layout="small"
      title={otherSignIn ? 'Sign in' : 'Connect your wallet'}
      description="Your wallet is your identity here. You need it to post and comment."
      onClose={onClose}
    >
      <DialogBody className="space-y-4">
        {error && <Notice tone="error">{error}</Notice>}

        {installedWallets.length > 0 ? (
          <ul className="space-y-2">
            {installedWallets.map((wallet) => (
              <li key={wallet.id}>
                <button
                  type="button"
                  disabled={connectingId !== null}
                  onClick={() => handleConnect(wallet.id)}
                  className="flex min-h-14 w-full items-center gap-3 rounded-xl border border-border px-3 py-2 text-left transition-colors hover:border-primary hover:bg-surface-muted disabled:cursor-wait disabled:opacity-60"
                >
                  <WalletIcon icon={wallet.icon} />
                  <span className="flex-1 font-semibold">{wallet.name}</span>
                  {wallet.id === connectingId ? (
                    <LoaderCircle size={20} className="animate-spin text-primary" aria-hidden="true" />
                  ) : (
                    <ChevronRight size={20} className="text-muted" aria-hidden="true" />
                  )}
                </button>
              </li>
            ))}
          </ul>
        ) : isSearchingWallets ? (
          <p className="flex items-center gap-3 rounded-xl border border-border p-4 text-muted">
            <LoaderCircle size={20} className="animate-spin" aria-hidden="true" />
            Looking for wallets in this browser…
          </p>
        ) : (
          <WalletSuggestions />
        )}

        <p role="status" className={connectingName ? 'text-[15px] text-muted' : 'sr-only'}>
          {connectingName && `Approve the request in ${connectingName} to continue.`}
        </p>

        <p className="flex gap-3 rounded-xl bg-surface-muted p-3 text-sm text-muted">
          <ShieldCheck size={18} className="mt-0.5 shrink-0 text-success" aria-hidden="true" />
          Connecting only shares your address, balance and DRep key. GovCircle cannot move funds and will
          never ask for your recovery phrase.
        </p>

        {otherSignIn && (
          <div className="border-t border-border pt-4">
            <p className="mb-3 text-[15px] text-muted">
              No wallet at hand? Google recognises you too. You can connect a wallet later to post and vote.
              {installedWallets.length > 0 && (
                <span className="hidden pointer-coarse:inline">
                  {' '}
                  Google does not open inside a wallet app.
                </span>
              )}
            </p>
            {otherSignIn}
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            connectDemo();
            onClose();
          }}
          className="min-h-11 w-full rounded-lg text-[15px] font-semibold text-primary hover:underline"
        >
          Look around with a demo account
        </button>
      </DialogBody>
    </Dialog>
  );
}

function WalletSuggestions() {
  return (
    <div>
      <p className="mb-2 font-semibold">No Cardano wallet found in this browser</p>
      <p className="mb-3 text-[15px] text-muted">
        Install one, then reload this page. On a phone, open GovCircle in the browser inside your wallet app.
      </p>
      <ul className="grid grid-cols-2 gap-2">
        {SUGGESTED_WALLETS.map((wallet) => (
          <li key={wallet.name}>
            <ExternalLink
              href={wallet.url}
              className="w-full justify-between rounded-lg border border-border px-3 transition-colors hover:border-primary hover:text-primary"
            >
              {wallet.name}
            </ExternalLink>
          </li>
        ))}
      </ul>
    </div>
  );
}
