import React, { useEffect, useState } from 'react';
import { ArrowUpRight, ChevronRight, Loader2, ShieldCheck, TriangleAlert, Wallet, X } from 'lucide-react';
import { useUser } from '../../contexts/UserContext';
import { Button } from '../Button/Button';
import { useDialog } from './useDialog';

/** Wallets the CIP-95 specification lists as implementers, so governance features work. */
const SUGGESTED_WALLETS = [
  { name: 'Lace', url: 'https://www.lace.io' },
  { name: 'Eternl', url: 'https://eternl.io' },
  { name: 'Yoroi', url: 'https://yoroi-wallet.com' },
  { name: 'Vespr', url: 'https://vespr.xyz' },
];

export const WalletIcon: React.FC<{ icon?: string; size?: number }> = ({ icon, size = 36 }) => (
  <span
    className="flex shrink-0 items-center justify-center overflow-hidden rounded-lg bg-surface-secondary text-primary"
    style={{ width: size, height: size }}
  >
    {icon ? <img src={icon} alt="" className="size-[72%] object-contain" /> : <Wallet size={size / 2} />}
  </span>
);

export const WalletModal: React.FC = () => {
  const { wallets, isSearchingWallets, isWalletModalOpen, setWalletModalOpen, connect, connectDemo } = useUser();
  const [connectingId, setConnectingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const close = () => setWalletModalOpen(false);
  const dialog = useDialog(isWalletModalOpen, close);

  useEffect(() => {
    if (!isWalletModalOpen) return;
    setError('');
    setConnectingId(null);
  }, [isWalletModalOpen]);

  if (!isWalletModalOpen) return null;

  const handleConnect = async (walletId: string) => {
    setError('');
    setConnectingId(walletId);
    try {
      await connect(walletId);
      close();
    } catch (reason) {
      setError((reason as Error).message);
    } finally {
      setConnectingId(null);
    }
  };

  const connectingName = wallets.find((wallet) => wallet.id === connectingId)?.name;

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-4">
      <div className="absolute inset-0 bg-black/60" onClick={close} />
      <div
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="wallet-title"
        tabIndex={-1}
        className="relative max-h-[92dvh] w-full overflow-y-auto rounded-t-2xl border border-border bg-surface-primary p-5 shadow-2xl outline-none animate-in fade-in slide-in-from-bottom-4 duration-200 sm:max-w-md sm:rounded-2xl sm:p-6"
      >
        <div className="mb-1 flex items-center justify-between gap-4">
          <h2 id="wallet-title" className="text-2xl font-bold">
            Connect your wallet
          </h2>
          <Button variant="ghost" iconOnly aria-label="Close" onClick={close} className="-mr-2">
            <X size={20} />
          </Button>
        </div>
        <p className="mb-5 text-textSecondary">Your wallet is your identity here. You need it to post and comment.</p>

        {error && (
          <p role="alert" className="mb-4 flex gap-3 rounded-lg bg-error/10 p-3 text-[15px] text-error">
            <TriangleAlert size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
            {error}
          </p>
        )}

        {wallets.length > 0 ? (
          <ul className="space-y-2">
            {wallets.map((wallet) => {
              const isConnecting = wallet.id === connectingId;
              return (
                <li key={wallet.id}>
                  <button
                    type="button"
                    disabled={connectingId !== null}
                    onClick={() => handleConnect(wallet.id)}
                    className="flex min-h-14 w-full items-center gap-3 rounded-xl border border-border px-3 py-2 text-left transition-colors hover:border-primary hover:bg-surface-secondary disabled:cursor-wait disabled:opacity-60"
                  >
                    <WalletIcon icon={wallet.icon} />
                    <span className="flex-1 font-semibold capitalize">{wallet.name}</span>
                    {isConnecting ? (
                      <Loader2 size={20} className="animate-spin text-primary" aria-hidden="true" />
                    ) : (
                      <ChevronRight size={20} className="text-textSecondary" aria-hidden="true" />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        ) : isSearchingWallets ? (
          <p className="flex items-center gap-3 rounded-xl border border-border p-4 text-textSecondary">
            <Loader2 size={20} className="animate-spin" aria-hidden="true" />
            Looking for wallets in this browser…
          </p>
        ) : (
          <div>
            <p className="mb-3 font-semibold">No Cardano wallet found in this browser</p>
            <p className="mb-3 text-[15px] text-textSecondary">
              Install one, then reload this page. On a phone, open GovCircle in the browser inside your wallet app.
            </p>
            <ul className="grid grid-cols-2 gap-2">
              {SUGGESTED_WALLETS.map((wallet) => (
                <li key={wallet.name}>
                  <a
                    href={wallet.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex min-h-11 items-center justify-between rounded-lg border border-border px-3 font-semibold transition-colors hover:border-primary hover:text-primary"
                  >
                    {wallet.name}
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        <p role="status" className={connectingName ? 'mt-3 text-[15px] text-textSecondary' : 'sr-only'}>
          {connectingName && `Approve the request in ${connectingName} to continue.`}
        </p>

        <p className="mt-5 flex gap-3 rounded-xl bg-surface-secondary p-3 text-sm text-textSecondary">
          <ShieldCheck size={18} className="mt-0.5 shrink-0 text-success" aria-hidden="true" />
          GovCircle reads your address, balance and DRep key. It cannot move funds and will never ask for your recovery
          phrase.
        </p>

        <button
          type="button"
          onClick={() => {
            connectDemo();
            close();
          }}
          className="mt-3 min-h-11 w-full rounded-lg text-[15px] font-semibold text-primary hover:underline"
        >
          Look around with a demo account
        </button>
      </div>
    </div>
  );
};
