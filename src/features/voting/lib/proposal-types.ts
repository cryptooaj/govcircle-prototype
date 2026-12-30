import type { GovernanceRoleType } from '@/features/people/types';

import type { ProposalType } from '../types';

interface ProposalTypeInfo {
  /** In plain words. */
  name: string;
  /** What happens when it passes. */
  effect: string;
  /** Who votes on it, from CIP-1694. */
  voters: GovernanceRoleType[];
}

export const PROPOSAL_TYPE_INFO: Record<ProposalType, ProposalTypeInfo> = {
  ParameterChange: {
    name: 'Network settings',
    effect: 'Changes settings of the network, such as fees or limits.',
    // Pool operators vote only when the setting matters for security.
    voters: ['DRep', 'CC', 'SPO'],
  },
  HardForkInitiation: {
    name: 'Network upgrade',
    effect: 'Moves the whole network to a new version.',
    voters: ['DRep', 'CC', 'SPO'],
  },
  TreasuryWithdrawals: {
    name: 'Money from the treasury',
    effect: 'Pays ADA from the shared treasury.',
    voters: ['DRep', 'CC'],
  },
  NoConfidence: {
    name: 'No confidence',
    effect: 'Removes the current Constitutional Committee.',
    voters: ['DRep', 'SPO'],
  },
  NewCommittee: {
    name: 'New committee',
    effect: 'Changes the members or the rules of the Constitutional Committee.',
    voters: ['DRep', 'SPO'],
  },
  NewConstitution: {
    name: 'New constitution',
    effect: 'Replaces the text of the constitution.',
    voters: ['DRep', 'CC'],
  },
  InfoAction: {
    name: 'Poll',
    effect: 'Records what voters think. It changes nothing by itself.',
    voters: ['DRep', 'CC', 'SPO'],
  },
};
