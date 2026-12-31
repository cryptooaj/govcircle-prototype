import { ACTOR_GROUPS, type ActorGroup } from '@/config/routes';

import type { ActorRole } from '../types';

export const GROUP_OF_ROLE: Record<ActorRole, ActorGroup> = { DRep: 'dreps', SPO: 'pools', CC: 'committee' };

export const isActorGroup = (value: string): value is ActorGroup =>
  ACTOR_GROUPS.includes(value as ActorGroup);
