import { bytesToHex } from '@noble/hashes/utils.js';
import { expect, it } from 'vitest';

import { isControlledBy } from './addresses';
import { readDataSignature } from './data-signature';

/** From the documentation of cardano-signer. */
const EXAMPLE = {
  signature:
    '84582aa201276761646472657373581d617863b5c43bdf0a06608abc82f0573a549714ff69166074dcdde393d8a166686173686564f44b48656c6c6f20776f726c645840fc58155f0cee05bc00e7299af1df1f159ac82a46a055786b259657934eff346eec81349d4678ceabc79f213c66a2bdbfd4ea5d9ebdc630bee5ac9cce75cfc001',
  key: 'a4010103272006215820755b017578b701dc9ddd4eaee67015b4ca8baf66293b7b1d204df426c0ceccb9',
};

it('rebuilds the bytes that were signed', () => {
  const { signedBytes, publicKey } = readDataSignature('Hello world', EXAMPLE);
  expect(bytesToHex(signedBytes)).toBe(
    '846a5369676e617475726531582aa201276761646472657373581d617863b5c43bdf0a06608abc82f0573a549714ff69166074dcdde393d8404b48656c6c6f20776f726c64',
  );
  expect(bytesToHex(publicKey)).toBe('755b017578b701dc9ddd4eaee67015b4ca8baf66293b7b1d204df426c0ceccb9');
});

it('refuses a signature for another message or in another shape', () => {
  expect(() => readDataSignature('Hello', EXAMPLE)).toThrow('another message');
  expect(() => readDataSignature('Hello world', { ...EXAMPLE, signature: '80' })).toThrow('CIP-8');
  expect(() => readDataSignature('Hello world', { ...EXAMPLE, key: 'a0' })).toThrow('CIP-8');
});

it('never matches a key to an id it does not control', () => {
  expect(isControlledBy('not an id', new Uint8Array(32))).toBe(false);
  expect(
    isControlledBy('stake1u9ylzsgxaa6xctf4juup682ar3juj85n8tx3hthnljg47zctvm3rc', new Uint8Array(32)),
  ).toBe(false);
});
