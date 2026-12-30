import { bech32 } from '@scure/base';
import { blake2b } from '@noble/hashes/blake2.js';
import { bytesToHex, hexToBytes } from '@noble/hashes/utils.js';

/** Longer than any Cardano address, which exceeds bech32's default 90 characters. */
const BECH32_LIMIT = 1000;

const toBech32 = (prefix: string, bytes: Uint8Array) =>
  bech32.encode(prefix, bech32.toWords(bytes), BECH32_LIMIT);

/** CIP-19: turns the raw address bytes a CIP-30 wallet returns into addr1… or stake1… */
export function addressFromHex(hex: string): string {
  const bytes = hexToBytes(hex);
  if (bytes.length < 29) throw new Error('Address is too short');
  const type = bytes[0] >> 4;
  const isMainnet = (bytes[0] & 0x0f) === 1;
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

export interface WalletValue {
  lovelace: bigint;
  /** Number of distinct native assets held. */
  assetCount: number;
}

type Cbor = bigint | Uint8Array | Cbor[] | Map<Cbor, Cbor>;

/** Reads the CBOR subset that a CIP-30 `Value` uses: integers, byte strings, arrays and maps. */
function decodeCbor(bytes: Uint8Array): Cbor {
  let at = 0;
  const next = () => {
    if (at >= bytes.length) throw new Error('Unexpected end of CBOR');
    return bytes[at++];
  };
  const atBreak = () => bytes[at] === 0xff && ++at > 0;

  const readLength = (info: number): bigint | null => {
    if (info < 24) return BigInt(info);
    if (info === 31) return null;
    if (info > 27) throw new Error('Malformed CBOR length');
    let value = 0n;
    for (let i = 0; i < 1 << (info - 24); i++) value = (value << 8n) | BigInt(next());
    return value;
  };

  const read = (): Cbor => {
    const head = next();
    const length = readLength(head & 0x1f);
    switch (head >> 5) {
      case 0:
        if (length === null) break;
        return length;
      case 2: {
        if (length === null) break;
        const end = at + Number(length);
        if (end > bytes.length) throw new Error('Unexpected end of CBOR');
        const slice = bytes.slice(at, end);
        at = end;
        return slice;
      }
      case 4: {
        const items: Cbor[] = [];
        while (length === null ? !atBreak() : BigInt(items.length) < length) items.push(read());
        return items;
      }
      case 5: {
        const map = new Map<Cbor, Cbor>();
        // Byte-string keys are distinct objects, so entries never overwrite each other.
        for (let i = 0n; length === null ? !atBreak() : i < length; i++) {
          const key = read();
          map.set(typeof key === 'bigint' ? Uint8Array.of(Number(key)) : key, read());
        }
        return map;
      }
    }
    throw new Error('Unsupported CBOR item in wallet balance');
  };

  return read();
}

/** Decodes the result of CIP-30 `getBalance()`: `coin` or `[coin, multiasset]`. */
export function decodeValue(cborHex: string): WalletValue {
  const value = decodeCbor(hexToBytes(cborHex));
  if (typeof value === 'bigint') return { lovelace: value, assetCount: 0 };
  if (Array.isArray(value) && typeof value[0] === 'bigint' && value[1] instanceof Map) {
    let assetCount = 0;
    for (const assets of value[1].values()) if (assets instanceof Map) assetCount += assets.size;
    return { lovelace: value[0], assetCount };
  }
  throw new Error('Unexpected wallet balance format');
}

export function formatAda(lovelace: bigint): string {
  const whole = (lovelace / 1_000_000n).toLocaleString('en-US');
  const cents = ((lovelace % 1_000_000n) / 10_000n).toString().padStart(2, '0');
  return `${whole}.${cents}`;
}

export const shorten = (id: string, head = 12, tail = 6) =>
  id.length <= head + tail + 1 ? id : `${id.slice(0, head)}…${id.slice(-tail)}`;
