import { z } from 'zod';

import { isReturnPath } from '@/features/sign-in/lib/return-path';
import { isGoogleAvailable } from '@/features/sign-in/server/google-settings';
import { startGoogleSignIn } from '@/features/sign-in/server/google-sign-in';
import { answer, jsonEndpoint } from '@/lib/http/json-endpoint';

const requestSchema = z.strictObject({ returnTo: z.string().max(500).refine(isReturnPath) });

/** Starts a sign-in. A page asks for the address and opens it, because the policy lets no form leave the site. */
export const POST = jsonEndpoint(requestSchema, async ({ returnTo }) => {
  if (!(await isGoogleAvailable())) return answer({ error: 'Google sign-in is not available here.' }, 404);
  return answer({ url: (await startGoogleSignIn(returnTo)).href });
});
