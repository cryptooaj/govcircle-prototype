import { postJson } from '@/lib/http/post-json';

import type { OwnershipAnswer, OwnershipProof, OwnershipVerdict } from '../types';

const PROBLEMS: Record<Exclude<OwnershipVerdict, 'verified'>, string> = {
  expired: 'This signature is too old. Sign the new message and try again.',
  'invalid-signature': 'The signature does not fit the message. Sign exactly the text shown here.',
  'wrong-key': 'The signature is valid, but this key does not belong to that id.',
  'not-on-chain': 'The key is right, but this id holds no active role on Cardano mainnet.',
  'session-changed': 'Your session ended or changed in another tab. Reload this page and try again.',
  'too-many-accounts': 'A profile holds up to ten accounts. Remove one first.',
};

/** An error whose message can be shown to the visitor. */
export class OwnershipError extends Error {}

/** Has the server check a proof. Throws an `OwnershipError` unless it is verified. */
export async function requireVerified(proof: OwnershipProof): Promise<Pick<OwnershipAnswer, 'isRemembered'>> {
  const response = await postJson('/api/ownership-proofs', proof).catch(() => null);
  if (response?.status === 400) throw new OwnershipError('Check the id. It is not a valid Cardano id.');
  if (!response?.ok) throw new OwnershipError('The check did not answer. Try again in a moment.');

  const { verdict, isRemembered } = (await response.json()) as OwnershipAnswer;
  if (verdict !== 'verified') throw new OwnershipError(PROBLEMS[verdict]);
  return { isRemembered };
}
