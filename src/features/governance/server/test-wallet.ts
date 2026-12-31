import type { Address } from '@emurgo/cardano-serialization-lib-nodejs';
import {
  BaseAddress,
  BigNum,
  Credential,
  FixedTransaction,
  PrivateKey,
  RewardAddress,
  TransactionHash,
  TransactionInput,
  TransactionOutput,
  TransactionUnspentOutput,
  Value,
} from '@emurgo/cardano-serialization-lib-nodejs';

import type { FeeRules } from './wallet-transaction';

/** A made-up wallet for the tests that read transactions back. */

export const paymentKey = PrivateKey.generate_ed25519();
export const stakeKey = PrivateKey.generate_ed25519();

const credential = (key: PrivateKey) => Credential.from_keyhash(key.to_public().hash());

export const addressOn = (networkId: number) =>
  BaseAddress.new(networkId, credential(paymentKey), credential(stakeKey)).to_address();

export const TEST_ADDRESS = addressOn(0);

export const stakeAddressOn = (networkId: number) =>
  RewardAddress.new(networkId, credential(stakeKey)).to_address().to_bech32();

/** The rules of preprod in December 2026. */
export const RULES: FeeRules = {
  min_fee_a: 44,
  min_fee_b: 155_381,
  max_tx_size: 16_384,
  max_val_size: 5_000,
  coins_per_utxo_size: '4310',
  key_deposit: '2000000',
  pool_deposit: '500000000',
};

export const utxo = (lovelace: number, index = 0, address: Address = TEST_ADDRESS) =>
  TransactionUnspentOutput.new(
    TransactionInput.new(TransactionHash.from_hex('ab'.repeat(32)), index),
    TransactionOutput.new(address, Value.new(BigNum.from_str(String(lovelace)))),
  ).to_hex();

/** Puts a body into a transaction the way the browser does. */
export const readTransaction = (body: string) => FixedTransaction.from_hex(`84${body}a0f5f6`);

/** Everything that a transaction can do besides moving ADA. */
export const EXTRAS = [
  'certs',
  'voting_procedures',
  'withdrawals',
  'mint',
  'voting_proposals',
  'donation',
  'collateral',
] as const;

/** The smallest fee that the network accepts for a transaction with the signatures of these keys. */
export function minimumFee(body: string, keys: PrivateKey[]): number {
  const transaction = readTransaction(body);
  for (const key of keys) transaction.sign_and_add_vkey_signature(key);
  return transaction.to_bytes().length * RULES.min_fee_a + RULES.min_fee_b;
}
