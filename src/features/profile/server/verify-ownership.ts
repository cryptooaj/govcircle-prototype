import 'server-only';

import { createPublicKey, verify } from 'node:crypto';

import { hexToBytes, utf8ToBytes } from '@noble/hashes/utils.js';

import {
  isAuthorizedCommitteeHotId,
  isRegisteredPool,
} from '@/features/governance/server/governance-service';
import type { WalletChallenge } from '@/features/sign-in/types';
import { isControlledBy } from '@/lib/cardano/addresses';
import { readDataSignature, type SignedBytes } from '@/lib/cardano/data-signature';

import { ownershipMessage } from '../lib/ownership-message';
import type { OwnershipProof, OwnershipSubject, OwnershipVerdict } from '../types';

const MINUTE_MS = 60_000;

/** A wallet signs at once. Offline keys take a walk to another computer. */
const MAX_AGE_MS: Record<OwnershipSubject, number> = {
  Account: 10 * MINUTE_MS,
  SPO: 24 * 60 * MINUTE_MS,
  CC: 24 * 60 * MINUTE_MS,
};

/** Clocks differ a little. */
const MAX_CLOCK_SKEW_MS = 5 * MINUTE_MS;

function isCurrent({ subject, issuedAt }: OwnershipProof): boolean {
  const age = Date.now() - Date.parse(issuedAt);
  return age <= MAX_AGE_MS[subject] && age >= -MAX_CLOCK_SKEW_MS;
}

function hasValidSignature({ signedBytes, signature, publicKey }: SignedBytes): boolean {
  const key = createPublicKey({
    format: 'jwk',
    key: { kty: 'OKP', crv: 'Ed25519', x: Buffer.from(publicKey).toString('base64url') },
  });
  return verify(null, signedBytes, key, signature);
}

function readSignature(proof: OwnershipProof, challenge?: WalletChallenge | null): SignedBytes {
  const message = ownershipMessage(proof, challenge);
  if (proof.subject === 'Account') {
    return readDataSignature(message, { signature: proof.signature, key: proof.publicKey });
  }
  return {
    signedBytes: utf8ToBytes(message),
    signature: hexToBytes(proof.signature),
    publicKey: hexToBytes(proof.publicKey),
  };
}

async function isOnChain({ subject, id }: OwnershipProof): Promise<boolean> {
  switch (subject) {
    case 'Account':
      return true;
    case 'SPO':
      return isRegisteredPool(id);
    case 'CC':
      return isAuthorizedCommitteeHotId(id);
  }
}

/** Checks the time, the signature, that the key belongs to the id, and that the id holds its role on chain. */
export async function verifyOwnership(
  proof: OwnershipProof,
  challenge?: WalletChallenge | null,
): Promise<OwnershipVerdict> {
  if (!isCurrent(proof)) return 'expired';

  let signed: SignedBytes;
  try {
    signed = readSignature(proof, challenge);
    if (!hasValidSignature(signed)) return 'invalid-signature';
  } catch {
    // Malformed structures and keys end up here. The sender is untrusted, so this is an expected answer.
    return 'invalid-signature';
  }

  if (!isControlledBy(proof.id, signed.publicKey)) return 'wrong-key';
  return (await isOnChain(proof)) ? 'verified' : 'not-on-chain';
}
