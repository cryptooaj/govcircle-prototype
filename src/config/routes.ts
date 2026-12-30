import type { Route } from 'next';

import type { CardanoNetwork } from '@/lib/cardano/addresses';

export const HOME_ROUTE: Route = '/';
export const PROFILE_ROUTE: Route = '/profile';

/** Mainnet is the default, so only the test network is spelled out. */
const networkQuery = (network: CardanoNetwork) => (network === 'preprod' ? '?network=preprod' : '');

/** The addresses of one community, such as `/cardano/opinions`. The only place that spells them out. */
export function communityRoutes(communityId: string) {
  const overview = `/${communityId}` as Route;
  const at = (path: string) => `${overview}/${path}` as Route;
  return {
    overview,
    constitution: at('constitution'),
    version: (version: number) => at(`constitution/${version}`),
    changes: at('changes'),
    changesIn: (version: number) => at(`changes?version=${version}`),
    proposals: (network: CardanoNetwork = 'mainnet') => at(`proposals${networkQuery(network)}`),
    proposal: (proposalId: string, network: CardanoNetwork) =>
      at(`proposals/${proposalId}${networkQuery(network)}`),
    opinions: at('opinions'),
    newOpinion: at('opinions/new'),
    opinion: (opinionId: string) => at(`opinions/${opinionId}`),
  };
}
