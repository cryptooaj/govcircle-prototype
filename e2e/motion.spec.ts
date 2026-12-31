import type { Page } from '@playwright/test';

import { expect, test } from './fixtures';

/** Notes every animation that starts, by its CSS name or as "script". */
async function recordAnimations(page: Page) {
  await page.addInitScript(() => {
    const started: string[] = [];
    Object.assign(window, { startedAnimations: started });
    document.addEventListener('animationstart', (event) => started.push(event.animationName), true);
    const { animate } = Element.prototype;
    Element.prototype.animate = function (...parameters) {
      started.push('script');
      return animate.apply(this, parameters);
    };
  });
}
const startedAnimations = (page: Page) =>
  page.evaluate(() => (window as unknown as { startedAnimations: string[] }).startedAnimations.splice(0));

test.describe('with motion', () => {
  test.use({ contextOptions: { reducedMotion: 'no-preference' } });

  test('shows the first page at once and lets the next ones arrive', async ({ page }) => {
    await recordAnimations(page);
    await page.goto('/cardano/opinions');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(await startedAnimations(page)).not.toContain('script');

    await page.getByRole('navigation', { name: 'Cardano' }).getByRole('link', { name: 'Changes' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Changes' })).toBeVisible();
    expect(await startedAnimations(page)).toContain('script');
  });

  test('a dialog leaves visibly, and the page can be used meanwhile', async ({ page }) => {
    await page.goto('/cardano/opinions');
    const button = page.getByRole('button', { name: /^View: General/ });
    await button.click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');

    const leaving = page.locator('dialog[data-leaving]');
    await expect(leaving).toHaveAttribute('inert', '');
    await expect(button).toBeFocused();
    await expect(leaving).toHaveCount(0);

    // Quick repeats must not leave anything behind.
    for (let count = 0; count < 3; count++) {
      await button.click();
      await page.keyboard.press('Escape');
    }
    await expect(page.locator('dialog')).toHaveCount(0);
  });

  test('nothing shifts while a page loads', async ({ page }) => {
    for (const path of ['/', '/cardano', '/cardano/proposals', '/cardano/constitution', '/profile']) {
      await page.goto(path);
      const shift = await page.evaluate(
        () =>
          new Promise<number>((resolve) => {
            let total = 0;
            new PerformanceObserver((list) => {
              for (const entry of list.getEntries()) total += (entry as unknown as { value: number }).value;
            }).observe({ type: 'layout-shift', buffered: true });
            setTimeout(() => resolve(total), 1_000);
          }),
      );
      expect(shift, path).toBeLessThan(0.1);
    }
  });
});

test('with reduced motion nothing moves', async ({ page }) => {
  await recordAnimations(page);
  await page.goto('/cardano');
  await page.getByRole('button', { name: /^View: General/ }).click();
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog')).toHaveCount(0);
  await page.getByRole('navigation', { name: 'Cardano' }).getByRole('link', { name: 'Actors' }).click();
  await expect(page).toHaveURL(/\/actors/);
  const moving = await page.evaluate(() =>
    document
      .getAnimations()
      .flatMap((animation) => (animation.effect as KeyframeEffect).getKeyframes())
      .filter(({ transform }) => transform && transform !== 'none'),
  );
  expect(moving).toEqual([]);
  expect(
    (await startedAnimations(page)).filter((name) => /window|sheet|drawer|grow|draw|ripple/.test(name)),
  ).toEqual([]);
});
