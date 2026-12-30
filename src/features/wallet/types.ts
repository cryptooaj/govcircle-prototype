import type { GovernanceStatus } from '@/features/governance/types';
import type { Person } from '@/features/people/types';
import type { CardanoNetwork } from '@/lib/cardano/addresses';
import type { WalletValue } from '@/lib/cardano/wallet-value';

export interface InstalledWallet {
  /** Its key in `window.cardano`. */
  id: string;
  name: string;
  icon?: string;
}

export interface WalletAccount {
  walletId: string;
  walletName: string;
  walletIcon?: string;
  /** Wallets report every test network the same way. It is looked up as preprod. */
  network: CardanoNetwork;
  address: string;
  stakeAddress: string;
  balance: WalletValue;
  /** Null when the wallet does not offer CIP-95. */
  drepId: string | null;
}

/** How the connected visitor appears to others. */
export interface WalletProfile extends Person {
  /** The stake address. Names can be chosen freely, so they never identify anyone. */
  id: string;
}

export type GovernanceLookup =
  { state: 'loading' } | { state: 'unavailable' } | { state: 'ready'; status: GovernanceStatus };
