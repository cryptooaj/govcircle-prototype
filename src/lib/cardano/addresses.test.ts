import { describe, expect, it } from 'vitest';

import {
  addressFromHex,
  drepIdFromKeyHash,
  drepIdFromPublicKey,
  isDrepId,
  isStakeAddress,
} from './addresses';

describe('drep ids', () => {
  it('matches the CIP-129 test vector', () => {
    expect(drepIdFromKeyHash('00'.repeat(28))).toBe(
      'drep1ygqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq7vlc9n',
    );
  });
  it('matches a DRep registered on mainnet', () => {
    expect(
      drepIdFromKeyHash('24472df0da0ca231ac64e7a42b00b11f817688d939ed00d54723d2'.padStart(56, '0')),
    ).toBe('drep1ygqzg3ed7rdqeg3343jw0fptqzc3lqtk3rvnnmgq64rj85sxd4sr4');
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

describe('validation', () => {
  const stake = 'stake1u9ylzsgxaa6xctf4juup682ar3juj85n8tx3hthnljg47zctvm3rc';
  const drep = 'drep1ygqzg3ed7rdqeg3343jw0fptqzc3lqtk3rvnnmgq64rj85sxd4sr4';
  it('accepts real ids', () => {
    expect(isStakeAddress(stake, 'mainnet')).toBe(true);
    expect(isDrepId(drep)).toBe(true);
  });
  it('rejects the wrong network, a bad checksum and other text', () => {
    expect(isStakeAddress(stake, 'preprod')).toBe(false);
    expect(isStakeAddress(stake.replace('m3rc', 'm3rq'), 'mainnet')).toBe(false);
    expect(isStakeAddress(drep, 'mainnet')).toBe(false);
    expect(isDrepId('drep_always_abstain')).toBe(false);
    expect(isDrepId('')).toBe(false);
  });
});
