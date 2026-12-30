import { expect, test } from './fixtures';

test('the contents lead to a part and open what is around it', async ({ page }) => {
  await page.goto('/cardano/constitution/2.3');
  const section = page.locator('main article section:has(> details)').first();
  await section.locator('summary').first().click();
  const nested = section.locator('section').first();
  await expect(nested).toBeHidden();

  await page.goto(`/cardano/constitution/2.3#${await nested.getAttribute('id')}`);
  await expect(nested).toBeInViewport();
});

test('the contents stay in reach on a small screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/cardano/constitution/2.3');
  const button = page.getByRole('button', { name: 'Contents' });
  await expect(button).toBeInViewport();
  await page.mouse.wheel(0, 3000);
  await expect(button).toBeInViewport();

  await button.click();
  const dialog = page.getByRole('dialog', { name: 'Contents' });
  await dialog.getByRole('button', { name: /^Show parts of ARTICLE III/ }).click();
  await dialog.getByRole('link', { name: 'Section 2', exact: false }).first().click();
  await expect(dialog).toBeHidden();
  await expect(page.locator('section:target')).toBeInViewport();
});

test('the versions can be searched and compared', async ({ page }) => {
  await page.goto('/cardano/constitution');
  await page.getByRole('searchbox').fill('epoch 580');
  await expect(page.getByRole('article')).toHaveCount(1);

  await page.goto('/cardano/changes');
  await page.getByRole('link', { name: 'v1 to v2', exact: true }).click();
  await expect(page).toHaveURL('/cardano/changes?version=2');
  await expect(page.getByRole('heading', { name: 'Structure changes' })).toBeVisible();
});

test('a constitution is chosen from the home page', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('link', { name: /Constitution of Iran/ })).toHaveAttribute('target', '_blank');
  await page.getByRole('searchbox').fill('cardano');
  await expect(page.getByRole('article')).toHaveCount(1);
  await page.getByRole('link', { name: 'Cardano', exact: true }).click();
  await expect(page).toHaveURL('/cardano');
  await page.getByRole('navigation', { name: 'Cardano' }).getByRole('link', { name: 'Changes' }).click();
  await expect(page).toHaveURL('/cardano/changes');
});

test('the professional view adds chain details everywhere and survives a reload', async ({ page }) => {
  await page.goto('/cardano/constitution/2.3');
  const hash = page.getByText('Submission transaction');
  await expect(page.getByText('In force since').or(page.getByText('in force since')).first()).toBeVisible();
  await expect(hash).toBeHidden();

  await page.getByRole('button', { name: 'View: General. Change' }).click();
  await page
    .getByRole('dialog')
    .getByRole('button', { name: /^Professional/ })
    .click();
  await expect(hash).toBeVisible();
  await page.reload();
  await expect(hash).toBeVisible();
  await page.goto('/cardano/opinions/op-201');
  await expect(page.getByText('Stake pool operator', { exact: true })).toBeVisible();
});

test('the theme choice survives a reload', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Switch between light and dark theme' }).click();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await page.reload();
  await expect(page.locator('html')).toHaveClass(/dark/);
});

test('the menu works on a small screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Open menu' }).click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Open menu' })).toBeFocused();

  await page.getByRole('button', { name: 'Open menu' }).click();
  const themeToggle = page.getByRole('button', { name: 'Switch between light and dark theme' });
  await expect(themeToggle).toHaveCount(1);
  await themeToggle.click();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await page.getByRole('dialog').getByRole('link', { name: 'Profile' }).click();
  await expect(page).toHaveURL('/profile');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test.describe('unknown addresses', () => {
  for (const path of [
    '/nothing',
    '/iran',
    '/cardano/constitution/9',
    '/cardano/opinions/op-0',
    '/cardano/changes?version=9',
  ]) {
    test(`${path} is not found`, async ({ page, pageErrors }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(404);
      await expect(page.getByRole('heading', { name: 'This page does not exist' })).toBeVisible();
      // The browser logs the 404 itself.
      expect(pageErrors.splice(0)).toHaveLength(1);
    });
  }
});
