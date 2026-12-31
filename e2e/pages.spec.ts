import { VIEW_MODE_COOKIE } from '@/features/view-mode/lib/view-mode-cookie';
import { VIEW_MODES } from '@/features/view-mode/types';

import { ACTOR_IDS, PROPOSAL_IDS } from './chain-stub';
import { expect, test } from './fixtures';

const PAGES = [
  ['/', 'The rules you live by, in one place'],
  ['/cardano', 'The Cardano Constitution belongs to you'],
  ['/cardano/proposals', 'Proposals'],
  [`/cardano/proposals/${PROPOSAL_IDS.poll}?network=preprod`, 'Lower the fee for small payments'],
  ['/cardano/actors/dreps', 'Representatives'],
  [`/cardano/actors/dreps/${ACTOR_IDS.anna}`, 'Anna Example'],
  ['/cardano/actors/pools', 'Pool operators'],
  [`/cardano/actors/pools/${ACTOR_IDS.lake}`, 'Blue Lake'],
  ['/cardano/actors/committee', 'Constitutional Committee'],
  [`/cardano/actors/committee/${ACTOR_IDS.member}`, /^cc_hot1/],
  ['/cardano/constitution', 'Constitution versions'],
  ['/cardano/constitution/2.3', 'Cardano Constitution'],
  ['/cardano/changes', 'Changes'],
  ['/cardano/changes?version=2', 'Changes'],
  ['/cardano/opinions', 'Opinions'],
  ['/cardano/opinions/op-201', 'Haruto Arai'],
  ['/cardano/opinions/new', 'Connect to write an opinion'],
  ['/cardano/delegation', 'Choose who votes for you'],
  ['/cardano/delegation?network=preprod', 'Choose who votes for you'],
  ['/profile', 'Your profile'],
] as const;

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme });

    for (const [path, heading] of PAGES) {
      test(`${path} fits the screen`, async ({ page, baseURL }) => {
        for (const viewMode of VIEW_MODES) {
          await page.context().addCookies([{ name: VIEW_MODE_COOKIE, value: viewMode, url: baseURL! }]);
          await page.goto(path);
          await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
          // Not innerWidth: phones enlarge it together with the content that sticks out.
          const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
          );
          expect(overflow).toBeLessThanOrEqual(0);
        }
      });
    }
  });
}
