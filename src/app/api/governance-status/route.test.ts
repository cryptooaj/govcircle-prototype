import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { POST } from './route';

const STAKE = 'stake1u9ylzsgxaa6xctf4juup682ar3juj85n8tx3hthnljg47zctvm3rc';
const DREP = 'drep1ygqzg3ed7rdqeg3343jw0fptqzc3lqtk3rvnnmgq64rj85sxd4sr4';

const koios = vi.fn();

const post = (body: unknown, headers: HeadersInit = {}) =>
  POST(
    new Request('https://govcircle.test/api/governance-status', {
      method: 'POST',
      headers,
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }),
  );

beforeEach(() => {
  koios.mockReset();
  vi.stubGlobal('fetch', koios);
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => vi.unstubAllGlobals());

it('combines the account and the DRep lookup', async () => {
  koios.mockImplementation(async (url: string) => {
    if (url.endsWith('account_info')) {
      return Response.json([{ status: 'registered', delegated_drep: DREP, total_balance: '1' }]);
    }
    return Response.json(
      url.includes('drep_metadata')
        ? [{ drep_id: DREP, is_valid: true, name: { '@value': 'Anna Example' }, hidden: null }]
        : [{ drep_status: 'registered', active: true, amount: '45000000000000000' }],
    );
  });
  const response = await post({ network: 'mainnet', stakeAddress: STAKE, drepId: DREP });
  expect(response.headers.get('cache-control')).toBe('no-store');
  expect(await response.json()).toEqual({
    isStakeRegistered: true,
    delegatedDrep: DREP,
    delegatedDrepName: 'Anna Example',
    isDrepRegistered: true,
    isDrepActive: true,
    drepVotingPower: '45000000000000000',
  });
});

it('answers without a name when only the name is missing', async () => {
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  koios.mockImplementation(async (url: string) =>
    url.endsWith('account_info')
      ? Response.json([{ status: 'registered', delegated_drep: DREP }])
      : new Response('', { status: 429 }),
  );
  const response = await post({ network: 'mainnet', stakeAddress: STAKE, drepId: null });
  expect(await response.json()).toMatchObject({ delegatedDrep: DREP, delegatedDrepName: null });
});

it('treats an unknown stake address as not registered', async () => {
  koios.mockResolvedValue(Response.json([]));
  const response = await post({ network: 'mainnet', stakeAddress: STAKE, drepId: null });
  expect(await response.json()).toMatchObject({ isStakeRegistered: false, delegatedDrep: null });
});

it.each([
  ['text that is not JSON', 'x', 400],
  ['another network', { network: 'preprod', stakeAddress: STAKE, drepId: null }, 400],
  ['a made-up address', { network: 'mainnet', stakeAddress: 'stake1abc', drepId: null }, 400],
  ['extra fields', { network: 'mainnet', stakeAddress: STAKE, drepId: null, url: 'https://evil.test' }, 400],
  ['a large body', 'x'.repeat(5_000), 413],
])('refuses %s without calling Koios', async (_, body, status) => {
  expect((await post(body)).status).toBe(status);
  expect(koios).not.toHaveBeenCalled();
});

it('refuses other sites', async () => {
  const body = { network: 'mainnet', stakeAddress: STAKE, drepId: null };
  expect((await post(body, { 'sec-fetch-site': 'cross-site' })).status).toBe(403);
});

it('hides why the lookup failed', async () => {
  koios.mockResolvedValue(new Response('secret detail', { status: 500 }));
  const response = await post({ network: 'mainnet', stakeAddress: STAKE, drepId: null });
  expect(response.status).toBe(502);
  expect(await response.text()).not.toContain('secret');
});
