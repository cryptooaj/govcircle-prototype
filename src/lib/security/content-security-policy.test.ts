import { expect, it } from 'vitest';

import { buildContentSecurityPolicy } from './content-security-policy';

it('allows no inline or evaluated code in production', () => {
  const policy = buildContentSecurityPolicy('abc', false);
  expect(policy).toContain("script-src 'self' 'nonce-abc' 'strict-dynamic';");
  expect(policy).not.toMatch(/unsafe-/);
});
