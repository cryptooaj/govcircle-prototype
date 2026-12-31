import { MAX_TRANSACTION_REQUEST_LENGTH } from '@/features/governance/server/request-fields';
import { voteRequestSchema } from '@/features/voting/server/vote-requests';
import { prepareVote } from '@/features/voting/server/vote-transaction';
import { answer, jsonEndpoint } from '@/lib/http/json-endpoint';

/** Prepares the transaction of a vote. Only the visitor's wallet can sign and send it. */
export const POST = jsonEndpoint(voteRequestSchema, async (request) => answer(await prepareVote(request)), {
  maxBodyLength: MAX_TRANSACTION_REQUEST_LENGTH,
});
