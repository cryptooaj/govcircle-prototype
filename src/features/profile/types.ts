import type { GovernanceRole, Person } from '@/features/people/types';
import type { CardanoNetwork } from '@/lib/cardano/addresses';

/** The connected visitor, as others see them. */
export interface Viewer extends Person {
  /** The first account of the person. Names can be chosen freely, so they never identify anyone. */
  id: string;
}

/** A Cardano account that the person has proven to control. */
export interface LinkedAccount {
  stakeAddress: string;
  walletName: string;
  network: CardanoNetwork;
  /** Set when the account's key is registered as a DRep. */
  drepRole: GovernanceRole | null;
}

/** Roles that a signature made outside the wallet can prove. A DRep key is in the wallet already. */
export type ProvableRoleType = 'SPO' | 'CC';

export type OwnershipSubject = 'Account' | ProvableRoleType;

/** The claim that a signature confirms. */
export interface OwnershipClaim {
  subject: OwnershipSubject;
  /** A stake address, a pool id or a committee hot id. */
  id: string;
  /** The person that the subject is added to. It keeps a signature from being used for someone else. */
  profileId: string;
  /** ISO 8601. Old signatures are refused. */
  issuedAt: string;
}

export interface OwnershipProof extends OwnershipClaim {
  /** Hex. For an account a COSE_Sign1, otherwise a plain Ed25519 signature. */
  signature: string;
  /** Hex. For an account a COSE_Key, otherwise the plain public key. */
  publicKey: string;
  /** For an account only. It is a label for the person's own list and proves nothing. */
  walletName?: string;
}

export type OwnershipVerdict =
  | 'verified'
  | 'expired'
  | 'invalid-signature'
  | 'wrong-key'
  | 'not-on-chain'
  | 'session-changed'
  | 'too-many-accounts';

export interface OwnershipAnswer {
  verdict: OwnershipVerdict;
  /** True when this browser finds the account again after a reload. */
  isRemembered: boolean;
}
