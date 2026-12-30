import { describe, expect, it } from 'vitest';
import { addressFromHex, decodeValue, drepIdFromKeyHash, drepIdFromPublicKey, formatAda, shorten } from './codec';

describe('drep ids', () => {
  it('matches the CIP-129 test vector', () => {
    expect(drepIdFromKeyHash('00'.repeat(28))).toBe('drep1ygqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq7vlc9n');
  });
  it('matches a DRep registered on mainnet', () => {
    expect(drepIdFromKeyHash('24472df0da0ca231ac64e7a42b00b11f817688d939ed00d54723d2'.padStart(56, '0'))).toBe(
      'drep1ygqzg3ed7rdqeg3343jw0fptqzc3lqtk3rvnnmgq64rj85sxd4sr4',
    );
  });
  it('hashes a 32-byte public key and rejects other lengths', () => {
    expect(drepIdFromPublicKey('ab'.repeat(32))).toMatch(/^drep1y/);
    expect(() => drepIdFromPublicKey('ab'.repeat(28))).toThrow();
  });
});

describe('addresses', () => {
  it('encodes a mainnet stake address', () => {
    expect(addressFromHex('e149f14106ef746c2d3597381d1d5d1c65c91e933acd1baef3fc915f0b')).toBe(
      'stake1u9ylzsgxaa6xctf4juup682ar3juj85n8tx3hthnljg47zctvm3rc',
    );
  });
  it('encodes CIP-19 base addresses for both networks', () => {
    const payload =
      '9493315cd92eb5d8c4304e67b7e16ae36d61d34502694657811a2c8e337b62cfff6403a06a3acbc34f8c46003c69fe79a3628cefa9c47251';
    expect(addressFromHex(`01${payload}`)).toBe(
      'addr1qx2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3n0d3vllmyqwsx5wktcd8cc3sq835lu7drv2xwl2wywfgse35a3x',
    );
    expect(addressFromHex(`00${payload}`)).toMatch(/^addr_test1/);
  });
});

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
  it('formats ADA', () => {
    expect(formatAda(1_234_567_890n)).toBe('1,234.56');
    expect(formatAda(50_000n)).toBe('0.05');
  });
});

it('shortens long ids only', () => {
  expect(shorten('stake1u9ylzsgxaa6xctf4juup682', 6, 4)).toBe('stake1…p682');
  expect(shorten('$yuta')).toBe('$yuta');
});
