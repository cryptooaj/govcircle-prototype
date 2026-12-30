import { blake2b } from '@noble/hashes/blake2.js';
import { bytesToHex, hexToBytes } from '@noble/hashes/utils.js';
import { bech32 } from '@scure/base';

export type CardanoNetwork = 'mainnet' | 'preprod';

/** Longer than any Cardano address, which exceeds bech32's default 90 characters. */
const BECH32_LIMIT = 1000;

const toBech32 = (prefix: string, bytes: Uint8Array) =>
  bech32.encode(prefix, bech32.toWords(bytes), BECH32_LIMIT);

/** CIP-19: turns the raw address bytes a CIP-30 wallet returns into addr1… or stake1… */
export function addressFromHex(hex: string): string {
  const bytes = hexToBytes(hex);
  if (bytes.length < 29) throw new Error('Address is too short');
  const header = bytes[0]!;
  const type = header >> 4;
  const isMainnet = (header & 0x0f) === 1;
  const isStake = type === 0b1110 || type === 0b1111;
  return toBech32(`${isStake ? 'stake' : 'addr'}${isMainnet ? '' : '_test'}`, bytes);
}

/** CIP-129 DRep ID for a key-hash credential given in hex. */
export function drepIdFromKeyHash(keyHashHex: string): string {
  const hash = hexToBytes(keyHashHex);
  if (hash.length !== 28) throw new Error('A DRep key hash is 28 bytes');
  return toBech32('drep', Uint8Array.of(0x22, ...hash));
}

/** CIP-95 returns the DRep public key; its Blake2b-224 hash is the credential. */
export function drepIdFromPublicKey(publicKeyHex: string): string {
  const key = hexToBytes(publicKeyHex);
  if (key.length !== 32) throw new Error('A DRep public key is 32 bytes');
  return drepIdFromKeyHash(bytesToHex(blake2b(key, { dkLen: 28 })));
}

const STAKE_PREFIX = { mainnet: 'stake', preprod: 'stake_test' } as const;

const hasBech32Payload = (value: string, prefix: string, length: number) => {
  const decoded = bech32.decodeUnsafe(value, BECH32_LIMIT);
  return decoded?.prefix === prefix && bech32.fromWordsUnsafe(decoded.words)?.length === length;
};

/** Checks the prefix, length and checksum. */
export const isStakeAddress = (value: string, network: CardanoNetwork) =>
  hasBech32Payload(value, STAKE_PREFIX[network], 29);

/** Checks a CIP-129 DRep id. */
export const isDrepId = (value: string) => hasBech32Payload(value, 'drep', 29);
