import type { CardanoNetwork } from '@/lib/cardano/addresses';

/**
 * Where GovCircle prepares delegations. Mainnet joins once the owner has tried it with a real wallet on the test
 * network and agreed. The server checks this too.
 */
const DELEGATION_NETWORKS: CardanoNetwork[] = ['preprod'];

export const canDelegateOn = (network: CardanoNetwork) => DELEGATION_NETWORKS.includes(network);
