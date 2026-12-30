import 'server-only';

import { summarizeOpinion } from '../lib/summarize-opinion';
import type { Opinion, OpinionSummary } from '../types';

import { sampleOpinions } from './sample-opinions';

/**
 * The only way the app reads opinions. The functions are async because the backend API will replace
 * the sample data here, and nothing that calls them should have to change.
 */
const recentFirst = sampleOpinions.toSorted((a, b) => b.updatedAt.localeCompare(a.updatedAt));

/** Most recently updated first. */
export async function getOpinionSummaries(communityId: string, limit?: number): Promise<OpinionSummary[]> {
  return recentFirst
    .filter((opinion) => opinion.communityId === communityId)
    .slice(0, limit)
    .map(summarizeOpinion);
}

export async function getOpinion(communityId: string, id: string): Promise<Opinion | null> {
  return recentFirst.find((opinion) => opinion.communityId === communityId && opinion.id === id) ?? null;
}
