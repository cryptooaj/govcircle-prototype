'use client';

import { Wallet } from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/components/ui/button';

import { WalletIcon } from './wallet-icon';
import { useWallet } from './wallet-provider';

/** In the header: connects a wallet, or shows who is connected. */
export function WalletButton() {
  const { account, profile, openWalletDialog } = useWallet();

  if (!account || !profile) {
    return (
      <Button onClick={openWalletDialog} icon={<Wallet size={18} />}>
        Connect<span className="-ml-1 hidden sm:inline">wallet</span>
      </Button>
    );
  }
  return (
    <Link
      href="/wallet"
      aria-label={`Open wallet page for ${profile.username}`}
      className="flex min-h-11 items-center gap-2 rounded-lg border border-border px-1 transition-colors hover:border-primary sm:pr-3"
    >
      <WalletIcon icon={account.walletIcon} />
      <span className="hidden max-w-36 leading-tight sm:block">
        <span className="block truncate text-sm font-semibold">{profile.username}</span>
        <span className="block truncate text-[13px] text-muted">{profile.handle}</span>
      </span>
    </Link>
  );
}
