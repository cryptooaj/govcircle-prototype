import { connectLace, expect, installWallets, mockGovernanceStatus, test } from './fixtures';

test.beforeEach(async ({ page }) => {
  await installWallets(page);
  await mockGovernanceStatus(page);
});

test('writes, publishes and discusses an opinion', async ({ page }) => {
  await page.goto('/cardano/opinions/new');
  await connectLace(page);
  await page.getByRole('button', { name: 'Publish opinion' }).click();
  await expect(page.getByText('Write what you want to change and why')).toBeVisible();
  await page.getByLabel('What do you want to change, and why?').fill('Clarify the treasury rule.');

  const dialog = page.getByRole('dialog');
  await page.getByRole('button', { name: 'Add amendment' }).click();
  await dialog.getByRole('button', { name: 'Part', exact: true }).click();
  await dialog
    .getByRole('button', { name: /^ARTICLE I\b/ })
    .first()
    .click();
  await dialog.getByLabel(/Reason/).fill('It should be clearer');
  await dialog.getByLabel('Title').fill('ARTICLE I. A NEW TITLE');
  await dialog.getByRole('button', { name: 'Add amendment' }).click();
  await expect(page.getByRole('heading', { name: 'Structure changes' })).toBeVisible();

  await page.getByRole('button', { name: 'Add event' }).click();
  await dialog.getByLabel('Subject').fill('Community call');
  await dialog.getByLabel('Date and time').fill('2027-01-12T18:00');
  await dialog.getByLabel('Link').fill('javascript:alert(1)');
  await dialog.getByRole('button', { name: 'Add event' }).click();
  await expect(dialog.getByRole('alert')).toContainText('must start with https://');
  await dialog.getByLabel('Link').fill('https://example.com/call');
  await dialog.getByRole('button', { name: 'Add event' }).click();
  await expect(page.getByText('12 Jan 2027, 18:00 UTC')).toBeVisible();

  await page.getByRole('button', { name: 'Publish opinion' }).click();
  await expect(page).toHaveURL('/cardano/opinions');
  await page.getByRole('link', { name: 'Lace user' }).and(page.locator('main a')).click();
  await expect(page.getByText('Clarify the treasury rule.')).toBeVisible();

  const editor = page.getByLabel('Write a comment');
  await editor.pressSequentially('See \\c 2.');
  await page.getByRole('list', { name: 'Suggestions' }).getByRole('button', { name: 'v2.3' }).click();
  await editor.pressSequentially('and \\a 1');
  await page.getByRole('button', { name: 'Comment', exact: true }).click();
  await expect(page.getByRole('link', { name: 'Amendment 1' })).toHaveAttribute('href', '#amendment-1');
  await page.getByRole('link', { name: 'Constitution 2.3' }).click();
  await expect(page).toHaveURL('/cardano/constitution/2.3');

  await page.getByRole('link', { name: /Open profile of/ }).click();
  await expect(page.getByRole('link', { name: /Clarify the treasury rule/ })).toBeVisible();
});

test('reacts and replies to a sample comment', async ({ page }) => {
  await page.goto('/cardano/opinions/op-201');
  await connectLace(page);
  const comment = page.locator('#comment-1');
  const like = comment.getByRole('button', { name: /^Like/ });
  await like.click();
  await expect(like).toHaveAttribute('aria-pressed', 'true');
  await comment.getByRole('button', { name: /^Dislike/ }).click();
  await expect(like).toHaveAttribute('aria-pressed', 'false');

  await comment.getByRole('button', { name: 'Reply' }).click();
  await comment.getByLabel(/Reply to/).fill('<img src=x onerror=alert(1)>');
  await comment.getByRole('button', { name: 'Comment', exact: true }).click();
  // Written as text, never as markup.
  await expect(page.getByText('<img src=x onerror=alert(1)>')).toBeVisible();
});

test('asks for a wallet when a visitor without one reacts or replies', async ({ page }) => {
  await page.goto('/cardano/opinions/op-201');
  const comment = page.locator('#comment-1');
  for (const name of [/^Like/, /^Dislike/, /^Favorite/, 'Reply']) {
    await comment.getByRole('button', { name }).click();
    await expect(page.getByRole('dialog', { name: 'Connect your wallet' })).toBeVisible();
    await page.keyboard.press('Escape');
  }
  await connectLace(page);
  const like = comment.getByRole('button', { name: /^Like/ });
  const before = Number(await like.innerText());
  await like.click();
  await expect(like).toHaveText(String(before + 1));
  await like.click();
  await expect(like).toHaveText(String(before));
});

test('filters opinions', async ({ page }) => {
  await page.goto('/cardano/opinions');
  const cards = page.getByRole('article');
  const total = await cards.count();
  await page.getByRole('button', { name: 'Voting' }).click();
  expect(await cards.count()).toBeLessThan(total);
  await page.getByRole('searchbox').fill('nothing like this');
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(cards).toHaveCount(total);
});

test('explains that a local opinion is gone after a reload', async ({ page }) => {
  await page.goto('/cardano/opinions/local-gone');
  await expect(page.getByRole('heading', { name: 'This opinion is gone' })).toBeVisible();
});
