import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { z } from 'zod';

import { queryAllKoios, queryKoios } from './koios-client';

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => void vi.stubGlobal('fetch', fetchMock));
afterEach(() => {
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

const row = z.object({ epoch_no: z.int() });
const answer = (total = 1) =>
  Response.json([{ epoch_no: 1 }], { headers: { 'content-range': `0-0/${total}` } });
const failure = (status: number) => new Response(null, { status });

it('asks again when a server of Koios fails', async () => {
  fetchMock.mockResolvedValueOnce(failure(504)).mockResolvedValueOnce(answer());
  expect(await queryKoios({ network: 'mainnet', endpoint: 'tip', row })).toEqual([{ epoch_no: 1 }]);
});

it('gives up after the second failure', async () => {
  fetchMock.mockResolvedValue(failure(503));
  await expect(queryKoios({ network: 'mainnet', endpoint: 'tip', row })).rejects.toThrow('503');
  expect(fetchMock).toHaveBeenCalledTimes(2);
});

it('does not ask again when Koios refuses', async () => {
  fetchMock.mockResolvedValue(failure(429));
  await expect(queryKoios({ network: 'mainnet', endpoint: 'tip', row })).rejects.toThrow('429');
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

it('reads every page of a long list, also when one fails at first', async () => {
  fetchMock
    .mockResolvedValueOnce(answer(1_500))
    .mockResolvedValueOnce(failure(504))
    .mockImplementation(async () => answer());
  const rows = await queryAllKoios({
    network: 'mainnet',
    endpoint: 'vote_list',
    params: { order: 'epoch_no.asc' },
    row,
    revalidate: 60,
  });
  expect(rows).toHaveLength(2);
  const pages = fetchMock.mock.calls.map(([url]) => new URL(String(url)).searchParams.get('offset'));
  expect(new Set(pages)).toEqual(new Set([null, '0', '1000']));
});
