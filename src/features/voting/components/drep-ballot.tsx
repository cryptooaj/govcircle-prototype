'use client';

import { Check, Minus, X } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import type { WalletAccount } from '@/features/wallet/types';

import { useDrepVote } from '../hooks/use-drep-vote';
import type { VoteChoice } from '../types';

import { ConfirmVoteDialog } from './confirm-vote-dialog';
import type { VotedProposal } from './vote-panel';

const CHOICES = [
  { vote: 'Yes', icon: Check },
  { vote: 'No', icon: X },
  { vote: 'Abstain', icon: Minus },
] as const;

interface DrepBallotProps {
  proposal: VotedProposal;
  account: WalletAccount;
  drepId: string;
}

/** The choices of a registered DRep. */
export function DrepBallot({ proposal, account, drepId }: DrepBallotProps) {
  const lookup = useDrepVote(proposal.network, proposal.id, drepId);
  const [choice, setChoice] = useState<VoteChoice | null>(null);
  /** The chain needs a minute to show a new vote. */
  const [sentVote, setSentVote] = useState<VoteChoice | null>(null);
  const currentVote = sentVote ?? (lookup.state === 'ready' ? lookup.vote : null);

  return (
    <>
      <p className="mb-4 text-muted" role="status">
        {currentVote ? (
          <>
            You voted <strong className="text-foreground">{currentVote.toLowerCase()}</strong>.
            {proposal.isOpen && ' You can still change it.'}
          </>
        ) : proposal.isOpen ? (
          'You vote for everyone who chose you as their representative.'
        ) : (
          'This proposal is closed.'
        )}
      </p>
      {proposal.isOpen && (
        <div className="grid grid-cols-3 gap-2">
          {CHOICES.map(({ vote, icon: Icon }) => (
            <Button
              key={vote}
              variant="secondary"
              aria-pressed={vote === currentVote}
              icon={<Icon size={17} />}
              onClick={() => setChoice(vote)}
              className="!px-2 aria-pressed:border-primary aria-pressed:text-primary"
            >
              {vote}
            </Button>
          ))}
        </div>
      )}
      {choice && (
        <ConfirmVoteDialog
          proposal={proposal}
          account={account}
          drepId={drepId}
          vote={choice}
          onSent={setSentVote}
          onClose={() => setChoice(null)}
        />
      )}
    </>
  );
}
