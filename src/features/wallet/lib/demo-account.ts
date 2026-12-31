import { ALWAYS_ABSTAIN } from '@/features/governance/lib/standing-choices';

import type { GovernanceLookup, WalletAccount } from '../types';

const DEMO_WALLET_ID = 'demo';

/** Lets people look around without a wallet. Every figure is made up. */
export const DEMO_ACCOUNT: WalletAccount = {
  walletId: DEMO_WALLET_ID,
  walletName: 'Demo wallet',
  network: 'mainnet',
  address: 'Not a real address',
  stakeAddress: 'Not a real stake address',
  balance: { lovelace: 12_500_000_000n, assetCount: 4 },
  drepId: null,
};

export const DEMO_GOVERNANCE: GovernanceLookup = {
  state: 'ready',
  status: {
    isStakeRegistered: true,
    delegatedDrep: ALWAYS_ABSTAIN,
    delegatedDrepName: null,
    isDrepRegistered: false,
    isDrepActive: false,
    drepVotingPower: '0',
  },
};

export const isDemoAccount = (account: WalletAccount) => account.walletId === DEMO_WALLET_ID;
