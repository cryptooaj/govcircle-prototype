import { getVoteReason, voteReasonLookupSchema } from '@/features/actors/server/vote-reason';
import { answer, jsonEndpoint } from '@/lib/http/json-endpoint';

/** Reads why someone voted as they did. */
export const POST = jsonEndpoint(voteReasonLookupSchema, async (lookup) =>
  answer({ reason: await getVoteReason(lookup) }),
);
