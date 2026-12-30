import { ownershipProofSchema } from '@/features/profile/server/ownership-proof-request';
import { verifyOwnership } from '@/features/profile/server/verify-ownership';
import { answer, jsonEndpoint } from '@/lib/http/json-endpoint';

/** Checks a signature that proves control of an account, a stake pool or a committee key. Stores nothing. */
export const POST = jsonEndpoint(ownershipProofSchema, async (proof) =>
  answer({ verdict: await verifyOwnership(proof) }),
);
