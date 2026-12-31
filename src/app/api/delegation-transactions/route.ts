import { delegationRequestSchema } from '@/features/delegation/server/delegation-request';
import { prepareDelegation } from '@/features/delegation/server/delegation-transaction';
import { MAX_TRANSACTION_REQUEST_LENGTH } from '@/features/governance/server/request-fields';
import { answer, jsonEndpoint } from '@/lib/http/json-endpoint';

/** Prepares the transaction of a delegation. Only the visitor's wallet can sign and send it. */
export const POST = jsonEndpoint(
  delegationRequestSchema,
  async (request) => answer(await prepareDelegation(request)),
  { maxBodyLength: MAX_TRANSACTION_REQUEST_LENGTH },
);
