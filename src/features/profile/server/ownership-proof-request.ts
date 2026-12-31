import 'server-only';

import { z } from 'zod';

import { isCommitteeHotId, isPoolId, isStakeAddress } from '@/lib/cardano/addresses';

const stakeAddress = z
  .string()
  .max(100)
  .refine((value) => isStakeAddress(value, 'mainnet') || isStakeAddress(value, 'preprod'));

const claim = { profileId: stakeAddress, issuedAt: z.iso.datetime() };

const hex = (bytes: number) => z.string().regex(new RegExp(`^[0-9a-f]{${bytes * 2}}$`));

/** Long enough for a wallet's signature structure around the message. */
const coseHex = z
  .string()
  .max(1_600)
  .regex(/^([0-9a-f]{2})+$/);

/** Plain Ed25519, as offline signing tools write it. */
const plainProof = { signature: hex(64), publicKey: hex(32) };

export const ownershipProofSchema = z.discriminatedUnion('subject', [
  z.strictObject({
    subject: z.literal('Account'),
    id: stakeAddress,
    ...claim,
    signature: coseHex,
    publicKey: coseHex,
    walletName: z.string().trim().min(1).max(40),
  }),
  z.strictObject({
    subject: z.literal('SPO'),
    id: z.string().max(100).refine(isPoolId),
    ...claim,
    ...plainProof,
  }),
  z.strictObject({
    subject: z.literal('CC'),
    id: z.string().max(100).refine(isCommitteeHotId),
    ...claim,
    ...plainProof,
  }),
]);
