import { test as base, expect, type Page } from '@playwright/test';

import type { GovernanceStatus } from '@/features/governance/types';

const GOVERNANCE_STATUS: GovernanceStatus = {
  isStakeRegistered: true,
  delegatedDrep: 'drep1ygqzg3ed7rdqeg3343jw0fptqzc3lqtk3rvnnmgq64rj85sxd4sr4',
  isDrepRegistered: true,
  isDrepActive: true,
  drepVotingPower: '89092088000000',
};

/** Fails a test when the page logs an error. A blocked script or style is logged as one. */
export const test = base.extend<{ pageErrors: string[] }>({
  pageErrors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      page.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text());
      });
      await use(errors);
      expect(errors).toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

/** Adds two CIP-30 wallets shortly after the page loads: Lace accepts, Eternl refuses. */
export const installWallets = (page: Page) =>
  page.addInitScript(() => {
    const api = {
      getNetworkId: async () => 1,
      getBalance: async () => `821b000000024cb016eaa1581c${'aa'.repeat(28)}a2414101414202`,
      getChangeAddress: async () =>
        '019493315cd92eb5d8c4304e67b7e16ae36d61d34502694657811a2c8e337b62cfff6403a06a3acbc34f8c46003c69fe79a3628cefa9c47251',
      getRewardAddresses: async () => ['e149f14106ef746c2d3597381d1d5d1c65c91e933acd1baef3fc915f0b'],
      getExtensions: async () => [{ cip: 95 }],
      cip95: { getPubDRepKey: async () => 'ab'.repeat(32) },
    };
    const icon =
      'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><circle cx="5" cy="5" r="5" fill="orange"/></svg>';
    const cardano = {
      lace: {
        name: 'Lace',
        icon,
        isEnabled: async () => localStorage.getItem('test:lace-allowed') !== null,
        enable: async () => {
          localStorage.setItem('test:lace-allowed', '1');
          return api;
        },
      },
      eternl: {
        name: 'eternl',
        isEnabled: async () => false,
        enable: () => Promise.reject({ code: -3, info: 'user canceled' }),
      },
    };
    setTimeout(() => Object.assign(window, { cardano }), 300);
  });

export const mockGovernanceStatus = (page: Page) =>
  page.route('**/api/governance-status', (route) => route.fulfill({ json: GOVERNANCE_STATUS }));

/** Connects Lace and waits until the account shows in the header. */
export async function connectLace(page: Page) {
  await page.getByRole('banner').getByRole('button', { name: 'Connect' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Lace' }).click();
  await expect(page.getByRole('link', { name: /Open wallet page/ })).toBeVisible();
}
