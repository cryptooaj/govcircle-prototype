import 'server-only';

import {
  Address,
  BigNum,
  ChangeConfig,
  CoinSelectionStrategyCIP2,
  Credential,
  Ed25519KeyHash,
  GovernanceActionId,
  LinearFee,
  TransactionBuilder,
  TransactionBuilderConfigBuilder,
  TransactionHash,
  TransactionUnspentOutput,
  TransactionUnspentOutputs,
  VoteKind,
  Voter,
  VotingBuilder,
  VotingProcedure,
} from '@emurgo/cardano-serialization-lib-nodejs';
import { z } from 'zod';

import { getChainTime, isRegisteredDrep } from '@/features/governance/server/governance-service';
import { queryKoios } from '@/features/governance/server/koios-client';
import { type CardanoNetwork, drepKeyHash } from '@/lib/cardano/addresses';

import { canVoteOn } from '../lib/voting-networks';
import type { VoteRequest, VoteTransaction } from '../types';

import { getProposal } from './proposal-repository';

/** The visitor has two hours to sign. After that the network refuses the transaction. */
const VALID_FOR_SLOTS = 7_200;

const NETWORK_IDS: Record<CardanoNetwork, number> = { mainnet: 1, preprod: 0 };

const feeRulesRow = z.object({
  min_fee_a: z.int(),
  min_fee_b: z.int(),
  max_tx_size: z.int(),
  max_val_size: z.int(),
  coins_per_utxo_size: z.string().regex(/^\d+$/),
  key_deposit: z.string().regex(/^\d+$/),
  pool_deposit: z.string().regex(/^\d+$/),
});

export type FeeRules = z.infer<typeof feeRulesRow>;

const number = (value: number | string) => BigNum.from_str(String(value));

export class NotEnoughAdaError extends Error {}

interface VoteTransactionParts extends Pick<
  VoteRequest,
  'network' | 'drepId' | 'vote' | 'utxos' | 'changeAddress'
> {
  transactionHash: string;
  index: number;
  rules: FeeRules;
  lastSlot: number;
}

/** Builds a transaction that casts one vote, pays the fee and gives everything else back. It does nothing more. */
export function buildVoteTransaction(parts: VoteTransactionParts): { body: string; fee: string } {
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

  const votes = VotingBuilder.new();
  votes.add(
    Voter.new_drep_credential(Credential.from_keyhash(Ed25519KeyHash.from_bytes(drepKeyHash(parts.drepId)!))),
    GovernanceActionId.new(TransactionHash.from_hex(parts.transactionHash), parts.index),
    VotingProcedure.new(VoteKind[parts.vote]),
  );

  const builder = TransactionBuilder.new(
    TransactionBuilderConfigBuilder.new()
      .fee_algo(LinearFee.new(number(rules.min_fee_a), number(rules.min_fee_b)))
      .coins_per_utxo_byte(number(rules.coins_per_utxo_size))
      .key_deposit(number(rules.key_deposit))
      .pool_deposit(number(rules.pool_deposit))
      .max_tx_size(rules.max_tx_size)
      .max_value_size(rules.max_val_size)
      // Without this, change that is too small to send would silently be added to the fee.
      .do_not_burn_extra_change(true)
      .build(),
  );
  builder.set_voting_builder(votes);
  builder.set_ttl_bignum(number(parts.lastSlot));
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
  return { body: body.to_hex(), fee: body.fee().to_str() };
}

/** Checks that the vote would count, and prepares the transaction for the wallet to sign. */
export async function prepareVote(request: VoteRequest): Promise<VoteTransaction> {
  const { network, proposalId, drepId } = request;
  if (!canVoteOn(network)) return { state: 'refused', reason: 'voting-disabled' };

  const [proposal, isRegistered, time, [rules]] = await Promise.all([
    getProposal(network, proposalId),
    isRegisteredDrep(network, drepId),
    getChainTime(network),
    queryKoios({ network, endpoint: 'epoch_params', params: { limit: '1' }, row: feeRulesRow }),
  ]);
  if (!rules) throw new Error('Koios returned no protocol parameters');
  if (!proposal?.isOpen) return { state: 'refused', reason: 'proposal-closed' };
  if (!isRegistered) return { state: 'refused', reason: 'drep-not-registered' };

  try {
    const { transactionHash, index } = proposal;
    const lastSlot = time.slot + VALID_FOR_SLOTS;
    return {
      state: 'ready',
      ...buildVoteTransaction({ ...request, transactionHash, index, rules, lastSlot }),
    };
  } catch (error) {
    if (error instanceof NotEnoughAdaError) return { state: 'refused', reason: 'not-enough-ada' };
    throw error;
  }
}
