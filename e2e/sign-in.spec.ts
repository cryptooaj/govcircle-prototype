import type { Page } from '@playwright/test';

import {
  connectLace,
  expect,
  installWallets,
  mockGovernanceStatus,
  switchLaceAccount,
  test,
} from './fixtures';

const CALLBACK = '/api/sign-in/google/callback';

/** Goes to the stub that stands in for Google and picks an answer there. */
async function answerAtGoogle(page: Page, choice: string) {
  await page.getByRole('button', { name: 'Continue with Google' }).click();
  await page.getByRole('link', { name: choice, exact: true }).click();
}

test('signs in with Google, comes back to the same page, and signs out', async ({ page, context }) => {
  await page.goto('/cardano/proposals?network=preprod');
  await page.getByRole('banner').getByRole('button', { name: 'Sign in' }).click();
  await answerAtGoogle(page, 'Sara');
  await expect(page).toHaveURL('/cardano/proposals?network=preprod');

  await page.getByRole('banner').getByRole('link', { name: 'Profile' }).last().click();
  await expect(page.getByText('sara@example.com')).toBeVisible();

  const session = (await context.cookies()).find(({ name }) => name === '__Host-session')!;
  expect(session).toMatchObject({ httpOnly: true, secure: true, sameSite: 'Lax', path: '/' });
  expect((await context.cookies()).some(({ name }) => name === '__Host-google-attempt')).toBe(false);

  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page.getByRole('button', { name: 'Continue with Google' })).toBeVisible();
  await page.reload();
  await expect(page.getByText('sara@example.com')).toBeHidden();
});

test('asks Google for the least, with a proof key and one-time values', async ({ page }) => {
  await page.goto('/profile');
  await page.getByRole('button', { name: 'Continue with Google' }).click();
  await expect(page.getByRole('link', { name: 'Cancel' })).toBeVisible();
  const query = Object.fromEntries(new URL(page.url()).searchParams);
  expect(query).toMatchObject({
    response_type: 'code',
    scope: 'openid email',
    code_challenge_method: 'S256',
    redirect_uri: `http://localhost:3100${CALLBACK}`,
  });
  expect(query.state!.length).toBeGreaterThan(40);
  expect(query.nonce!.length).toBeGreaterThan(40);
  expect(JSON.stringify(query)).not.toContain('test-secret');
});

test('says so when the visitor changes their mind at Google', async ({ page }) => {
  await page.goto('/profile');
  await answerAtGoogle(page, 'Cancel');
  await expect(page.getByText('You did not sign in with Google')).toBeVisible();
});

for (const attack of ['Wrong nonce', 'Wrong audience', 'Forged signature', 'Wrong state']) {
  test(`refuses an answer with this fault: ${attack}`, async ({ page, context }) => {
    await page.goto('/profile');
    await answerAtGoogle(page, attack);
    await expect(page.getByText('The sign-in with Google did not work')).toBeVisible();
    expect((await context.cookies()).some(({ name }) => name === '__Host-session')).toBe(false);
  });
}

test('refuses an answer in a browser that did not ask for it', async ({ page, browser }) => {
  await page.goto('/profile');
  await page.getByRole('button', { name: 'Continue with Google' }).click();
  const answer = await page.getByRole('link', { name: 'Sara' }).getAttribute('href');

  const victim = await browser.newContext();
  const response = await victim.request.get(answer!, { maxRedirects: 0 });
  expect(response.headers().location).toContain('/profile?signIn=failed');
  expect(await victim.cookies()).toEqual([]);
  await victim.close();
});

test('never returns the visitor to another site', async ({ request }) => {
  for (const returnTo of ['https://example.com/', '//example.com/', '/\\example.com/']) {
    expect((await request.post('/api/sign-in/google', { data: { returnTo } })).status()).toBe(400);
  }
});

test('remembers proven wallets, and accepts each signature once', async ({ page }) => {
  await installWallets(page);
  await mockGovernanceStatus(page);
  await page.goto('/profile');
  await connectLace(page);

  const proof = page.waitForRequest('**/api/ownership-proofs');
  await page.getByRole('button', { name: 'Prove it is yours and add it' }).click();
  await expect(page.getByText('main account')).toBeVisible();
  await expect(page.getByText('This browser remembers your accounts')).toBeVisible();
  await page.reload();
  await expect(page.getByText('main account')).toBeVisible();

  // The code is spent, so the same signature signs nobody in again.
  const replay = await page.request.post('/api/ownership-proofs', { data: (await proof).postDataJSON() });
  expect(await replay.json()).toEqual({ verdict: 'invalid-signature', isRemembered: false });

  await switchLaceAccount(page, 1);
  await page.getByRole('button', { name: 'Add another wallet' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Lace' }).click();
  await page.getByRole('button', { name: 'Prove it is yours and add it' }).click();
  await expect(page.getByLabel('Proven')).toHaveCount(2);
  await page.getByRole('button', { name: /^Remove Lace/ }).click();
  await expect(page.getByLabel('Proven')).toHaveCount(1);
  await page.reload();
  await expect(page.getByLabel('Proven')).toHaveCount(1);
});

test('keeps the wallets of one Google account away from another', async ({ page }) => {
  await installWallets(page);
  await mockGovernanceStatus(page);
  await page.goto('/profile');
  await answerAtGoogle(page, 'Sara');
  await expect(page.getByText('sara@example.com')).toBeVisible();
  await page.getByRole('main').getByRole('button', { name: 'Connect wallet' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Lace' }).click();
  await page.getByRole('button', { name: 'Prove it is yours and add it' }).click();
  await expect(page.getByText('main account')).toBeVisible();

  // Someone else signs in from another tab of this browser.
  const { url } = await (
    await page.request.post('/api/sign-in/google', { data: { returnTo: '/profile' } })
  ).json();
  await page.goto(url as string);
  await page.getByRole('link', { name: 'Ben' }).click();
  await expect(page.getByText('ben@example.com')).toBeVisible();
  await expect(page.getByText('main account')).toBeHidden();
});
