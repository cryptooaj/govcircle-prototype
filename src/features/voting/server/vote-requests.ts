import 'server-only';

import { z } from 'zod';

import { drepKeyHash, isDrepId, isGovernanceActionId } from '@/lib/cardano/addresses';

import { MAX_UTXOS } from '../lib/vote-limits';
import { VOTE_CHOICES } from '../types';

const network = z.enum(['mainnet', 'preprod']);
const proposalId = z.string().max(120).refine(isGovernanceActionId);
const hex = (maxBytes: number) =>
  z
    .string()
    .max(maxBytes * 2)
    .regex(/^([0-9a-f]{2})+$/i);

export const drepVoteLookupSchema = z.strictObject({
  network,
  proposalId,
  drepId: z.string().max(100).refine(isDrepId),
});

/** The length that a valid request can have. Outputs that hold many tokens are large. */
export const MAX_VOTE_REQUEST_LENGTH = 200_000;

export const voteRequestSchema = z.strictObject({
  network,
  proposalId,
  // A DRep that a script controls cannot sign with a wallet.
  drepId: z
    .string()
    .max(100)
    .refine((value) => drepKeyHash(value) !== null),
  vote: z.enum(VOTE_CHOICES),
  utxos: z.array(hex(20_000)).min(1).max(MAX_UTXOS),
  changeAddress: hex(57),
});
