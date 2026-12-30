import { blake2b } from '@noble/hashes/blake2.js';
import { bytesToHex, hexToBytes, utf8ToBytes } from '@noble/hashes/utils.js';

import { decodeCbor, encodeCbor } from './cbor';

/** What has to be checked with Ed25519. */
export interface SignedBytes {
  signedBytes: Uint8Array;
  signature: Uint8Array;
  publicKey: Uint8Array;
}

/** The label of the public key in a COSE_Key. */
const PUBLIC_KEY_LABEL = -2n;

/**
 * Takes apart what CIP-30 `signData` returns (CIP-8: a COSE_Sign1 and a COSE_Key, both in hex). Throws when it
 * is malformed or when it signs anything but `message`. The signature itself still has to be checked.
 */
export function readDataSignature(
  message: string,
  { signature, key }: { signature: string; key: string },
): SignedBytes {
  const parts = decodeCbor(hexToBytes(signature));
  const coseKey = decodeCbor(hexToBytes(key));
  if (!Array.isArray(parts) || !(coseKey instanceof Map)) throw new Error('Not a CIP-8 signature');

  const [protectedHeader, unprotectedHeader, payload, signatureBytes] = parts;
  const publicKey = coseKey.get(PUBLIC_KEY_LABEL);
  if (
    !(protectedHeader instanceof Uint8Array) ||
    !(unprotectedHeader instanceof Map) ||
    !(payload instanceof Uint8Array) ||
    !(signatureBytes instanceof Uint8Array) ||
    !(publicKey instanceof Uint8Array)
  ) {
    throw new Error('Not a CIP-8 signature');
  }

  const messageBytes = utf8ToBytes(message);
  // Hardware wallets sign a hash of long messages.
  const expected =
    unprotectedHeader.get('hashed') === true ? blake2b(messageBytes, { dkLen: 28 }) : messageBytes;
  if (bytesToHex(payload) !== bytesToHex(expected)) throw new Error('The signature is for another message');

  return {
    signedBytes: encodeCbor(['Signature1', protectedHeader, new Uint8Array(), payload]),
    signature: signatureBytes,
    publicKey,
  };
}
