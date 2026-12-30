import {
  connectLace,
  expect,
  installWallets,
  mockGovernanceStatus,
  switchLaceAccount,
  test,
} from './fixtures';

test('connects, survives a refusal and a reload, and disconnects', async ({ page }) => {
  await installWallets(page);
  await mockGovernanceStatus(page);
  await page.goto('/profile');

  await page.getByRole('main').getByRole('button', { name: 'Connect wallet' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Eternl' }).click();
  await expect(page.getByRole('dialog').getByRole('alert')).toContainText('Eternl did not approve');
  await page.getByRole('dialog').getByRole('button', { name: 'Lace' }).click();

  await expect(page.getByText('9,876.54')).toBeVisible();
  await expect(page.getByText('You are represented by a DRep')).toBeVisible();
  await expect(page.getByText('Delegated representative')).toBeVisible();

  await page.getByLabel('Display name').fill('Sara');
  await page.getByRole('button', { name: 'Save name' }).click();
  await page.reload();
  await expect(page.getByRole('link', { name: 'Open profile of Sara' })).toBeVisible();

  await page.getByRole('button', { name: 'Disconnect' }).click();
  await expect(page.getByRole('button', { name: 'Connect wallet' }).first()).toBeVisible();
});

test('a failed chain lookup keeps the wallet connected', async ({ page, pageErrors }) => {
  await installWallets(page);
  await page.route('**/api/governance-status', (route) => route.fulfill({ status: 502, json: {} }));
  await page.goto('/profile');
  await connectLace(page);
  await expect(page.getByText('the chain lookup did not answer')).toBeVisible();
  await expect(page.getByText('9,876.54')).toBeVisible();
  // The browser logs the failed request itself.
  expect(pageErrors.splice(0)).toHaveLength(1);
});

test('offers wallets to install and a demo account when there is none', async ({ page }) => {
  await page.goto('/profile');
  await page.getByRole('main').getByRole('button', { name: 'Connect wallet' }).click();
  await expect(page.getByText('No Cardano wallet found')).toBeVisible({ timeout: 8_000 });
  await page.getByRole('button', { name: 'Look around with a demo account' }).click();
  await expect(page.getByText('made-up figures')).toBeVisible();
});

test('gathers two accounts into one person after real signatures', async ({ page }) => {
  await installWallets(page);
  await mockGovernanceStatus(page);
  await page.goto('/profile');
  await connectLace(page);
  await page.getByLabel('Display name').fill('Sara');
  await page.getByRole('button', { name: 'Save name' }).click();
  await page.getByRole('button', { name: 'Prove it is yours and add it' }).click();
  await expect(page.getByText('main account')).toBeVisible();

  await switchLaceAccount(page, 1);
  await page.getByRole('button', { name: 'Add another wallet' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Lace' }).click();
  await expect(page.getByRole('link', { name: 'Open profile of Lace user' })).toBeVisible();
  await page.getByRole('button', { name: 'Prove it is yours and add it' }).click();
  await expect(page.getByLabel('Proven')).toHaveCount(2);
  await expect(page.getByRole('link', { name: 'Open profile of Sara' })).toBeVisible();
});

test('walks a pool operator through an offline signature', async ({ page }) => {
  await installWallets(page);
  await mockGovernanceStatus(page);
  await page.goto('/profile');
  await connectLace(page);
  await page.getByRole('button', { name: 'I run a stake pool' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Pool id').fill('pool1$(rm -rf ~)');
  await expect(dialog.getByText('cardano-signer')).toBeHidden();
  await dialog.getByLabel('Pool id').fill('pool1z5uqdk7dzdxaae5633fqfcu2eqzy3a3rgtuvy087fdld7yws0xt');
  await expect(dialog.getByText(/^cardano-signer sign --data "GovCircle ownership proof/)).toBeVisible();

  const output = dialog.getByLabel('What the command printed');
  await output.fill('not a signature');
  await dialog.getByRole('button', { name: 'Check signature' }).click();
  await expect(dialog.getByText('Paste the whole line')).toBeVisible();
  // The real endpoint refuses a signature that nobody made.
  await output.fill(`${'ab'.repeat(64)} ${'cd'.repeat(32)}`);
  await dialog.getByRole('button', { name: 'Check signature' }).click();
  await expect(dialog.getByText('The signature does not fit the message')).toBeVisible();

  await page.route('**/api/ownership-proofs', (route) => route.fulfill({ json: { verdict: 'verified' } }));
  await dialog.getByRole('button', { name: 'Check signature' }).click();
  await expect(page.getByText('Stake pool operator')).toBeVisible();
});

test('shows a chosen picture everywhere', async ({ page }) => {
  await page.goto('/profile');
  await page.getByRole('main').getByRole('button', { name: 'Connect wallet' }).click();
  await page.getByRole('button', { name: 'Look around with a demo account' }).click();
  await page.getByLabel('Change picture').setInputFiles('public/brand/logo.png');
  await expect(page.getByRole('banner').locator('img[src^="data:image/webp"]')).toBeVisible();
});
