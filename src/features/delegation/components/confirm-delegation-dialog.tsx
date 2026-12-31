'use client';

import { CopyableId } from '@/components/ui/copyable-id';
import {
  ALWAYS_ABSTAIN,
  ALWAYS_NO_CONFIDENCE,
  isStandingChoice,
} from '@/features/governance/lib/standing-choices';
import type { DelegationChoice } from '@/features/governance/types';
import { ShownIn } from '@/features/view-mode/components/shown-in';
import { TransactionDialog } from '@/features/wallet/components/transaction-dialog';
import type { WalletAccount } from '@/features/wallet/types';

import { choiceName } from '../lib/describe-delegation';
import { requestDelegation } from '../lib/request-delegation';

const STANDING_TITLES: Partial<Record<string, string>> = {
  [ALWAYS_ABSTAIN]: 'Stay out of votes?',
  [ALWAYS_NO_CONFIDENCE]: 'Choose no confidence?',
};

const STANDING_MEANINGS: Partial<Record<string, string>> = {
  [ALWAYS_ABSTAIN]: 'Your ADA is left out of the votes of representatives.',
  [ALWAYS_NO_CONFIDENCE]: 'Your ADA counts as yes on motions of no confidence, and as no on everything else.',
};

interface ConfirmDelegationDialogProps {
  account: WalletAccount;
  choice: DelegationChoice;
  onSent: () => void;
  onClose: () => void;
}

export function ConfirmDelegationDialog({ account, choice, onSent, onClose }: ConfirmDelegationDialogProps) {
  const { network, stakeAddress } = account;
  return (
    <TransactionDialog
      title={STANDING_TITLES[choice.id] ?? 'Let them vote for you?'}
      account={account}
      prepare={(funds) => requestDelegation({ network, stakeAddress, choice: choice.id, ...funds })}
      sentTitle="Your choice is on its way"
      sentText="It shows in your profile after a minute or two, and counts in votes within a few days."
      onSent={onSent}
      onClose={onClose}
    >
      {!isStandingChoice(choice.id) && (
        <p className="text-lg font-semibold break-words">{choiceName(choice)}</p>
      )}
      <ul className="list-disc space-y-1.5 pl-5 text-[15px]">
        <li>{STANDING_MEANINGS[choice.id] ?? 'They vote on proposals with your ADA.'}</li>
        <li>Your ADA stays in your wallet. You can spend it as before.</li>
        <li>Anyone can see your choice on Cardano. You can change it at any time.</li>
      </ul>
      <ShownIn mode="professional">
        <div>
          <CopyableId label="Account" value={stakeAddress} />
          <CopyableId label="Delegates to" value={choice.id} />
        </div>
      </ShownIn>
    </TransactionDialog>
  );
}
