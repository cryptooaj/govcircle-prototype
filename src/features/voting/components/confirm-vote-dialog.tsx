'use client';

import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { CopyableId } from '@/components/ui/copyable-id';
import { Dialog, DialogBody, DialogFooter } from '@/components/ui/dialog';
import { ExternalLink } from '@/components/ui/external-link';
import { Notice } from '@/components/ui/notice';
import { ShownIn } from '@/features/view-mode/components/shown-in';
import { readFunds, signAndSubmit } from '@/features/wallet/lib/cip30';
import type { WalletAccount } from '@/features/wallet/types';
import type { CardanoNetwork } from '@/lib/cardano/addresses';

import { requestVoteTransaction } from '../lib/vote-api';
import type { VoteChoice } from '../types';

import type { VotedProposal } from './vote-panel';

const EXPLORERS: Record<CardanoNetwork, string> = {
  mainnet: 'https://cardanoscan.io/transaction',
  preprod: 'https://preprod.cardanoscan.io/transaction',
};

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

/** Says what the vote does before the wallet opens, then sends it. */
export function ConfirmVoteDialog(props: ConfirmVoteDialogProps) {
  const { proposal, account, drepId, vote, onSent, onClose } = props;
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState('');
  const [transactionHash, setTransactionHash] = useState<string | null>(null);

  const handleSend = async () => {
    setError('');
    setIsSending(true);
    try {
      const { walletId, stakeAddress } = account;
      const { utxos, changeAddress } = await readFunds(walletId, stakeAddress);
      const { body } = await requestVoteTransaction({
        network: proposal.network,
        proposalId: proposal.id,
        drepId,
        vote,
        utxos,
        changeAddress,
      });
      setTransactionHash(await signAndSubmit(walletId, stakeAddress, body));
      onSent(vote);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The wallet did not answer.');
    } finally {
      setIsSending(false);
    }
  };

  if (transactionHash) {
    return (
      <Dialog title="Your vote is on its way" layout="small" onClose={onClose}>
        <DialogBody>
          <p>
            You voted <strong>{vote.toLowerCase()}</strong>. It shows on Cardano after a minute or two.
          </p>
          <ExternalLink href={`${EXPLORERS[proposal.network]}/${encodeURIComponent(transactionHash)}`}>
            See the transaction
          </ExternalLink>
          <ShownIn mode="professional">
            <CopyableId label="Transaction" value={transactionHash} />
          </ShownIn>
        </DialogBody>
        <DialogFooter>
          <Button onClick={onClose}>Done</Button>
        </DialogFooter>
      </Dialog>
    );
  }

  return (
    <Dialog title={`Vote ${vote.toLowerCase()}?`} layout="small" onClose={onClose}>
      <DialogBody className="space-y-4">
        <p className="line-clamp-3 font-semibold break-words">
          {proposal.title ?? 'Proposal without a readable title'}
        </p>
        <ul className="list-disc space-y-1.5 pl-5 text-[15px]">
          <li>{MEANINGS[vote]}</li>
          <li>Anyone can see your vote. You can change it until the proposal closes.</li>
          <li>The network takes a fee of about 0.2 ADA. Your wallet shows the exact amount.</li>
        </ul>
        <ShownIn mode="professional">
          <div>
            <CopyableId label="Voting as" value={drepId} />
            <CopyableId label="Governance action" value={proposal.id} />
          </div>
        </ShownIn>
        {error && <Notice tone="error">{error}</Notice>}
      </DialogBody>
      <DialogFooter>
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={handleSend} disabled={isSending}>
          {isSending ? 'Waiting for your wallet…' : 'Sign in wallet'}
        </Button>
      </DialogFooter>
    </Dialog>
  );
}
