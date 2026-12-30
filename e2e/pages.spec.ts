import { expect, test } from './fixtures';

const PAGES = [
  ['/', 'The Cardano Constitution belongs to you'],
  ['/constitution', 'Constitution versions'],
  ['/constitution/2.3', 'Cardano Constitution'],
  ['/changes', 'Changes'],
  ['/changes?version=2', 'Changes'],
  ['/opinions', 'Opinions'],
  ['/opinions/op-201', 'YUTA'],
  ['/opinions/new', 'Connect to write an opinion'],
  ['/wallet', 'No wallet connected'],
] as const;

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme });

    for (const [path, heading] of PAGES) {
      test(`${path} fits the screen`, async ({ page }) => {
        await page.goto(path);
        await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow).toBeLessThanOrEqual(0);
      });
    }
  });
}
