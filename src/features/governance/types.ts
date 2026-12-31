import type { CardanoNetwork } from '@/lib/cardano/addresses';

export interface GovernanceStatusRequest {
  network: CardanoNetwork;
  stakeAddress: string;
  /** Null when the wallet shares no DRep key. */
  drepId: string | null;
}

/** What the chain says about a stake address and its DRep key. */
export interface GovernanceStatus {
  isStakeRegistered: boolean;
  /** A DRep id, `drep_always_abstain`, `drep_always_no_confidence`, or null. */
  delegatedDrep: string | null;
  /** Null when the DRep published no name, or when it could not be read. */
  delegatedDrepName: string | null;
  isDrepRegistered: boolean;
  isDrepActive: boolean;
  /** Lovelace delegated to this DRep. A string, because JSON has no big integers. */
  drepVotingPower: string;
}

/** Who or what an ADA holder lets vote for them. */
export interface DelegationChoice {
  /** A DRep id, `drep_always_abstain` or `drep_always_no_confidence`. */
  id: string;
  /** Null when a DRep published none. */
  name: string | null;
}

/** What a wallet offers in order to pay for a transaction. */
export interface WalletFunds {
  /** Unspent outputs that pay the fee, as CIP-30 returns them. */
  utxos: string[];
  /** Hex. Gets back what the fee leaves. */
  changeAddress: string;
}

/** A transaction that only the visitor's wallet can sign and send. */
export interface PreparedTransaction {
  /** Hex. */
  body: string;
  /** Lovelace. */
  fee: string;
  /** Lovelace that the network holds, and returns one day. */
  deposit: string;
}

export type TransactionAnswer<Refusal extends string> =
  ({ state: 'ready' } & PreparedTransaction) | { state: 'refused'; reason: Refusal | 'not-enough-ada' };
