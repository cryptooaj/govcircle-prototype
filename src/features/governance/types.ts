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
  isDrepRegistered: boolean;
  isDrepActive: boolean;
  /** Lovelace delegated to this DRep. A string, because JSON has no big integers. */
  drepVotingPower: string;
}
