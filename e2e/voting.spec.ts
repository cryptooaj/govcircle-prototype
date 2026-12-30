import { FixedTransaction } from '@emurgo/cardano-serialization-lib-nodejs';

import { PROPOSAL_IDS } from './chain-stub';
import { connectLace, expect, installWallets, mockGovernanceStatus, test } from './fixtures';

const proposalPath = (name: keyof typeof PROPOSAL_IDS, network = '') =>
  `/cardano/proposals/${PROPOSAL_IDS[name]}${network && `?network=${network}`}`;

test('lists open proposals and never shows a text that was swapped', async ({ page }) => {
  await page.goto('/cardano');
  await page.getByRole('link', { name: 'All proposals' }).click();
  await expect(page).toHaveURL('/cardano/proposals');
  await expect(page.getByRole('article')).toHaveCount(3);
  await expect(page.getByText('Asks for 250,000 ADA')).toBeVisible();
  await expect(page.getByText('Proposal without a readable title')).toBeVisible();
  await expect(page.getByText('This text was swapped')).toBeHidden();

  await page.goto(proposalPath('forged'));
  await expect(page.getByText('or it is not the text that Cardano points to')).toBeVisible();
});

test('shows who has to agree, and what authors write only as text', async ({ page }) => {
  await page.goto(proposalPath('grant'));
  await expect(page.getByText('41% yes, needs 67%')).toBeVisible();
  await expect(page.getByText('14% yes, needs 67%')).toBeVisible();
  await expect(page.getByText('Pool operators')).toBeHidden();

  await page.goto(proposalPath('poll'));
  await expect(page.getByText('<img src=x onerror=alert(1)>')).toBeVisible();
});

test('a DRep votes with real signatures on the test network', async ({ page }) => {
  await installWallets(page, { network: 'preprod' });
  await mockGovernanceStatus(page);
  await page.goto(proposalPath('poll', 'preprod'));
  await connectLace(page);
  await expect(page.getByText('You voted no.')).toBeVisible();

  await page.getByRole('main').getByRole('button', { name: 'Yes', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Vote yes?' });
  await expect(dialog.getByText('Lower the fee for small payments')).toBeVisible();
  await dialog.getByRole('button', { name: 'Sign in wallet' }).click();
  await expect(page.getByRole('dialog', { name: 'Your vote is on its way' })).toBeVisible();

  const [sent] = await page.evaluate(
    () => (window as unknown as { submittedTransactions: string[] }).submittedTransactions,
  );
  const transaction = FixedTransaction.from_hex(sent!);
  const votes = transaction.body().to_js_value().voting_procedures!;
  expect(votes[0]!.votes[0]!.voting_procedure.vote).toBe('Yes');
  const signatures = transaction.witness_set().vkeys()!;
  expect(signatures.len()).toBe(2);
  for (let i = 0; i < signatures.len(); i++) {
    const { vkey, signature } = { vkey: signatures.get(i).vkey(), signature: signatures.get(i).signature() };
    expect(vkey.public_key().verify(transaction.transaction_hash().to_bytes(), signature)).toBe(true);
  }

  await page.getByRole('button', { name: 'Done' }).click();
  await expect(page.getByText('You voted yes.')).toBeVisible();
});

test('a refused signature sends nothing', async ({ page }) => {
  await installWallets(page, { network: 'preprod' });
  await mockGovernanceStatus(page);
  await page.goto(proposalPath('poll', 'preprod'));
  await connectLace(page);
  await page.evaluate(async () => {
    const api = await window.cardano!.lace!.enable();
    api.signTx = () => Promise.reject({ code: 2, info: 'declined' });
  });
  await page.getByRole('main').getByRole('button', { name: 'No', exact: true }).click();
  await page.getByRole('button', { name: 'Sign in wallet' }).click();
  await expect(page.getByRole('dialog').getByRole('alert')).toContainText('Nothing was sent');
});

test('mainnet votes are not open yet, on the page and on the server', async ({ page, request }) => {
  await installWallets(page);
  await mockGovernanceStatus(page);
  await page.goto(proposalPath('poll'));
  await connectLace(page);
  await expect(page.getByRole('link', { name: 'Practise voting' })).toBeVisible();
  await expect(page.getByRole('main').getByRole('button', { name: 'Yes', exact: true })).toHaveCount(0);

  const response = await request.post('/api/vote-transactions', {
    data: {
      network: 'mainnet',
      proposalId: PROPOSAL_IDS.poll,
      drepId: 'drep1ygqzg3ed7rdqeg3343jw0fptqzc3lqtk3rvnnmgq64rj85sxd4sr4',
      vote: 'Yes',
      utxos: ['00'],
      changeAddress: '00',
    },
  });
  expect(await response.json()).toEqual({ state: 'refused', reason: 'voting-disabled' });
});

test('an ADA holder sees how their representative voted', async ({ page }) => {
  await installWallets(page);
  await mockGovernanceStatus(page, { isDrepRegistered: false, isDrepActive: false });
  await page.goto(proposalPath('grant'));
  await connectLace(page);
  await expect(page.getByText('Your representative voted no.')).toBeVisible();
});

test('a pool operator gets the commands for an offline key', async ({ page }) => {
  await page.goto(proposalPath('poll', 'preprod'));
  await page.getByRole('button', { name: 'Pool or committee vote' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: 'Pool operator' }).click();
  await dialog.getByRole('button', { name: 'Abstain' }).click();
  await expect(dialog.getByText(/vote create --abstain .*--cold-verification-key-file/)).toBeVisible();
  await expect(dialog.getByText(/transaction submit --testnet-magic 1/)).toBeVisible();
});
