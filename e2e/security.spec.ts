import { expect, test } from './fixtures';

test('pages carry a strict policy with a fresh nonce', async ({ request }) => {
  const policies = await Promise.all(
    [1, 2].map(async () => (await request.get('/')).headers()['content-security-policy']!),
  );
  for (const policy of policies) {
    expect(policy).not.toContain('unsafe-');
    expect(policy).toContain("object-src 'none'");
    expect(policy).toContain('frame-ancestors');
  }
  expect(policies[0]).not.toBe(policies[1]);
});

test('every response carries the security headers', async ({ request }) => {
  for (const path of ['/', '/icon.svg', '/api/governance-status']) {
    const headers = (await request.get(path)).headers();
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['strict-transport-security']).toContain('max-age=');
    expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
    expect(headers['x-powered-by']).toBeUndefined();
  }
});

test('injected inline scripts do not run', async ({ page, pageErrors }) => {
  await page.goto('/');
  await page.evaluate(() => {
    const element = document.createElement('div');
    element.innerHTML = '<img src="/missing" onerror="window.injected = true">';
    document.body.append(element);
  });
  await expect.poll(() => pageErrors.some((error) => error.includes('Content Security Policy'))).toBe(true);
  expect(await page.evaluate(() => 'injected' in window)).toBe(false);
  pageErrors.length = 0;
});

for (const url of [
  '/api/governance-status',
  '/api/ownership-proofs',
  '/api/drep-votes',
  '/api/vote-reasons',
  '/api/vote-transactions',
  '/api/delegation-transactions',
  '/api/sign-in/google',
  '/api/sign-in-challenges',
  '/api/sign-out',
  '/api/unlinked-accounts',
]) {
  test(`${url} refuses bad requests and other methods`, async ({ request }) => {
    const data = { network: 'mainnet', stakeAddress: 'stake1abc', drepId: null };
    const headers = { 'sec-fetch-site': 'cross-site' };
    expect((await request.post(url, { data })).status()).toBe(400);
    expect((await request.post(url, { data, headers })).status()).toBe(403);
    expect((await request.post(url, { data: { ...data, extra: 'x'.repeat(250_000) } })).status()).toBe(413);
    expect((await request.get(url)).status()).toBe(405);
  });
}
