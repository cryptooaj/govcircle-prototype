import 'server-only';

import {
  Address,
  BigNum,
  ChangeConfig,
  CoinSelectionStrategyCIP2,
  LinearFee,
  TransactionBuilder,
  TransactionBuilderConfigBuilder,
  TransactionUnspentOutput,
  TransactionUnspentOutputs,
} from '@emurgo/cardano-serialization-lib-nodejs';
import { z } from 'zod';

import type { CardanoNetwork } from '@/lib/cardano/addresses';

import type { PreparedTransaction, TransactionAnswer, WalletFunds } from '../types';

import { getChainTime } from './governance-service';
import { queryKoios } from './koios-client';

/** The visitor has two hours to sign. After that the network refuses the transaction. */
const VALID_FOR_SLOTS = 7_200;

const NETWORK_IDS: Record<CardanoNetwork, number> = { mainnet: 1, preprod: 0 };

const lovelace = z.string().regex(/^\d+$/);

const feeRulesRow = z.object({
  min_fee_a: z.int(),
  min_fee_b: z.int(),
  max_tx_size: z.int(),
  max_val_size: z.int(),
  coins_per_utxo_size: lovelace,
  key_deposit: lovelace,
  pool_deposit: lovelace,
});

export type FeeRules = z.infer<typeof feeRulesRow>;

/** What the network asks of a transaction that is sent now. */
export interface TransactionTerms {
  rules: FeeRules;
  /** The transaction is refused after this slot. */
  lastSlot: number;
}

export async function getTransactionTerms(network: CardanoNetwork): Promise<TransactionTerms> {
  const [time, [rules]] = await Promise.all([
    getChainTime(network),
    queryKoios({ network, endpoint: 'epoch_params', params: { limit: '1' }, row: feeRulesRow }),
  ]);
  if (!rules) throw new Error('Koios returned no protocol parameters');
  return { rules, lastSlot: time.slot + VALID_FOR_SLOTS };
}

export const toBigNum = (value: number | string) => BigNum.from_str(String(value));

export class NotEnoughAdaError extends Error {}

interface WalletTransactionParts extends WalletFunds, TransactionTerms {
  network: CardanoNetwork;
  /** Adds the one thing that the transaction is for. */
  addContent: (builder: TransactionBuilder) => void;
}

/** Builds a transaction that holds the given content, pays the fee and gives everything else back. */
export function buildWalletTransaction(parts: WalletTransactionParts): PreparedTransaction {
  const { rules, network } = parts;
  const changeAddress = Address.from_hex(parts.changeAddress);

  const funds = TransactionUnspentOutputs.new();
  for (const hex of parts.utxos) {
    const utxo = TransactionUnspentOutput.from_hex(hex);
    const address = utxo.output().address();
    // Outputs that belong to a script or hold one need more than a signature, or a higher fee.
    const isPlain = address.payment_cred()?.to_keyhash() && !utxo.output().has_script_ref();
    if (isPlain && address.network_id() === NETWORK_IDS[network]) funds.add(utxo);
  }
  if (changeAddress.network_id() !== NETWORK_IDS[network])
    throw new Error('The address is on another network');
  if (funds.len() === 0) throw new NotEnoughAdaError();

  const builder = TransactionBuilder.new(
    TransactionBuilderConfigBuilder.new()
      .fee_algo(LinearFee.new(toBigNum(rules.min_fee_a), toBigNum(rules.min_fee_b)))
      .coins_per_utxo_byte(toBigNum(rules.coins_per_utxo_size))
      .key_deposit(toBigNum(rules.key_deposit))
      .pool_deposit(toBigNum(rules.pool_deposit))
      .max_tx_size(rules.max_tx_size)
      .max_value_size(rules.max_val_size)
      // Without this, change that is too small to send would silently be added to the fee.
      .do_not_burn_extra_change(true)
      .build(),
  );
  parts.addContent(builder);
  builder.set_ttl_bignum(toBigNum(parts.lastSlot));
  try {
    builder.add_inputs_from_and_change(
      funds,
      CoinSelectionStrategyCIP2.LargestFirstMultiAsset,
      ChangeConfig.new(changeAddress),
    );
  } catch (error) {
    throw new NotEnoughAdaError('The outputs do not cover the fee', { cause: error });
  }

  const body = builder.build();
  return { body: body.to_hex(), fee: body.fee().to_str(), deposit: builder.get_deposit().to_str() };
}

/** Turns a prepared transaction, or a wallet with too little ADA, into an answer for the visitor. */
export function answerWithTransaction(build: () => PreparedTransaction): TransactionAnswer<never> {
  try {
    return { state: 'ready', ...build() };
  } catch (error) {
    if (error instanceof NotEnoughAdaError) return { state: 'refused', reason: 'not-enough-ada' };
    throw error;
  }
}
