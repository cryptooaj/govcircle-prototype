import { z } from 'zod';

import { issueChallengeCode } from '@/features/sign-in/server/wallet-challenge';
import { answer, jsonEndpoint } from '@/lib/http/json-endpoint';

/** Gives the browser a one-time code for its wallet to sign. */
export const POST = jsonEndpoint(z.strictObject({}), async () =>
  answer({ code: await issueChallengeCode() }),
);
