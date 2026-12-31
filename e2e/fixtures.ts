import { generateKeyPairSync, sign } from 'node:crypto';

import type { FixedTransaction } from '@emurgo/cardano-serialization-lib-nodejs';
import { blake2b } from '@noble/hashes/blake2.js';
import { bytesToHex, concatBytes, hexToBytes } from '@noble/hashes/utils.js';
import { test as base, expect, type Page } from '@playwright/test';

import type { GovernanceStatus } from '@/features/governance/types';
import type { CardanoNetwork } from '@/lib/cardano/addresses';
import { encodeCbor } from '@/lib/cardano/cbor';

const GOVERNANCE_STATUS: GovernanceStatus = {
  isStakeRegistered: true,
  delegatedDrep: 'drep1ygqzg3ed7rdqeg3343jw0fptqzc3lqtk3rvnnmgq64rj85sxd4sr4',
  delegatedDrepName: 'Anna Example',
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

/** Lace holds two accounts with real keys, so the server can check what they sign. */
const LACE_ACCOUNTS = [0, 1].map(generateKey);
const PAYMENT = generateKey();
const DREP = generateKey();

function generateKey() {
  const { publicKey, privateKey } = generateKeyPairSync('ed25519');
  const key = new Uint8Array(Buffer.from(publicKey.export({ format: 'jwk' }).x!, 'base64url'));
  return { key, privateKey, keyHash: bytesToHex(blake2b(key, { dkLen: 28 })) };
}

const NETWORK_IDS: Record<CardanoNetwork, number> = { mainnet: 1, preprod: 0 };

const changeAddress = (network: CardanoNetwork) =>
  `0${NETWORK_IDS[network]}${PAYMENT.keyHash}${LACE_ACCOUNTS[0]!.keyHash}`;

/** A delegation needs the key of the account, and a vote the key of the DRep. */
const isDelegation = (body: string) => body.includes(`83098200581c${LACE_ACCOUNTS[0]!.keyHash}`);

/** Signs a transaction with every key that it needs, and returns the signatures as a wallet does. */
function signTx(transaction: string) {
  // Between the array of four and an empty set of signatures lies the body.
  const body = transaction.slice(2, -'a0f5f6'.length);
  const hash = blake2b(hexToBytes(body), { dkLen: 32 });
  const signatures = [PAYMENT, isDelegation(body) ? LACE_ACCOUNTS[0]! : DREP].map(({ key, privateKey }) =>
    concatBytes(
      Uint8Array.of(0x82),
      encodeCbor(key),
      encodeCbor(new Uint8Array(sign(null, hash, privateKey))),
    ),
  );
  return bytesToHex(concatBytes(hexToBytes('a10082'), ...signatures));
}

/** Signs the way a CIP-30 wallet does, and returns a COSE_Sign1 and a COSE_Key. */
function signData(address: string, payloadHex: string) {
  const account = LACE_ACCOUNTS.find(({ keyHash }) => address.endsWith(keyHash))!;
  const payload = hexToBytes(payloadHex);
  const header = concatBytes(hexToBytes('a201276761646472657373'), encodeCbor(hexToBytes(address)));
  const signed = encodeCbor(['Signature1', header, new Uint8Array(), payload]);
  const signature = new Uint8Array(sign(null, signed, account.privateKey));
  return {
    signature: bytesToHex(
      concatBytes(
        Uint8Array.of(0x84),
        encodeCbor(header),
        hexToBytes('a166686173686564f4'),
        encodeCbor(payload),
        encodeCbor(signature),
      ),
    ),
    key: bytesToHex(concatBytes(hexToBytes('a40101032720062158'), Uint8Array.of(0x20), account.key)),
  };
}

/** Makes Lace switch to its first or second account. */
export const switchLaceAccount = (page: Page, index: 0 | 1) =>
  page.evaluate((value) => localStorage.setItem('test:lace-account', value), String(index));

/** Adds two CIP-30 wallets shortly after the page loads: Lace accepts, Eternl refuses. */
export async function installWallets(page: Page, { network = 'mainnet' }: { network?: CardanoNetwork } = {}) {
  await page.exposeFunction('testSignData', signData);
  await page.exposeFunction('testSignTx', signTx);
  await page.addInitScript(
    ({ rewardAddresses, networkId, changeAddress, utxo, drepKey }) => {
      const testWindow = window as unknown as {
        testSignData: typeof signData;
        testSignTx: typeof signTx;
        submittedTransactions: string[];
      };
      testWindow.submittedTransactions = [];
      const api = {
        getNetworkId: async () => networkId,
        getBalance: async () => `821b000000024cb016eaa1581c${'aa'.repeat(28)}a2414101414202`,
        getChangeAddress: async () => changeAddress,
        getRewardAddresses: async () => [rewardAddresses[Number(localStorage.getItem('test:lace-account'))]],
        signData: testWindow.testSignData,
        getUtxos: async () => [utxo],
        signTx: testWindow.testSignTx,
        submitTx: async (transaction: string) => {
          testWindow.submittedTransactions.push(transaction);
          return 'cd'.repeat(32);
        },
        getExtensions: async () => [{ cip: 95 }],
        cip95: { getPubDRepKey: async () => drepKey },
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
    },
    {
      networkId: NETWORK_IDS[network],
      rewardAddresses: LACE_ACCOUNTS.map(({ keyHash }) => `e${NETWORK_IDS[network]}${keyHash}`),
      changeAddress: changeAddress(network),
      utxo: `82825820${'ab'.repeat(32)}00825839${changeAddress(network)}1a00989680`,
      drepKey: bytesToHex(DREP.key),
    },
  );
}

export const mockGovernanceStatus = (page: Page, changes: Partial<GovernanceStatus> = {}) =>
  page.route('**/api/governance-status', (route) =>
    route.fulfill({ json: { ...GOVERNANCE_STATUS, ...changes } }),
  );

/** Connects Lace and waits until the account shows in the header. */
export async function connectLace(page: Page) {
  await page.getByRole('banner').getByRole('button', { name: 'Connect' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Lace' }).click();
  await expect(page.getByRole('link', { name: /Open profile of/ })).toBeVisible();
}

/** The transactions that the page has sent through the wallet, in hex. */
export const submittedTransactions = (page: Page) =>
  page.evaluate(() => (window as unknown as { submittedTransactions: string[] }).submittedTransactions);

/** Tells whether every signature on a transaction fits it, and how many there are. */
export function countValidSignatures(transaction: FixedTransaction): number {
  const signatures = transaction.witness_set().vkeys()!;
  const hash = transaction.transaction_hash().to_bytes();
  return Array.from({ length: signatures.len() }, (_, index) => signatures.get(index)).filter((witness) =>
    witness.vkey().public_key().verify(hash, witness.signature()),
  ).length;
}
