import { blake2b } from '@noble/hashes/blake2.js';
import { bytesToHex, hexToBytes } from '@noble/hashes/utils.js';
import { bech32 } from '@scure/base';

export type CardanoNetwork = 'mainnet' | 'preprod';

/** Longer than any Cardano address, which exceeds bech32's default 90 characters. */
const BECH32_LIMIT = 1000;

const toBech32 = (prefix: string, bytes: Uint8Array) =>
  bech32.encode(prefix, bech32.toWords(bytes), BECH32_LIMIT);

/** The hash by which Cardano names a public key. */
const hashKey = (publicKey: Uint8Array) => blake2b(publicKey, { dkLen: 28 });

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
  return drepIdFromKeyHash(bytesToHex(hashKey(key)));
}

const STAKE_PREFIX = { mainnet: 'stake', preprod: 'stake_test' } as const;

/** The bytes in a bech32 id, or null when its prefix, length or checksum is wrong. */
const readBech32 = (value: string, prefix: string, length: number) => {
  const decoded = bech32.decodeUnsafe(value, BECH32_LIMIT);
  const bytes = decoded?.prefix === prefix && bech32.fromWordsUnsafe(decoded.words);
  return bytes && bytes.length === length ? bytes : null;
};

const hasBech32Payload = (value: string, prefix: string, length: number) =>
  readBech32(value, prefix, length) !== null;

/** Checks the prefix, length and checksum. */
export const isStakeAddress = (value: string, network: CardanoNetwork) =>
  hasBech32Payload(value, STAKE_PREFIX[network], 29);

/** Checks a CIP-129 DRep id. */
export const isDrepId = (value: string) => hasBech32Payload(value, 'drep', 29);

/** Checks a stake pool id. */
export const isPoolId = (value: string) => hasBech32Payload(value, 'pool', 28);

/** Checks a CIP-129 id of a Constitutional Committee hot key. */
export const isCommitteeHotId = (value: string) => hasBech32Payload(value, 'cc_hot', 29);

/** The key hash in an id, or null when a script and not a key controls it. */
function readKeyHash(id: string): Uint8Array | null {
  const stake = readBech32(id, 'stake', 29) ?? readBech32(id, 'stake_test', 29);
  if (stake) return stake[0]! >> 4 === 0b1110 ? stake.slice(1) : null;
  const committee = readBech32(id, 'cc_hot', 29);
  if (committee) return committee[0] === 0x02 ? committee.slice(1) : null;
  return readBech32(id, 'pool', 28);
}

/** Tells whether this public key controls a stake address, a pool or a committee hot id. */
export function isControlledBy(id: string, publicKey: Uint8Array): boolean {
  const keyHash = readKeyHash(id);
  return keyHash !== null && bytesToHex(keyHash) === bytesToHex(hashKey(publicKey));
}

/** The key hash in a stake address, or null when a script and not a key controls it. */
export const stakeKeyHash = (stakeAddress: string): Uint8Array | null =>
  stakeAddress.startsWith('stake') ? readKeyHash(stakeAddress) : null;

export interface DrepCredential {
  kind: 'key' | 'script';
  hash: Uint8Array;
}

/** Who controls a CIP-129 DRep id. Null when the id is not valid. */
export function drepCredential(drepId: string): DrepCredential | null {
  const bytes = readBech32(drepId, 'drep', 29);
  if (bytes?.[0] === 0x22) return { kind: 'key', hash: bytes.slice(1) };
  if (bytes?.[0] === 0x23) return { kind: 'script', hash: bytes.slice(1) };
  return null;
}

/** The key hash in a CIP-129 DRep id, or null when a script and not a key controls it. */
export function drepKeyHash(drepId: string): Uint8Array | null {
  const credential = drepCredential(drepId);
  return credential?.kind === 'key' ? credential.hash : null;
}

/** Checks a CIP-129 id of a governance action: the hash of a transaction and an index of one byte. */
export const isGovernanceActionId = (value: string) => hasBech32Payload(value, 'gov_action', 33);
