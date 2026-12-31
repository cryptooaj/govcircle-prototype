import { ACTOR_IDS } from './chain-stub';
import { expect, test } from './fixtures';

const DREPS = '/cardano/actors/dreps';

test('the three groups have their own lists', async ({ page }) => {
  await page.goto('/cardano/actors');
  await expect(page).toHaveURL(DREPS);
  await expect(page.getByRole('row', { name: /Anna Example.*100%/ })).toBeVisible();

  const groups = page.getByRole('navigation', { name: 'Actors' });
  await groups.getByRole('link', { name: /Pool operators/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Pool operators' })).toBeVisible();
  await expect(page.getByRole('row', { name: /Blue Lake/ })).toBeVisible();
  await expect(page.getByRole('row', { name: /QUIET/ })).toHaveCount(0);

  await groups.getByRole('link', { name: /Committee/ }).click();
  await expect(page.getByRole('heading', { name: 'Do they agree?' })).toBeVisible();
});

test('a search and a filter stay in the address', async ({ page }) => {
  await page.goto(DREPS);
  await page.getByRole('searchbox').fill('ben');
  await expect(page).toHaveURL(/q=ben/);
  await expect(page.getByRole('row', { name: /Anna/ })).toHaveCount(0);
  await expect(page.getByRole('row', { name: /Ben Example/ })).toBeVisible();

  await page.getByRole('button', { name: 'Vote regularly' }).click();
  await expect(page.getByText('Nobody matches.')).toBeVisible();
  await page.reload();
  await expect(page.getByRole('searchbox')).toHaveValue('ben');
  await expect(page.getByText('Nobody matches.')).toBeVisible();
});

test('the chart opens a profile with the keyboard', async ({ page }) => {
  await page.goto(DREPS);
  const chart = page.getByRole('img', { name: /dots by share of votes/ });
  await chart.focus();
  await page.keyboard.press('ArrowRight');
  await expect(chart).toContainText('Anna Example');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(`${DREPS}/${ACTOR_IDS.anna}`);
});

test('the record narrows down to one answer', async ({ page }) => {
  await page.goto(`${DREPS}/${ACTOR_IDS.anna}`);
  await expect(page.getByText('12 of 12 closed proposals.')).toBeVisible();
  await expect(page.getByRole('img', { name: /^Voting power from/ })).toBeVisible();

  const rows = page.getByRole('listitem').filter({ hasText: /Past proposal/ });
  await expect(rows).toHaveCount(8);
  await page.getByRole('button', { name: 'Show more' }).click();
  await expect(rows).toHaveCount(12);
  await page.getByRole('button', { name: /^No\s*3/ }).click();
  await expect(rows).toHaveCount(3);
});

test('what people publish never becomes markup or an unsafe link', async ({ page }) => {
  await page.goto(`${DREPS}/${ACTOR_IDS.anna}`);
  await expect(page.getByRole('link', { name: 'Website' })).toHaveAttribute('href', 'https://example.com/');
  await expect(page.getByRole('link', { name: 'Trap' })).toHaveCount(0);

  await page.getByRole('button', { name: /^No\s*3/ }).click();
  await page.getByRole('button', { name: 'Read why: Past proposal 1' }).click();
  const dialog = page.getByRole('dialog', { name: 'Why Anna Example voted this way' });
  await expect(dialog).toContainText('It costs too much.');
  await expect(dialog).toContainText('<img src=x onerror=alert(1)>');
  await expect(dialog.locator('img')).toHaveCount(0);
});

test('an unknown actor is not found', async ({ request }) => {
  for (const path of [`${DREPS}/drep1unknown`, '/cardano/actors/strangers']) {
    expect((await request.get(path)).status()).toBe(404);
  }
});
