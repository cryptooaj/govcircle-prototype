import { concatBytes } from '@noble/hashes/utils.js';

export type Cbor = bigint | string | boolean | Uint8Array | Cbor[] | Map<Cbor, Cbor>;

/** Reads the CBOR subset that CIP-30 wallets answer with: integers, strings, booleans, arrays and maps. */
export function decodeCbor(bytes: Uint8Array): Cbor {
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
      case 1:
        if (length === null) break;
        return -1n - length;
      case 2:
      case 3: {
        if (length === null) break;
        const end = at + Number(length);
        if (end > bytes.length) throw new Error('Unexpected end of CBOR');
        const slice = bytes.slice(at, end);
        at = end;
        return head >> 5 === 3 ? new TextDecoder().decode(slice) : slice;
      }
      case 4: {
        const items: Cbor[] = [];
        while (length === null ? !atBreak() : BigInt(items.length) < length) items.push(read());
        return items;
      }
      case 5: {
        const map = new Map<Cbor, Cbor>();
        // Byte strings are separate objects, so such keys never overwrite each other.
        for (let i = 0n; length === null ? !atBreak() : i < length; i++) {
          const key = read();
          map.set(key, read());
        }
        return map;
      }
      case 7:
        if (head === 0xf4 || head === 0xf5) return head === 0xf5;
    }
    throw new Error('Unsupported CBOR item');
  };

  return read();
}

/** Writes a byte or text string, or an array of them. Enough for the structure that CIP-8 signs. */
export function encodeCbor(value: Uint8Array | string | (Uint8Array | string)[]): Uint8Array {
  if (Array.isArray(value)) return concatBytes(cborHead(4, value.length), ...value.map(encodeCbor));
  if (typeof value === 'string') {
    const text = new TextEncoder().encode(value);
    return concatBytes(cborHead(3, text.length), text);
  }
  return concatBytes(cborHead(2, value.length), value);
}

function cborHead(majorType: number, length: number): Uint8Array {
  const type = majorType << 5;
  if (length < 24) return Uint8Array.of(type | length);
  if (length < 0x100) return Uint8Array.of(type | 24, length);
  if (length < 0x10000) return Uint8Array.of(type | 25, length >> 8, length & 0xff);
  throw new Error('Too long for CBOR here');
}
