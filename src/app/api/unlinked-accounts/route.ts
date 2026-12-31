import { z } from 'zod';

import { forgetAccount } from '@/features/sign-in/server/session';
import { answer, jsonEndpoint } from '@/lib/http/json-endpoint';

/** Takes an account out of the session. */
export const POST = jsonEndpoint(z.strictObject({ stakeAddress: z.string().max(100) }), async (body) => {
  await forgetAccount(body.stakeAddress);
  return answer({});
});
