import { describe, expect, it } from 'vitest';

import { decodeValue } from './wallet-value';

describe('balances', () => {
  it('reads a plain coin amount', () => {
    expect(decodeValue('1a00989680')).toEqual({ lovelace: 10_000_000n, assetCount: 0 });
  });
  it('keeps amounts beyond 2^53 exact', () => {
    expect(decodeValue('1b009fdf42f6e48000').lovelace).toBe(45_000_000_000_000_000n);
  });
  it('counts assets across policies', () => {
    const policy = (byte: string) => `581c${byte.repeat(28)}`;
    const hex = `821a001e8480a2${policy('aa')}a2414101414202${policy('bb')}a14001`;
    expect(decodeValue(hex)).toEqual({ lovelace: 2_000_000n, assetCount: 3 });
  });
  it('accepts indefinite-length maps', () => {
    expect(decodeValue(`8201bf581c${'aa'.repeat(28)}bf414105ffff`)).toEqual({ lovelace: 1n, assetCount: 1 });
  });
  it('rejects truncated and unrelated data', () => {
    expect(() => decodeValue('1a0098')).toThrow();
    expect(() => decodeValue('6161')).toThrow();
  });
});
