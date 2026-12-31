import { PrivateKey } from '@emurgo/cardano-serialization-lib-nodejs';
import { describe, expect, it } from 'vitest';

import {
  addressOn,
  EXTRAS,
  minimumFee,
  paymentKey,
  readTransaction,
  RULES,
  TEST_ADDRESS,
  utxo,
} from '@/features/governance/server/test-wallet';
import { NotEnoughAdaError } from '@/features/governance/server/wallet-transaction';
import { drepIdFromPublicKey } from '@/lib/cardano/addresses';

import type { VoteChoice } from '../types';

import { buildVoteTransaction } from './vote-transaction';

const drepKey = PrivateKey.generate_ed25519();

const PROPOSAL_HASH = '78ecd63f9bd8f5ba696186374176514eecde6ef9a72d2912f352a93d03a02eef';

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
    const { body, fee, deposit } = build([utxo(3_000_000), utxo(9_000_000, 1)], vote);
    const content = readTransaction(body).body().to_js_value();
    const votes = content.voting_procedures!;
    expect(votes).toHaveLength(1);
    expect(votes[0]!.voter).toEqual({ DRep: { Key: drepKey.to_public().hash().to_hex() } });
    expect(votes[0]!.votes).toEqual([
      {
        action_id: { transaction_id: PROPOSAL_HASH, index: 0 },
        voting_procedure: { vote, anchor: null },
      },
    ]);
    for (const extra of EXTRAS.filter((name) => name !== 'voting_procedures')) {
      expect(content[extra] ?? null, extra).toBeNull();
    }
    expect(content.ttl).toBe('1000');
    expect(deposit).toBe('0');

    // Everything but the fee goes back to the visitor.
    const spent = content.inputs.reduce((sum, { index }) => sum + (index === 0 ? 3_000_000 : 9_000_000), 0);
    expect(content.outputs).toHaveLength(1);
    expect(content.outputs[0]!.address).toBe(TEST_ADDRESS.to_bech32());
    expect(Number(content.outputs[0]!.amount.coin) + Number(fee)).toBe(spent);
  });

  it('pays a fee that covers the signatures of the wallet and the DRep', () => {
    const { body, fee } = build([utxo(3_000_000)]);
    const minimum = minimumFee(body, [paymentKey, drepKey]);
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
