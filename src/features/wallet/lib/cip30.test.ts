import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { connectWallet, listInstalledWallets } from './cip30';

const STAKE_HEX = 'e149f14106ef746c2d3597381d1d5d1c65c91e933acd1baef3fc915f0b';
const ADDRESS_HEX = `01${'11'.repeat(56)}`;

const makeApi = (overrides = {}) => ({
  getNetworkId: async () => 1,
  getBalance: async () => '1a00989680',
  getChangeAddress: async () => ADDRESS_HEX,
  getRewardAddresses: async () => [STAKE_HEX],
  getExtensions: async () => [{ cip: 95 }],
  cip95: { getPubDRepKey: async () => 'ab'.repeat(32) },
  ...overrides,
});

const inject = (enable: () => Promise<unknown>, extra = {}) =>
  vi.stubGlobal('window', {
    cardano: { lace: { name: 'Lace', isEnabled: async () => true, enable }, ...extra },
  });

beforeEach(() => vi.spyOn(console, 'warn').mockImplementation(() => {}));
afterEach(() => vi.unstubAllGlobals());

describe('listInstalledWallets', () => {
  it('skips non-wallet entries and duplicate providers', () => {
    const enable = async () => makeApi();
    inject(enable, { _events: {}, laceAlias: { name: 'Lace', enable }, eternl: { name: 'eternl', enable } });
    expect(listInstalledWallets().map((wallet) => wallet.id)).toEqual(['eternl', 'lace']);
  });
  it('drops icons that point somewhere else', () => {
    const enable = async () => makeApi();
    inject(enable, { eternl: { name: 'eternl', icon: 'https://tracker.test/x.png', enable } });
    expect(listInstalledWallets()[0]).toEqual({ id: 'eternl', name: 'Eternl', icon: undefined });
  });
  it('handles a browser without wallets', () => {
    vi.stubGlobal('window', {});
    expect(listInstalledWallets()).toEqual([]);
  });
});

describe('connectWallet', () => {
  it('reads the account and derives the DRep id', async () => {
    inject(async () => makeApi());
    expect(await connectWallet('lace')).toMatchObject({
      walletName: 'Lace',
      network: 'mainnet',
      stakeAddress: 'stake1u9ylzsgxaa6xctf4juup682ar3juj85n8tx3hthnljg47zctvm3rc',
      balance: { lovelace: 10_000_000n },
      drepId: expect.stringMatching(/^drep1y/),
    });
  });
  it('connects without a DRep id when CIP-95 was not enabled', async () => {
    inject(async () => makeApi({ getExtensions: async () => [] }));
    expect((await connectWallet('lace')).drepId).toBeNull();
  });
  it('explains a refusal, which has no message field', async () => {
    inject(() => Promise.reject({ code: -3, info: 'user canceled connection' }));
    await expect(connectWallet('lace')).rejects.toThrow('Lace did not approve the connection');
  });
  it('re-enables once after an account change', async () => {
    const enable = vi
      .fn()
      .mockResolvedValueOnce(
        makeApi({ getBalance: () => Promise.reject({ code: -4, info: 'account changed' }) }),
      )
      .mockResolvedValue(makeApi());
    inject(enable);
    expect((await connectWallet('lace')).walletId).toBe('lace');
    expect(enable).toHaveBeenCalledTimes(2);
  });
  it('fails clearly without a stake address', async () => {
    inject(async () => makeApi({ getRewardAddresses: async () => [] }));
    await expect(connectWallet('lace')).rejects.toThrow('no stake address');
  });
});
