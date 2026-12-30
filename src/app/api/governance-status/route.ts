import { getGovernanceStatus } from '@/features/governance/server/governance-service';
import { governanceStatusRequestSchema } from '@/features/governance/server/governance-status-request';
import { answer, jsonEndpoint } from '@/lib/http/json-endpoint';

/** Looks up delegation and DRep status. */
export const POST = jsonEndpoint(governanceStatusRequestSchema, async (request) =>
  answer(await getGovernanceStatus(request)),
);
