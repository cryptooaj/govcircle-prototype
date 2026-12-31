import type { VoteChoice } from '@/features/voting/types';

import type { RecordItem } from '../types';

/** What someone did with a proposal. */
export type RecordChoice = VoteChoice | 'None';

export const RECORD_CHOICES: RecordChoice[] = ['Yes', 'No', 'Abstain', 'None'];

export const CHOICE_LABELS: Record<RecordChoice, string> = {
  Yes: 'Yes',
  No: 'No',
  Abstain: 'Abstained',
  None: 'Did not vote',
};

export const choiceOf = ({ cast }: Pick<RecordItem, 'cast'>): RecordChoice => cast?.vote ?? 'None';

export const titleOf = ({ title }: Pick<RecordItem, 'title'>) => title ?? 'Proposal without a readable title';

export const countChoices = (record: RecordItem[]): Record<RecordChoice, number> => {
  const counts = { Yes: 0, No: 0, Abstain: 0, None: 0 };
  for (const item of record) counts[choiceOf(item)] += 1;
  return counts;
};
