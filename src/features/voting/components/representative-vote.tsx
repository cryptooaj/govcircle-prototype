'use client';

import { ButtonLink } from '@/components/ui/button';
import { PROFILE_ROUTE } from '@/config/routes';

import { useDrepVote } from '../hooks/use-drep-vote';
import type { VoteChoice } from '../types';

import type { VotedProposal } from './vote-panel';

const VOTED: Record<VoteChoice, string> = {
  Yes: 'voted yes',
  No: 'voted no',
  Abstain: 'abstained',
};

interface RepresentativeVoteProps {
  proposal: VotedProposal;
  /** Who votes with the visitor's ADA, as `GovernanceStatus` reports it. */
  drepId: string | null;
}

/** For visitors who are not DReps: how their ADA votes on this proposal. */
export function RepresentativeVote({ proposal, drepId }: RepresentativeVoteProps) {
  if (drepId?.startsWith('drep1')) return <DelegatedVote proposal={proposal} drepId={drepId} />;
  return (
    <>
      <p className="mb-4 text-muted">
        {drepId === 'drep_always_abstain' &&
          'Your ADA stays out of every vote, because you chose to abstain.'}
        {drepId === 'drep_always_no_confidence' &&
          'Your ADA counts as no confidence, so it votes no on almost everything.'}
        {drepId === null &&
          'Nobody votes with your ADA yet. Choose a representative, and your ADA counts in every vote.'}
      </p>
      <ButtonLink href={PROFILE_ROUTE} variant="secondary">
        {drepId === null ? 'Choose who votes for you' : 'Change who votes for you'}
      </ButtonLink>
    </>
  );
}

function DelegatedVote({ proposal, drepId }: { proposal: VotedProposal; drepId: string }) {
  const lookup = useDrepVote(proposal.network, proposal.id, drepId);
  return (
    <div role="status">
      <p className="text-lg font-semibold">
        {lookup.state === 'loading' && 'Looking up your representative…'}
        {lookup.state === 'unavailable' && 'The vote of your representative could not be looked up.'}
        {lookup.state === 'ready' &&
          (lookup.vote
            ? `Your representative ${VOTED[lookup.vote]}.`
            : 'Your representative has not voted on this.')}
      </p>
      <p className="mt-1 mb-4 text-muted">They vote with your ADA. You can choose another one at any time.</p>
      <ButtonLink href={PROFILE_ROUTE} variant="secondary">
        See who votes for you
      </ButtonLink>
    </div>
  );
}
