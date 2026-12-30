import { hexToBytes } from '@noble/hashes/utils.js';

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
    return bytes[at++]!;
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
