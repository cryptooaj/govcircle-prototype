import { ownershipProofSchema } from '@/features/profile/server/ownership-proof-request';
import { verifyOwnership } from '@/features/profile/server/verify-ownership';
import type { OwnershipAnswer } from '@/features/profile/types';
import { rememberAccount } from '@/features/sign-in/server/session';
import { takeChallenge } from '@/features/sign-in/server/wallet-challenge';
import { answer, jsonEndpoint } from '@/lib/http/json-endpoint';

const reply = (body: OwnershipAnswer) => answer(body);

/**
 * Checks a signature that proves control of an account, a stake pool or a committee key. An account that signed
 * this browser's one-time code is remembered in the session. Without a code the answer counts for the open tab.
 */
export const POST = jsonEndpoint(ownershipProofSchema, async (proof) => {
  const challenge = proof.subject === 'Account' ? await takeChallenge() : null;
  const verdict = await verifyOwnership(proof, challenge);
  if (verdict !== 'verified' || proof.subject !== 'Account' || !challenge) {
    return reply({ verdict, isRemembered: false });
  }
  const outcome = await rememberAccount(
    { stakeAddress: proof.id, walletName: proof.walletName },
    proof.profileId,
  );
  return outcome === 'remembered'
    ? reply({ verdict, isRemembered: true })
    : reply({ verdict: outcome, isRemembered: false });
});
