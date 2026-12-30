'use client';

import { useState } from 'react';

import { CopyableId } from '@/components/ui/copyable-id';
import { Dialog, DialogBody } from '@/components/ui/dialog';
import { Notice } from '@/components/ui/notice';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { ROLE_NAMES } from '@/features/people/lib/role-names';

import { type OfflineVoter, offlineVoteCommands } from '../lib/offline-vote-commands';
import { PROPOSAL_TYPE_INFO } from '../lib/proposal-types';
import { VOTE_CHOICES, type VoteChoice } from '../types';

import type { VotedProposal } from './vote-panel';

/** For pool operators and committee members, whose keys never belong in a browser. */
export function OfflineVoteDialog({ proposal, onClose }: { proposal: VotedProposal; onClose: () => void }) {
  const voters = PROPOSAL_TYPE_INFO[proposal.type].voters.filter((role) => role !== 'DRep');
  const [voter, setVoter] = useState<OfflineVoter>(voters[0]!);
  const [vote, setVote] = useState<VoteChoice>('Yes');

  return (
    <Dialog
      title="Vote with an offline key"
      description="The keys of pools and of the committee are not in a wallet. Vote with cardano-cli on the computer that holds yours."
      onClose={onClose}
    >
      <DialogBody className="space-y-5">
        <Notice tone="warning">Never type or paste a secret key into a website, this one included.</Notice>
        {voters.length > 1 && (
          <SegmentedControl
            label="You are"
            value={voter}
            onChange={setVoter}
            options={voters.map((role) => ({ value: role, label: ROLE_NAMES[role].short }))}
          />
        )}
        <SegmentedControl
          label="Your vote"
          value={vote}
          onChange={setVote}
          options={VOTE_CHOICES.map((choice) => ({ value: choice, label: choice }))}
        />
        {voter === 'SPO' && proposal.type === 'ParameterChange' && (
          <p className="text-[15px] text-muted">
            Pool operators vote on this only when it changes a setting that matters for security.
          </p>
        )}
        <div className="rounded-xl bg-surface-muted px-4 py-2">
          {offlineVoteCommands({ ...proposal, voter, vote }).map(({ label, command }) => (
            <CopyableId key={label} label={label} value={command} />
          ))}
        </div>
        <p className="text-sm text-muted">
          File names are examples. Replace YOUR_INPUT with an unspent output that pays the fee, and
          YOUR_ADDRESS with where the rest goes.
        </p>
      </DialogBody>
    </Dialog>
  );
}
