import 'server-only';

import { z } from 'zod';

import type { CardanoNetwork } from '@/lib/cardano/addresses';

const KOIOS_URL: Record<CardanoNetwork, string> = {
  mainnet: 'https://api.koios.rest/api/v1',
  preprod: 'https://preprod.koios.rest/api/v1',
};

const TIMEOUT_MS = 10_000;

interface KoiosRequest<Row extends z.ZodType> {
  network: CardanoNetwork;
  endpoint: 'tip' | 'account_info' | 'drep_info' | 'pool_info' | 'committee_info';
  row: Row;
  body?: Record<string, string[]>;
  /** Seconds to keep the answer. Left out for personal lookups, which are never stored. */
  revalidate?: number;
}

/** Calls Koios, a public Cardano API, and checks the shape of what comes back. */
export async function queryKoios<Row extends z.ZodType>({
  network,
  endpoint,
  row,
  body,
  revalidate,
}: KoiosRequest<Row>): Promise<z.infer<Row>[]> {
  const response = await fetch(`${KOIOS_URL[network]}/${endpoint}`, {
    method: body ? 'POST' : 'GET',
    headers: { accept: 'application/json', ...(body && { 'content-type': 'application/json' }) },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
    ...(revalidate === undefined ? { cache: 'no-store' } : { next: { revalidate } }),
  });
  if (!response.ok) throw new Error(`Koios answered ${response.status} for ${endpoint}`);
  return z.array(row).parse(await response.json());
}
