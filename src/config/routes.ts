import type { Route } from 'next';

export const HOME_ROUTE: Route = '/';
export const PROFILE_ROUTE: Route = '/profile';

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
    opinions: at('opinions'),
    newOpinion: at('opinions/new'),
    opinion: (opinionId: string) => at(`opinions/${opinionId}`),
  };
}
