import { getDrepVote } from '@/features/voting/server/proposal-repository';
import { drepVoteLookupSchema } from '@/features/voting/server/vote-requests';
import { answer, jsonEndpoint } from '@/lib/http/json-endpoint';

/** Looks up how a DRep voted on a proposal. */
export const POST = jsonEndpoint(drepVoteLookupSchema, async ({ network, proposalId, drepId }) =>
  answer({ vote: await getDrepVote(network, proposalId, drepId) }),
);
