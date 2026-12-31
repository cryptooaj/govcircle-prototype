'use client';

import { Check } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import type { DelegationChoice } from '@/features/governance/types';
import { useWallet } from '@/features/wallet/components/wallet-provider';
import type { CardanoNetwork } from '@/lib/cardano/addresses';

import { choiceName } from '../lib/describe-delegation';

import { ConfirmDelegationDialog } from './confirm-delegation-dialog';

interface DelegateButtonProps {
  network: CardanoNetwork;
  choice: DelegationChoice;
}

/** Gives the visitor's voting power to one choice, or shows that it already has it. */
export function DelegateButton({ network, choice }: DelegateButtonProps) {
  const { account, isDemo, governance, awaitedChoice, awaitChoice, openWalletDialog } = useWallet();
  const [isConfirming, setIsConfirming] = useState(false);

  const isOwnNetwork = account?.network === network && !isDemo;
  const isAwaited = isOwnNetwork && awaitedChoice?.id === choice.id;
  const isCurrent =
    isOwnNetwork && governance.state === 'ready' && governance.status.delegatedDrep === choice.id;

  return (
    <>
      {isAwaited ? (
        <p role="status" className="flex min-h-11 items-center font-semibold text-muted">
          On its way…
        </p>
      ) : isCurrent ? (
        <p className="flex min-h-11 items-center gap-2 font-semibold text-success">
          <Check size={18} aria-hidden="true" />
          Your choice
        </p>
      ) : (
        <Button
          variant="secondary"
          disabled={account !== null && !isOwnNetwork}
          onClick={() => (account ? setIsConfirming(true) : openWalletDialog())}
        >
          Choose<span className="sr-only"> {choiceName(choice)}</span>
        </Button>
      )}
      {/* Stays open after the button is gone, to say that the choice was sent. */}
      {isConfirming && account && (
        <ConfirmDelegationDialog
          account={account}
          choice={choice}
          onSent={() => awaitChoice(choice)}
          onClose={() => setIsConfirming(false)}
        />
      )}
    </>
  );
}
