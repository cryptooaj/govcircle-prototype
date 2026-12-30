import { expect, test } from './fixtures';

test('the contents lead to a part and open what is around it', async ({ page }) => {
  await page.goto('/constitution/2.3');
  const section = page.locator('main article section:has(> details)').first();
  await section.locator('summary').first().click();
  const nested = section.locator('section').first();
  await expect(nested).toBeHidden();

  await page.goto(`/constitution/2.3#${await nested.getAttribute('id')}`);
  await expect(nested).toBeInViewport();
});

test('the versions can be searched and compared', async ({ page }) => {
  await page.goto('/constitution');
  await page.getByRole('searchbox').fill('epoch 580');
  await expect(page.getByRole('article')).toHaveCount(1);

  await page.goto('/changes');
  await page.getByRole('link', { name: 'v1 to v2', exact: true }).click();
  await expect(page).toHaveURL('/changes?version=2');
  await expect(page.getByRole('heading', { name: 'Structure changes' })).toBeVisible();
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
  await page.getByRole('dialog').getByRole('link', { name: 'Opinions' }).click();
  await expect(page).toHaveURL('/opinions');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test.describe('unknown addresses', () => {
  for (const path of ['/nothing', '/constitution/9', '/opinions/op-0', '/changes?version=9']) {
    test(`${path} is not found`, async ({ page, pageErrors }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(404);
      await expect(page.getByRole('heading', { name: 'This page does not exist' })).toBeVisible();
      // The browser logs the 404 itself.
      expect(pageErrors.splice(0)).toHaveLength(1);
    });
  }
});
