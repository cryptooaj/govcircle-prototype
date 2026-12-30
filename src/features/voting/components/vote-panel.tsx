'use client';

import { KeyRound, Wallet } from 'lucide-react';
import { useState } from 'react';

import { Button, ButtonLink } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { communityRoutes } from '@/config/routes';
import { useWallet } from '@/features/wallet/components/wallet-provider';

import { PROPOSAL_TYPE_INFO } from '../lib/proposal-types';
import { canVoteOn } from '../lib/voting-networks';
import type { Proposal } from '../types';

import { DrepBallot } from './drep-ballot';
import { OfflineVoteDialog } from './offline-vote-dialog';
import { RepresentativeVote } from './representative-vote';

export type VotedProposal = Pick<
  Proposal,
  'id' | 'network' | 'type' | 'title' | 'transactionHash' | 'index' | 'isOpen'
>;

interface VotePanelProps {
  communityId: string;
  proposal: VotedProposal;
}

/** Where a visitor votes, or sees who votes for them. */
export function VotePanel({ communityId, proposal }: VotePanelProps) {
  const [isOfflineOpen, setIsOfflineOpen] = useState(false);
  const canVoteOffline = PROPOSAL_TYPE_INFO[proposal.type].voters.some((role) => role !== 'DRep');

  return (
    <Card className="border-2 !border-primary">
      <h2 className="mb-3 text-xl font-bold">Your vote</h2>
      <WalletVote communityId={communityId} proposal={proposal} />
      {proposal.isOpen && canVoteOffline && (
        <div className="mt-4 border-t border-border pt-2">
          <Button variant="ghost" icon={<KeyRound size={17} />} onClick={() => setIsOfflineOpen(true)}>
            Pool or committee vote
          </Button>
        </div>
      )}
      {isOfflineOpen && <OfflineVoteDialog proposal={proposal} onClose={() => setIsOfflineOpen(false)} />}
    </Card>
  );
}

function WalletVote({ communityId, proposal }: VotePanelProps) {
  const { account, isDemo, governance, openWalletDialog } = useWallet();
  const { proposals } = communityRoutes(communityId);

  if (!account) {
    return (
      <>
        <p className="mb-4 text-muted">
          Connect your wallet to vote as a representative, or to see how yours voted.
        </p>
        <Button onClick={openWalletDialog} icon={<Wallet size={18} />}>
          Connect wallet
        </Button>
      </>
    );
  }
  if (isDemo) return <p className="text-muted">The demo account has no key, so it cannot vote.</p>;
  if (account.network !== proposal.network) {
    const isPractice = proposal.network === 'preprod';
    return (
      <>
        <p className="mb-4 text-muted">
          {isPractice
            ? 'This is a practice proposal, and your wallet is on mainnet. Switch the wallet to preprod to practise.'
            : 'Your wallet is on a test network, so it cannot vote on real proposals.'}
        </p>
        <ButtonLink href={proposals(account.network)} variant="secondary">
          {isPractice ? 'See real proposals' : 'See practice proposals'}
        </ButtonLink>
      </>
    );
  }
  if (governance.state === 'loading') return <p className="text-muted">Looking up your account…</p>;
  if (governance.state === 'unavailable') {
    return <p className="text-muted">Your account could not be looked up on Cardano. Try again later.</p>;
  }

  const { isDrepRegistered, delegatedDrep } = governance.status;
  if (!isDrepRegistered || !account.drepId) {
    return <RepresentativeVote proposal={proposal} drepId={delegatedDrep} />;
  }
  if (proposal.isOpen && !canVoteOn(proposal.network)) {
    return (
      <>
        <p className="mb-4 text-muted">
          You are a representative. Voting here on mainnet opens once it has been tried with real wallets on
          the test network.
        </p>
        <ButtonLink href={proposals('preprod')} variant="secondary">
          Practise voting
        </ButtonLink>
      </>
    );
  }
  return <DrepBallot proposal={proposal} account={account} drepId={account.drepId} />;
}
