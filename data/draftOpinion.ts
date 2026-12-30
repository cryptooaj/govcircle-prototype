import { Opinion } from '../types';

/** The unpublished opinion. Kept in memory only: the prototype has no server. */
export const draftOpinion: Pick<
  Opinion,
  'intent' | 'events' | 'ruleAmendments' | 'constitutionContentAmendments'
> = {
  intent: '',
  events: [],
  ruleAmendments: [],
  constitutionContentAmendments: [],
};
