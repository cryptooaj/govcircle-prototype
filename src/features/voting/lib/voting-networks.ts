import type { CardanoNetwork } from '@/lib/cardano/addresses';

/**
 * Where GovCircle prepares votes. Mainnet joins once voting has been tried with real wallets on the test network.
 * The server checks this too.
 */
const VOTING_NETWORKS: CardanoNetwork[] = ['preprod'];

export const canVoteOn = (network: CardanoNetwork) => VOTING_NETWORKS.includes(network);
