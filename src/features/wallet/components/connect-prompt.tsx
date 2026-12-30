'use client';

import { Wallet } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { CircleMark } from '@/components/ui/circle-mark';

import { useWallet } from './wallet-provider';

/** Takes the place of a page that needs a wallet. */
export function ConnectPrompt({ title, text }: { title: string; text: string }) {
  const { openWalletDialog } = useWallet();
  return (
    <div className="mx-auto max-w-lg py-10 text-center">
      <CircleMark className="mx-auto mb-6 size-32 text-primary" />
      <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
      <p className="mt-3 mb-6 text-muted">{text}</p>
      <Button onClick={openWalletDialog} icon={<Wallet size={18} />}>
        Connect wallet
      </Button>
    </div>
  );
}
