import { hexToBytes } from '@noble/hashes/utils.js';

import { decodeCbor } from './cbor';

export interface WalletValue {
  lovelace: bigint;
  /** Number of distinct native assets held. */
  assetCount: number;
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
