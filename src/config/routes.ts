import type { Route } from 'next';

import type { CardanoNetwork } from '@/lib/cardano/addresses';

export const HOME_ROUTE: Route = '/';
export const PROFILE_ROUTE: Route = '/profile';

/** The lists of the people who decide. */
export const ACTOR_GROUPS = ['dreps', 'pools', 'committee'] as const;
export type ActorGroup = (typeof ACTOR_GROUPS)[number];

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
    delegation: (network: CardanoNetwork = 'mainnet') => at(`delegation${networkQuery(network)}`),
    actors: at('actors'),
    actorGroup: (group: ActorGroup, query = '') => at(`actors/${group}${query}`),
    actor: (group: ActorGroup, actorId: string) => at(`actors/${group}/${actorId}`),
    opinions: at('opinions'),
    newOpinion: at('opinions/new'),
    opinion: (opinionId: string) => at(`opinions/${opinionId}`),
  };
}

/** For pages outside a community that speak of the visitor's wallet, which is always a Cardano wallet. */
export const CARDANO_ROUTES = communityRoutes('cardano');
