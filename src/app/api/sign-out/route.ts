import { z } from 'zod';

import { signOut } from '@/features/sign-in/server/session';
import { answer, jsonEndpoint } from '@/lib/http/json-endpoint';

export const POST = jsonEndpoint(z.strictObject({}), async () => {
  await signOut();
  return answer({});
});
