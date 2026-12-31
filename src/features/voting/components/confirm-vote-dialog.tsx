'use client';

import { CopyableId } from '@/components/ui/copyable-id';
import { ShownIn } from '@/features/view-mode/components/shown-in';
import { TransactionDialog } from '@/features/wallet/components/transaction-dialog';
import type { WalletAccount } from '@/features/wallet/types';

import { requestVote } from '../lib/vote-api';
import type { VoteChoice } from '../types';

import type { VotedProposal } from './vote-panel';

const MEANINGS: Record<VoteChoice, string> = {
  Yes: 'You want this proposal to pass.',
  No: 'You do not want this proposal to pass.',
  Abstain: 'You take part without choosing a side.',
};

interface ConfirmVoteDialogProps {
  proposal: VotedProposal;
  account: WalletAccount;
  drepId: string;
  vote: VoteChoice;
  onSent: (vote: VoteChoice) => void;
  onClose: () => void;
}

export function ConfirmVoteDialog(props: ConfirmVoteDialogProps) {
  const { proposal, account, drepId, vote, onSent, onClose } = props;
  return (
    <TransactionDialog
      title={`Vote ${vote.toLowerCase()}?`}
      account={account}
      prepare={(funds) =>
        requestVote({ network: proposal.network, proposalId: proposal.id, drepId, vote, ...funds })
      }
      sentTitle="Your vote is on its way"
      sentText={
        <>
          You voted <strong>{vote.toLowerCase()}</strong>. It shows on Cardano after a minute or two.
        </>
      }
      onSent={() => onSent(vote)}
      onClose={onClose}
    >
      <p className="line-clamp-3 font-semibold break-words">
        {proposal.title ?? 'Proposal without a readable title'}
      </p>
      <ul className="list-disc space-y-1.5 pl-5 text-[15px]">
        <li>{MEANINGS[vote]}</li>
        <li>Anyone can see your vote. You can change it until the proposal closes.</li>
      </ul>
      <ShownIn mode="professional">
        <div>
          <CopyableId label="Voting as" value={drepId} />
          <CopyableId label="Governance action" value={proposal.id} />
        </div>
      </ShownIn>
    </TransactionDialog>
  );
}
