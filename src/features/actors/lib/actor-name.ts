import { shorten } from '@/lib/cardano/format';

import type { ActorSummary } from '../types';

/** What to call an actor, also when they published no name. */
export const actorName = ({ name, ticker, id }: Pick<ActorSummary, 'name' | 'ticker' | 'id'>) =>
  name ?? ticker ?? shorten(id);
