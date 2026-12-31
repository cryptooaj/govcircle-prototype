import { generateKeyPairSync, type KeyObject, sign } from 'node:crypto';

import { blake2b } from '@noble/hashes/blake2.js';
import { bytesToHex } from '@noble/hashes/utils.js';
import { bech32 } from '@scure/base';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { ownershipMessage } from '@/features/profile/lib/ownership-message';
import type { OwnershipClaim } from '@/features/profile/types';

import { POST } from './route';

const NOW = '2026-12-30T12:00:00.000Z';
const PROFILE = 'stake1u9ylzsgxaa6xctf4juup682ar3juj85n8tx3hthnljg47zctvm3rc';

const koios = vi.fn();

const { publicKey, privateKey } = generateKeyPairSync('ed25519');
const otherKey = generateKeyPairSync('ed25519');

const rawKey = (key: KeyObject) => new Uint8Array(Buffer.from(key.export({ format: 'jwk' }).x!, 'base64url'));
const idOf = (prefix: string, header: number[]) =>
  bech32.encode(
    prefix,
    bech32.toWords(Uint8Array.of(...header, ...blake2b(rawKey(publicKey), { dkLen: 28 }))),
    200,
  );

const POOL = idOf('pool', []);
const COMMITTEE = idOf('cc_hot', [0x02]);
const COMMITTEE_SCRIPT = idOf('cc_hot', [0x03]);

const poolClaim: OwnershipClaim = { subject: 'SPO', id: POOL, profileId: PROFILE, issuedAt: NOW };

const prove = (claim: OwnershipClaim, { signer = { publicKey, privateKey }, signed = claim } = {}) => ({
  ...claim,
  signature: sign(null, Buffer.from(ownershipMessage(signed)), signer.privateKey).toString('hex'),
  publicKey: bytesToHex(rawKey(signer.publicKey)),
});

const post = (body: unknown) =>
  POST(
    new Request('https://govcircle.test/api/ownership-proofs', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  );
const verdict = async (body: unknown) => (await (await post(body)).json()).verdict;

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(NOW), toFake: ['Date'] });
  koios.mockReset().mockImplementation(async () => Response.json([{ pool_status: 'registered' }]));
  vi.stubGlobal('fetch', koios);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('verifies the operator of a registered pool', async () => {
  expect(await verdict(prove(poolClaim))).toBe('verified');
});

it('refuses a pool that is not registered', async () => {
  koios.mockImplementation(async () => Response.json([{ pool_status: 'retired' }]));
  expect(await verdict(prove(poolClaim))).toBe('not-on-chain');
});

it('verifies a sitting committee member and nobody else', async () => {
  const members = [{ status: 'authorized', cc_hot_id: COMMITTEE }];
  koios.mockImplementation(async () => Response.json([{ members }]));
  expect(await verdict(prove({ ...poolClaim, subject: 'CC', id: COMMITTEE }))).toBe('verified');
  members[0]!.status = 'resigned';
  expect(await verdict(prove({ ...poolClaim, subject: 'CC', id: COMMITTEE }))).toBe('not-on-chain');
  expect(await verdict(prove({ ...poolClaim, subject: 'CC', id: COMMITTEE_SCRIPT }))).toBe('wrong-key');
});

it.each([
  ['a signature by another key', prove(poolClaim, { signer: otherKey }), 'wrong-key'],
  [
    'a signature made for another profile',
    prove(poolClaim, { signed: { ...poolClaim, profileId: 'stake1other' } }),
    'invalid-signature',
  ],
  ['an old signature', prove({ ...poolClaim, issuedAt: '2026-12-29T11:59:59.000Z' }), 'expired'],
  ['a signature from the future', prove({ ...poolClaim, issuedAt: '2026-12-30T12:06:00.000Z' }), 'expired'],
  [
    'an account with a malformed wallet signature',
    { ...poolClaim, subject: 'Account', id: PROFILE, signature: '80', publicKey: 'a0', walletName: 'Lace' },
    'invalid-signature',
  ],
])('refuses %s without asking the chain', async (_, body, expected) => {
  expect(await verdict(body)).toBe(expected);
  expect(koios).not.toHaveBeenCalled();
});

it('refuses malformed requests', async () => {
  const proof = prove(poolClaim);
  for (const body of [
    { ...proof, id: 'pool1abc' },
    { ...proof, subject: 'DRep' },
    { ...proof, issuedAt: 'today' },
    { ...proof, publicKey: 'zz'.repeat(32) },
    { ...proof, secretKey: 'extra' },
  ]) {
    expect((await post(body)).status).toBe(400);
  }
});
