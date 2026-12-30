import type { Opinion, OpinionSummary } from '../types';

export const summarizeOpinion = ({ events, amendments, comments, ...opinion }: Opinion): OpinionSummary => ({
  ...opinion,
  amendmentCount: amendments.length,
  commentCount: comments.length,
});
