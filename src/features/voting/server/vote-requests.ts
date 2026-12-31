import 'server-only';

import { z } from 'zod';

import { networkField, walletFundsFields } from '@/features/governance/server/request-fields';
import { drepKeyHash, isDrepId, isGovernanceActionId } from '@/lib/cardano/addresses';

import { VOTE_CHOICES } from '../types';

const proposalId = z.string().max(120).refine(isGovernanceActionId);

export const drepVoteLookupSchema = z.strictObject({
  network: networkField,
  proposalId,
  drepId: z.string().max(100).refine(isDrepId),
});

export const voteRequestSchema = z.strictObject({
  network: networkField,
  proposalId,
  // A DRep that a script controls cannot sign with a wallet.
  drepId: z
    .string()
    .max(100)
    .refine((value) => drepKeyHash(value) !== null),
  vote: z.enum(VOTE_CHOICES),
  ...walletFundsFields,
});
