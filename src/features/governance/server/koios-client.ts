import 'server-only';

import { z } from 'zod';

import type { CardanoNetwork } from '@/lib/cardano/addresses';

/** The browser tests set the variables to their own server. */
const KOIOS_URL: Record<CardanoNetwork, string> = {
  mainnet: process.env.KOIOS_MAINNET_URL ?? 'https://api.koios.rest/api/v1',
  preprod: process.env.KOIOS_PREPROD_URL ?? 'https://preprod.koios.rest/api/v1',
};

const TIMEOUT_MS = 10_000;

type KoiosEndpoint =
  | 'tip'
  | 'account_info'
  | 'drep_info'
  | 'pool_info'
  | 'committee_info'
  | 'epoch_params'
  | 'proposal_list'
  | 'proposal_voting_summary'
  | 'vote_list';

interface KoiosRequest<Row extends z.ZodType> {
  network: CardanoNetwork;
  endpoint: KoiosEndpoint;
  /** Filters and options in the address. For public data only, because addresses are logged. */
  params?: Record<string, string>;
  row: Row;
  body?: Record<string, string[]>;
  /** Seconds to keep the answer. Left out for personal lookups, which are never stored. */
  revalidate?: number;
}

/** Calls Koios, a public Cardano API, and checks the shape of what comes back. */
export async function queryKoios<Row extends z.ZodType>({
  network,
  endpoint,
  params,
  row,
  body,
  revalidate,
}: KoiosRequest<Row>): Promise<z.infer<Row>[]> {
  const query = params ? `?${new URLSearchParams(params)}` : '';
  const response = await fetch(`${KOIOS_URL[network]}/${endpoint}${query}`, {
    method: body ? 'POST' : 'GET',
    headers: { accept: 'application/json', ...(body && { 'content-type': 'application/json' }) },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
    ...(revalidate === undefined ? { cache: 'no-store' } : { next: { revalidate } }),
  });
  if (!response.ok) throw new Error(`Koios answered ${response.status} for ${endpoint}`);
  return z.array(row).parse(await response.json());
}
