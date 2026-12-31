import { FixedTransaction } from '@emurgo/cardano-serialization-lib-nodejs';

import { ACTOR_IDS } from './chain-stub';
import {
  connectLace,
  countValidSignatures,
  expect,
  installWallets,
  mockGovernanceStatus,
  submittedTransactions,
  test,
} from './fixtures';

const PRACTICE = '/cardano/delegation?network=preprod';

test('an ADA holder chooses a representative with real signatures on the test network', async ({ page }) => {
  // The page asks the chain again after 20 seconds.
  test.slow();
  await installWallets(page, { network: 'preprod' });
  await mockGovernanceStatus(page, { delegatedDrep: null, delegatedDrepName: null });
  await page.goto(PRACTICE);

  // Without a wallet, choosing starts with connecting one.
  await page.getByRole('button', { name: 'Choose Ben Example' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Lace' }).click();
  await expect(page.getByText('Nobody votes for you yet')).toBeVisible();

  await page.getByRole('button', { name: 'Choose Ben Example' }).click();
  const dialog = page.getByRole('dialog', { name: 'Let them vote for you?' });
  await expect(dialog.getByText('Ben Example')).toBeVisible();
  // What it costs shows before the wallet opens.
  await expect(dialog.getByText(/^0\.\d+ ADA$/)).toBeVisible();
  await dialog.getByRole('button', { name: 'Sign in wallet' }).click();
  await expect(page.getByRole('dialog', { name: 'Your choice is on its way' })).toBeVisible();

  const [sent] = await submittedTransactions(page);
  const transaction = FixedTransaction.from_hex(sent!);
  const [certificate, ...others] = transaction.body().to_js_value().certs!;
  expect(certificate).toMatchObject({ VoteDelegation: { drep: { KeyHash: '2'.padStart(56, 'd') } } });
  expect(others).toEqual([]);
  expect(countValidSignatures(transaction)).toBe(2);

  // The profile follows until the chain shows the new choice.
  await mockGovernanceStatus(page, { delegatedDrep: ACTOR_IDS.ben, delegatedDrepName: 'Ben Example' });
  await page.getByRole('button', { name: 'Done' }).click();
  await expect(page.getByText('On its way…')).toBeVisible();
  await page.getByRole('link', { name: /Open profile of/ }).click();
  await expect(page.getByText('is on its way to Cardano')).toBeVisible();
  await expect(page.getByText('Ben Example votes for you')).toBeVisible({ timeout: 25_000 });
});

test('a refused signature sends nothing', async ({ page }) => {
  await installWallets(page, { network: 'preprod' });
  await mockGovernanceStatus(page);
  await page.goto(PRACTICE);
  await connectLace(page);
  await page.evaluate(async () => {
    const api = await window.cardano!.lace!.enable();
    api.signTx = () => Promise.reject({ code: 2, info: 'declined' });
  });
  await page.getByRole('button', { name: 'Choose Abstain' }).click();
  await page.getByRole('button', { name: 'Sign in wallet' }).click();
  await expect(page.getByRole('dialog').getByRole('alert')).toContainText('Nothing was sent');
  expect(await submittedTransactions(page)).toEqual([]);
});

test('mainnet is not open yet, on the page and on the server', async ({ page, request }) => {
  await installWallets(page);
  await mockGovernanceStatus(page);
  await page.goto('/cardano/delegation');
  await connectLace(page);
  await expect(page.getByText('Anna Example votes for you')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Practise choosing' })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Choose/ })).toHaveCount(0);

  const stakeAddress = 'stake1u9ylzsgxaa6xctf4juup682ar3juj85n8tx3hthnljg47zctvm3rc';
  const response = await request.post('/api/delegation-transactions', {
    data: { network: 'mainnet', stakeAddress, choice: ACTOR_IDS.ben, utxos: ['00'], changeAddress: '00' },
  });
  expect(await response.json()).toEqual({ state: 'refused', reason: 'delegation-disabled' });
});

test('a wallet on another network is told what to do', async ({ page }) => {
  await installWallets(page);
  await mockGovernanceStatus(page);
  await page.goto(PRACTICE);
  await connectLace(page);
  await expect(page.getByText('Switch it to preprod to practise here')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Choose Ben Example' })).toBeDisabled();
});
