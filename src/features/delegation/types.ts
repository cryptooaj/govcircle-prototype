import type { DelegationChoice, TransactionAnswer, WalletFunds } from '@/features/governance/types';
import type { CardanoNetwork } from '@/lib/cardano/addresses';

/** A registered DRep who still votes. */
export interface Representative extends DelegationChoice {
  /** Lovelace. A string, because JSON has no big integers. */
  power: string;
  people: number;
}

export interface DelegationRequest extends WalletFunds {
  network: CardanoNetwork;
  stakeAddress: string;
  /** The id of a `DelegationChoice`. */
  choice: string;
}

export type DelegationRefusal = 'delegation-disabled' | 'drep-not-registered';

export type DelegationAnswer = TransactionAnswer<DelegationRefusal>;
