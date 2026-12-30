import type { Address } from '@emurgo/cardano-serialization-lib-nodejs';
import {
  BaseAddress,
  BigNum,
  Credential,
  FixedTransaction,
  PrivateKey,
  TransactionHash,
  TransactionInput,
  TransactionOutput,
  TransactionUnspentOutput,
  Value,
} from '@emurgo/cardano-serialization-lib-nodejs';
import { describe, expect, it } from 'vitest';

import { drepIdFromPublicKey } from '@/lib/cardano/addresses';

import type { VoteChoice } from '../types';

import { buildVoteTransaction, type FeeRules, NotEnoughAdaError } from './vote-transaction';

const paymentKey = PrivateKey.generate_ed25519();
const stakeKey = PrivateKey.generate_ed25519();
const drepKey = PrivateKey.generate_ed25519();

const credential = (key: PrivateKey) => Credential.from_keyhash(key.to_public().hash());
const addressOn = (networkId: number) =>
  BaseAddress.new(networkId, credential(paymentKey), credential(stakeKey)).to_address();
const TEST_ADDRESS = addressOn(0);

/** The rules of preprod in December 2026. */
const RULES: FeeRules = {
  min_fee_a: 44,
  min_fee_b: 155_381,
  max_tx_size: 16_384,
  max_val_size: 5_000,
  coins_per_utxo_size: '4310',
  key_deposit: '2000000',
  pool_deposit: '500000000',
};

const PROPOSAL_HASH = '78ecd63f9bd8f5ba696186374176514eecde6ef9a72d2912f352a93d03a02eef';

const utxo = (lovelace: number, index = 0, address: Address = TEST_ADDRESS) =>
  TransactionUnspentOutput.new(
    TransactionInput.new(TransactionHash.from_hex('ab'.repeat(32)), index),
    TransactionOutput.new(address, Value.new(BigNum.from_str(String(lovelace)))),
  ).to_hex();

const build = (utxos: string[], vote: VoteChoice = 'Yes') =>
  buildVoteTransaction({
    network: 'preprod',
    drepId: drepIdFromPublicKey(Buffer.from(drepKey.to_public().as_bytes()).toString('hex')),
    vote,
    utxos,
    changeAddress: TEST_ADDRESS.to_hex(),
    transactionHash: PROPOSAL_HASH,
    index: 0,
    rules: RULES,
    lastSlot: 1_000,
  });

describe('buildVoteTransaction', () => {
  it.each(['Yes', 'No', 'Abstain'] as const)('casts the vote %s and does nothing else', (vote) => {
    const { body, fee } = build([utxo(3_000_000), utxo(9_000_000, 1)], vote);
    const transaction = FixedTransaction.from_hex(`84${body}a0f5f6`).body();

    const content = transaction.to_js_value();
    const votes = content.voting_procedures!;
    expect(votes).toHaveLength(1);
    expect(votes[0]!.voter).toEqual({ DRep: { Key: drepKey.to_public().hash().to_hex() } });
    expect(votes[0]!.votes).toEqual([
      {
        action_id: { transaction_id: PROPOSAL_HASH, index: 0 },
        voting_procedure: { vote, anchor: null },
      },
    ]);

    for (const extra of [
      'certs',
      'withdrawals',
      'mint',
      'voting_proposals',
      'donation',
      'collateral',
    ] as const) {
      expect(content[extra] ?? null, extra).toBeNull();
    }
    expect(content.ttl).toBe('1000');

    // Everything but the fee goes back to the visitor.
    const spent = content.inputs.reduce((sum, { index }) => sum + (index === 0 ? 3_000_000 : 9_000_000), 0);
    expect(content.outputs).toHaveLength(1);
    expect(content.outputs[0]!.address).toBe(TEST_ADDRESS.to_bech32());
    expect(Number(content.outputs[0]!.amount.coin) + Number(fee)).toBe(spent);
  });

  it('pays a fee that covers the signatures of the wallet and the DRep', () => {
    const { body, fee } = build([utxo(3_000_000)]);
    const transaction = FixedTransaction.from_hex(`84${body}a0f5f6`);
    transaction.sign_and_add_vkey_signature(paymentKey);
    transaction.sign_and_add_vkey_signature(drepKey);
    const minimum = transaction.to_bytes().length * RULES.min_fee_a + RULES.min_fee_b;
    expect(Number(fee)).toBeGreaterThanOrEqual(minimum);
    expect(Number(fee)).toBeLessThan(minimum + 5_000);
  });

  it('asks for more ADA instead of losing what is left', () => {
    expect(() => build([utxo(1_100_000)])).toThrow(NotEnoughAdaError);
    expect(() => build([utxo(1_100_000), utxo(1_100_000, 1)])).not.toThrow();
  });

  it('never touches money on another network', () => {
    expect(() => build([utxo(9_000_000, 0, addressOn(1))])).toThrow(NotEnoughAdaError);
  });
});
