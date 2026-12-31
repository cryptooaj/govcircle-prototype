import 'server-only';

import { z } from 'zod';

import type { CardanoNetwork } from '@/lib/cardano/addresses';
import { mapConcurrently } from '@/lib/map-concurrently';
import { createPacer } from '@/lib/pacer';

/** The browser tests set the variables to their own server. */
export const KOIOS_URL: Record<CardanoNetwork, string> = {
  mainnet: process.env.KOIOS_MAINNET_URL ?? 'https://api.koios.rest/api/v1',
  preprod: process.env.KOIOS_PREPROD_URL ?? 'https://preprod.koios.rest/api/v1',
};

const TIMEOUT_MS = 15_000;

/** Koios has many servers. Now and then one is slow or fails, and the next one answers. */
const ATTEMPTS = 2;
/** One failure loses the whole list, so more is worth it. */
const LONG_LIST_ATTEMPTS = 3;

/** The most rows that Koios returns at once. */
const PAGE_SIZE = 1_000;
/** Koios refuses bodies above 5 KB. That is room for 80 ids of the longest kind. */
const IDS_PER_REQUEST = 75;
const PARALLEL_REQUESTS = 6;
/**
 * After 100 requests within 10 seconds, Koios refuses a server for a minute. Long lists therefore wait in line, and
 * leave room for what a visitor needs at once, such as a wallet or an open proposal.
 */
const paceLongList = createPacer(70, 10_000);
const FULL_PAGE_CACHE_SECONDS = 604_800;

type KoiosEndpoint =
  | 'tip'
  | 'account_info'
  | 'drep_list'
  | 'drep_info'
  | 'drep_metadata'
  | 'drep_updates'
  | 'drep_history'
  | 'pool_list'
  | 'pool_info'
  | 'pool_metadata'
  | 'pool_updates'
  | 'pool_voting_power_history'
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
  /** For lookups that are slow and that no page waits for. They are tried once. */
  timeoutMs?: number;
}

class KoiosError extends Error {
  constructor(
    endpoint: KoiosEndpoint,
    readonly status: number,
  ) {
    super(`Koios answered ${status} for ${endpoint}`);
  }
}

/** Not for refusals such as 429: asking again would only prolong them. */
const isTemporary = (error: unknown) =>
  error instanceof KoiosError
    ? error.status >= 500
    : error instanceof TypeError || (error instanceof DOMException && error.name === 'TimeoutError');

async function withAttempts<Result>(attempts: number, run: () => Promise<Result>): Promise<Result> {
  try {
    return await run();
  } catch (error) {
    if (attempts <= 1 || !isTemporary(error)) throw error;
    return withAttempts(attempts - 1, run);
  }
}

async function send(
  {
    network,
    endpoint,
    params,
    body,
    revalidate,
    timeoutMs = TIMEOUT_MS,
  }: Omit<KoiosRequest<z.ZodType>, 'row'>,
  headers: Record<string, string> = {},
): Promise<Response> {
  const query = params ? `?${new URLSearchParams(params)}` : '';
  const response = await fetch(`${KOIOS_URL[network]}/${endpoint}${query}`, {
    method: body ? 'POST' : 'GET',
    headers: { accept: 'application/json', ...(body && { 'content-type': 'application/json' }), ...headers },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
    ...(revalidate === undefined ? { cache: 'no-store' } : { next: { revalidate } }),
  });
  if (!response.ok) throw new KoiosError(endpoint, response.status);
  return response;
}

async function readRows<Row extends z.ZodType>({
  row,
  ...request
}: KoiosRequest<Row>): Promise<z.infer<Row>[]> {
  const response = await send(request);
  return z.array(row).parse(await response.json());
}

/** Calls Koios, a public Cardano API, and checks the shape of what comes back. */
export const queryKoios = <Row extends z.ZodType>(request: KoiosRequest<Row>): Promise<z.infer<Row>[]> =>
  withAttempts(request.timeoutMs ? 1 : ATTEMPTS, () => readRows(request));

/** For the many requests of a long list. Every attempt waits in line. */
const askForLongList = <Result>(run: () => Promise<Result>): Promise<Result> =>
  withAttempts(LONG_LIST_ATTEMPTS, async () => {
    await paceLongList();
    return run();
  });

interface KoiosListRequest<Row extends z.ZodType> extends Omit<KoiosRequest<Row>, 'body' | 'params'> {
  /** Must name a complete order. Otherwise rows can be missed between two pages. */
  params: Record<string, string> & { order: string };
  revalidate: number;
  /** True when new rows only ever come at the end. Full pages are then kept for a week. */
  isAppendOnly?: boolean;
}

/** Reads a list that is longer than one answer. */
export async function queryAllKoios<Row extends z.ZodType>({
  isAppendOnly = false,
  row,
  params,
  ...request
}: KoiosListRequest<Row>): Promise<z.infer<Row>[]> {
  const counted = await askForLongList(() =>
    send({ ...request, params: { ...params, limit: '1' } }, { prefer: 'count=exact' }),
  );
  const total = Number(counted.headers.get('content-range')?.split('/')[1]);
  if (!Number.isInteger(total)) throw new Error(`Koios did not count ${request.endpoint}`);

  const offsets = Array.from({ length: Math.ceil(total / PAGE_SIZE) }, (_, page) => page * PAGE_SIZE);
  const pages = await mapConcurrently(offsets, PARALLEL_REQUESTS, (offset) => {
    // The last page asks for exactly the rows that exist, so its address changes when rows are added.
    const limit = Math.min(PAGE_SIZE, total - offset);
    const isFinal = isAppendOnly && limit === PAGE_SIZE;
    return askForLongList(() =>
      readRows({
        ...request,
        row,
        params: { ...params, offset: String(offset), limit: String(limit) },
        revalidate: isFinal ? FULL_PAGE_CACHE_SECONDS : request.revalidate,
      }),
    );
  });
  return pages.flat();
}

/** Looks up many ids, as few requests as Koios allows. */
export async function queryKoiosByIds<Row extends z.ZodType>({
  ids,
  idField,
  ...request
}: Omit<KoiosRequest<Row>, 'body'> & { ids: string[]; idField: string }): Promise<z.infer<Row>[]> {
  const groups = Array.from({ length: Math.ceil(ids.length / IDS_PER_REQUEST) }, (_, index) =>
    ids.slice(index * IDS_PER_REQUEST, (index + 1) * IDS_PER_REQUEST),
  );
  const answers = await mapConcurrently(groups, PARALLEL_REQUESTS, (group) =>
    askForLongList(() => readRows({ ...request, body: { [idField]: group } })),
  );
  return answers.flat();
}
