import { hexToBytes } from '@noble/hashes/utils.js';
import { bech32 } from '@scure/base';
import { describe, expect, it } from 'vitest';

import { ALWAYS_ABSTAIN, ALWAYS_NO_CONFIDENCE } from '@/features/governance/lib/standing-choices';
import {
  addressOn,
  EXTRAS,
  minimumFee,
  paymentKey,
  readTransaction,
  RULES,
  stakeAddressOn,
  stakeKey,
  TEST_ADDRESS,
  utxo,
} from '@/features/governance/server/test-wallet';
import { NotEnoughAdaError } from '@/features/governance/server/wallet-transaction';

import type { DelegationRequest } from '../types';

import { delegationRequestSchema } from './delegation-request';
import { buildDelegationTransaction, prepareDelegation } from './delegation-transaction';

const DREP_HASH = 'cd'.repeat(28);
/** CIP-129: the first byte tells whether a key or a script controls the DRep. */
const drepId = (header: string) => bech32.encode('drep', bech32.toWords(hexToBytes(header + DREP_HASH)));
const KEY_DREP = drepId('22');

const request: DelegationRequest = {
  network: 'preprod',
  stakeAddress: stakeAddressOn(0),
  choice: KEY_DREP,
  utxos: [utxo(9_000_000)],
  changeAddress: TEST_ADDRESS.to_hex(),
};

const build = (changes: Partial<DelegationRequest> & { isStakeRegistered?: boolean } = {}) =>
  buildDelegationTransaction({
    ...request,
    isStakeRegistered: true,
    rules: RULES,
    lastSlot: 1_000,
    ...changes,
  });

const account = { Key: stakeKey.to_public().hash().to_hex() };

describe('buildDelegationTransaction', () => {
  it.each([
    ['a DRep with a key', KEY_DREP, { KeyHash: DREP_HASH }],
    ['a DRep with a script', drepId('23'), { ScriptHash: DREP_HASH }],
    ['abstain', ALWAYS_ABSTAIN, 'AlwaysAbstain'],
    ['no confidence', ALWAYS_NO_CONFIDENCE, 'AlwaysNoConfidence'],
  ])('delegates to %s and does nothing else', (_, choice, drep) => {
    const { body, fee, deposit } = build({ choice });
    const content = readTransaction(body).body().to_js_value();
    expect(content.certs).toEqual([{ VoteDelegation: { stake_credential: account, drep } }]);
    for (const extra of EXTRAS.filter((name) => name !== 'certs')) {
      expect(content[extra] ?? null, extra).toBeNull();
    }
    expect(content.ttl).toBe('1000');
    expect(deposit).toBe('0');

    // Everything but the fee goes back to the visitor.
    expect(content.outputs).toHaveLength(1);
    expect(content.outputs[0]!.address).toBe(TEST_ADDRESS.to_bech32());
    expect(Number(content.outputs[0]!.amount.coin) + Number(fee)).toBe(9_000_000);
  });

  it('registers a new account first, and says what deposit that takes', () => {
    const { body, fee, deposit } = build({ isStakeRegistered: false });
    const content = readTransaction(body).body().to_js_value();
    expect(content.certs).toEqual([
      { StakeRegistration: { stake_credential: account, coin: RULES.key_deposit } },
      { VoteDelegation: { stake_credential: account, drep: { KeyHash: DREP_HASH } } },
    ]);
    expect(deposit).toBe(RULES.key_deposit);
    expect(Number(content.outputs[0]!.amount.coin) + Number(fee) + Number(deposit)).toBe(9_000_000);
  });

  it.each([true, false])('pays a fee that covers both signatures, registered: %s', (isStakeRegistered) => {
    const { body, fee } = build({ isStakeRegistered });
    const minimum = minimumFee(body, [paymentKey, stakeKey]);
    expect(Number(fee)).toBeGreaterThanOrEqual(minimum);
    expect(Number(fee)).toBeLessThan(minimum + 5_000);
  });

  it('asks for more ADA when the deposit does not fit', () => {
    const utxos = [utxo(2_500_000)];
    expect(() => build({ utxos })).not.toThrow();
    expect(() => build({ utxos, isStakeRegistered: false })).toThrow(NotEnoughAdaError);
  });

  it('never touches money on another network', () => {
    expect(() => build({ utxos: [utxo(9_000_000, 0, addressOn(1))] })).toThrow(NotEnoughAdaError);
  });
});

describe('prepareDelegation', () => {
  it('refuses mainnet until the owner opens it', async () => {
    expect(await prepareDelegation({ ...request, network: 'mainnet' })).toEqual({
      state: 'refused',
      reason: 'delegation-disabled',
    });
  });
});

describe('delegationRequestSchema', () => {
  it('accepts a request from a wallet', () => {
    expect(delegationRequestSchema.safeParse(request).success).toBe(true);
    expect(delegationRequestSchema.safeParse({ ...request, choice: ALWAYS_ABSTAIN }).success).toBe(true);
  });
  it.each([
    ['an account on another network', { stakeAddress: stakeAddressOn(1) }],
    ['a pool or any other id', { choice: 'pool1qqqqqdk4zhsjuxxd8jyvwncf5eucfskz0xjjj64fdmlgj735lr9' }],
    ['a made-up choice', { choice: 'drep_always_yes' }],
    ['no money for the fee', { utxos: [] }],
    ['a field that nobody asked for', { recipient: TEST_ADDRESS.to_bech32() }],
  ])('refuses %s', (_, changes) => {
    expect(delegationRequestSchema.safeParse({ ...request, ...changes }).success).toBe(false);
  });
});
