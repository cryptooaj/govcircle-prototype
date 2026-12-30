import { connectLace, expect, installWallets, mockGovernanceStatus, test } from './fixtures';

test('connects, survives a refusal and a reload, and disconnects', async ({ page }) => {
  await installWallets(page);
  await mockGovernanceStatus(page);
  await page.goto('/wallet');

  await page.getByRole('main').getByRole('button', { name: 'Connect wallet' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Eternl' }).click();
  await expect(page.getByRole('dialog').getByRole('alert')).toContainText('Eternl did not approve');
  await page.getByRole('dialog').getByRole('button', { name: 'Lace' }).click();

  await expect(page.getByText('9,876.54')).toBeVisible();
  await expect(page.getByText('You are represented by a DRep')).toBeVisible();
  await expect(page.getByText('Yes, active, with 89,092,088.00 ADA')).toBeVisible();

  await page.getByLabel('Display name').fill('Sara');
  await page.getByRole('button', { name: 'Save name' }).click();
  await page.reload();
  await expect(page.getByRole('link', { name: 'Open wallet page for Sara' })).toBeVisible();

  await page.getByRole('button', { name: 'Disconnect' }).click();
  await expect(page.getByText('No wallet connected')).toBeVisible();
});

test('a failed chain lookup keeps the wallet connected', async ({ page, pageErrors }) => {
  await installWallets(page);
  await page.route('**/api/governance-status', (route) => route.fulfill({ status: 502, json: {} }));
  await page.goto('/wallet');
  await connectLace(page);
  await expect(page.getByText('the chain lookup did not answer')).toBeVisible();
  await expect(page.getByText('9,876.54')).toBeVisible();
  // The browser logs the failed request itself.
  expect(pageErrors.splice(0)).toHaveLength(1);
});

test('offers wallets to install and a demo account when there is none', async ({ page }) => {
  await page.goto('/wallet');
  await page.getByRole('main').getByRole('button', { name: 'Connect wallet' }).click();
  await expect(page.getByText('No Cardano wallet found')).toBeVisible({ timeout: 8_000 });
  await page.getByRole('button', { name: 'Look around with a demo account' }).click();
  await expect(page.getByText('made-up figures')).toBeVisible();
});
