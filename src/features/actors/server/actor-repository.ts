import 'server-only';

import { unstable_cache } from 'next/cache';
import { z } from 'zod';

import { documentText } from '@/features/governance/server/anchored-document';
import { getChainTime } from '@/features/governance/server/governance-service';
import {
  KOIOS_URL,
  queryAllKoios,
  queryKoios,
  queryKoiosByIds,
} from '@/features/governance/server/koios-client';
import { isDrepId, isPoolId } from '@/lib/cardano/addresses';
import { shareRunning } from '@/lib/share-running';

import { summarize, toCastVotes, toRecord } from '../lib/participation';
import type { ActorSummary, BallotItem, PowerPoint, RecordItem, Statement } from '../types';

import { CACHE_SECONDS, getProposalsSoFar, getVotesByVoter, getVotesOf, NETWORK, toBallot } from './ballot';

const DAY_SECONDS = 86_400;

export interface Directory {
  actors: ActorSummary[];
  /** The proposals that this group could vote on, oldest first. */
  ballot: BallotItem[];
}

const lovelace = z
  .string()
  .regex(/^\d+$/)
  .nullable()
  .transform((amount) => amount ?? '0');

const flag = z
  .union([z.boolean(), z.object({ '@value': z.boolean() }).transform((value) => value['@value'])])
  .nullable()
  .catch(null);

type ActorBase = Omit<ActorSummary, 'eligible' | 'voted' | 'cast' | 'explained'>;

/** Adds to each actor how they voted. */
async function withParticipation(role: 'DRep' | 'SPO', bases: Promise<ActorBase[]>): Promise<Directory> {
  const [proposals, votes, actors] = await Promise.all([getProposalsSoFar(), getVotesByVoter(role), bases]);
  const votedIds = new Set([...votes.values()].flat().map(({ proposalId }) => proposalId));
  const ballot = toBallot(role, proposals, votedIds);
  return {
    ballot,
    actors: actors.map((actor) => ({
      ...actor,
      ...summarize(toRecord(ballot, toCastVotes(votes.get(actor.id) ?? []), actor.since)),
    })),
  };
}

const drepInfoRow = z.object({
  drep_id: z.string(),
  active: z.boolean(),
  amount: lovelace,
  live_delegator_count: z.int().nullable(),
});
const drepNameRow = z.object({
  drep_id: z.string(),
  is_valid: z.boolean().nullable(),
  name: documentText,
  hidden: flag,
});
const registrationRow = z.object({ drep_id: z.string(), block_time: z.int() });

async function getDreps(): Promise<ActorBase[]> {
  const list = { network: NETWORK, revalidate: CACHE_SECONDS } as const;
  const [registered, registrations] = await Promise.all([
    queryAllKoios({
      ...list,
      endpoint: 'drep_list',
      params: { registered: 'eq.true', select: 'drep_id', order: 'drep_id.asc' },
      row: z.object({ drep_id: z.string().refine(isDrepId) }),
    }),
    queryAllKoios({
      ...list,
      endpoint: 'drep_updates',
      params: { action: 'eq.registered', select: 'drep_id,block_time', order: 'block_time.asc,drep_id.asc' },
      row: registrationRow,
      isAppendOnly: true,
    }),
  ]);
  const ids = registered.map(({ drep_id }) => drep_id);
  const [infos, names] = await Promise.all([
    queryKoiosByIds({ ...list, endpoint: 'drep_info', idField: '_drep_ids', ids, row: drepInfoRow }),
    queryKoiosByIds({
      ...list,
      endpoint: 'drep_metadata',
      idField: '_drep_ids',
      ids,
      params: {
        select: 'drep_id,is_valid,name:meta_json->body->givenName,hidden:meta_json->body->doNotList',
      },
      row: drepNameRow,
    }),
  ]);
  // The last registration counts: whoever left and came back starts anew.
  const since = new Map(registrations.map(({ drep_id, block_time }) => [drep_id, block_time]));
  const metadata = new Map(names.filter(({ is_valid }) => is_valid).map((row) => [row.drep_id, row]));
  return (
    infos
      // They asked not to be listed.
      .filter(({ drep_id }) => !metadata.get(drep_id)?.hidden)
      .map((info) => ({
        role: 'DRep' as const,
        id: info.drep_id,
        name: metadata.get(info.drep_id)?.name ?? null,
        ticker: null,
        power: info.amount,
        people: info.live_delegator_count,
        isActive: info.active,
        since: new Date((since.get(info.drep_id) ?? 0) * 1000).toISOString(),
      }))
  );
}

const poolRow = z.object({
  pool_id_bech32: z.string().refine(isPoolId),
  ticker: z.string().nullable(),
  active_stake: lovelace,
});

/** The first epoch with votes. */
const FIRST_GOVERNANCE_EPOCH = 507;

/**
 * Since when each pool can vote, as ISO 8601. Koios calls every change of a pool a registration, so a pool that already
 * had voting power when governance began counts from then, and any other from its first registration after that.
 */
async function getPoolStarts(): Promise<(poolId: string) => string> {
  const list = { network: NETWORK, revalidate: CACHE_SECONDS, isAppendOnly: true } as const;
  const governanceStart = (await getChainTime(NETWORK, CACHE_SECONDS)).epochStart(FIRST_GOVERNANCE_EPOCH);
  const [founders, registrations] = await Promise.all([
    queryAllKoios({
      ...list,
      endpoint: 'pool_voting_power_history',
      params: {
        _epoch_no: String(FIRST_GOVERNANCE_EPOCH),
        select: 'pool_id_bech32',
        order: 'pool_id_bech32.asc',
      },
      row: z.object({ pool_id_bech32: z.string() }),
    }),
    queryAllKoios({
      ...list,
      endpoint: 'pool_updates',
      params: {
        update_type: 'eq.registration',
        block_time: `gte.${Date.parse(governanceStart) / 1000}`,
        select: 'pool_id_bech32,block_time',
        order: 'block_time.asc,pool_id_bech32.asc',
      },
      row: z.object({ pool_id_bech32: z.string(), block_time: z.int() }),
    }),
  ]);
  // Newest first, so that the earliest registration is the one that stays.
  const starts = new Map(
    registrations
      .toReversed()
      .map(({ pool_id_bech32, block_time }) => [pool_id_bech32, new Date(block_time * 1000).toISOString()]),
  );
  for (const { pool_id_bech32 } of founders) starts.set(pool_id_bech32, governanceStart);
  return (poolId) => starts.get(poolId) ?? governanceStart;
}

async function getPools(): Promise<ActorBase[]> {
  const [startOf, pools, names] = await Promise.all([
    getPoolStarts(),
    queryAllKoios({
      network: NETWORK,
      endpoint: 'pool_list',
      params: {
        pool_status: 'eq.registered',
        select: 'pool_id_bech32,ticker,active_stake',
        order: 'pool_id_bech32.asc',
      },
      row: poolRow,
      revalidate: CACHE_SECONDS,
    }),
    queryAllKoios({
      network: NETWORK,
      endpoint: 'pool_metadata',
      params: {
        select: 'pool_id_bech32,name:meta_json->name,ticker:meta_json->ticker',
        order: 'pool_id_bech32.asc',
      },
      row: z.object({ pool_id_bech32: z.string(), name: documentText, ticker: documentText }),
      revalidate: DAY_SECONDS,
    }),
  ]);
  const metadata = new Map(names.map((row) => [row.pool_id_bech32, row]));
  return pools.map((pool) => ({
    role: 'SPO',
    id: pool.pool_id_bech32,
    name: metadata.get(pool.pool_id_bech32)?.name ?? null,
    ticker: pool.ticker ?? metadata.get(pool.pool_id_bech32)?.ticker ?? null,
    power: pool.active_stake,
    people: null,
    isActive: true,
    since: startOf(pool.pool_id_bech32),
  }));
}

/**
 * Reading every vote takes dozens of requests, so the result is kept and renewed in the background.
 * Change the version when the shape of `Directory` changes: the cache outlives a deployment.
 */
const cacheKey = ['actors', 'v2', KOIOS_URL[NETWORK]];

export const getDrepDirectory = unstable_cache(
  shareRunning(() => withParticipation('DRep', getDreps())),
  [...cacheKey, 'DRep'],
  {
    revalidate: CACHE_SECONDS,
  },
);

export const getPoolDirectory = unstable_cache(
  shareRunning(() => withParticipation('SPO', getPools())),
  [...cacheKey, 'SPO'],
  {
    revalidate: CACHE_SECONDS,
  },
);

export const getRecord = async ({ id, since }: ActorSummary, ballot: BallotItem[]): Promise<RecordItem[]> =>
  toRecord(ballot, toCastVotes(await getVotesOf(id)), since);

const HISTORY_TIMEOUT_MS = 40_000;

/** How the voting power changed, oldest first. Null when Koios does not answer. */
export async function getPowerHistory({ id, role }: ActorSummary): Promise<PowerPoint[] | null> {
  const isDrep = role === 'DRep';
  try {
    const [time, rows] = await Promise.all([
      getChainTime(NETWORK, CACHE_SECONDS),
      queryKoios({
        endpoint: isDrep ? 'drep_history' : 'pool_voting_power_history',
        params: { [isDrep ? '_drep_id' : '_pool_bech32']: id },
        network: NETWORK,
        row: z.object({ epoch_no: z.int(), amount: lovelace }),
        timeoutMs: HISTORY_TIMEOUT_MS,
        revalidate: CACHE_SECONDS,
      }),
    ]);
    return rows
      .map(({ epoch_no, amount }) => ({
        epoch: epoch_no,
        startsAt: time.epochStart(epoch_no),
        ada: Number(BigInt(amount) / 1_000_000n),
      }))
      .sort((a, b) => a.epoch - b.epoch);
  } catch (error) {
    console.warn(`The history of ${id} is unavailable`, error);
    return null;
  }
}

const statementRow = z.object({
  is_valid: z.boolean().nullable(),
  meta_json: z
    .object({
      body: z.object({
        objectives: documentText,
        motivations: documentText,
        qualifications: documentText,
        references: z
          .array(z.object({ uri: documentText, label: documentText }).catch({ uri: null, label: null }))
          .catch([])
          .default([]),
      }),
    })
    .nullable()
    .catch(null),
});

const MAX_LINKS = 8;

/** Null when a DRep published nothing, or not what the chain points to. */
export async function getStatement(drepId: string): Promise<Statement | null> {
  try {
    const [row] = await queryKoios({
      network: NETWORK,
      endpoint: 'drep_metadata',
      body: { _drep_ids: [drepId] },
      row: statementRow,
      revalidate: CACHE_SECONDS,
    });
    if (!row?.is_valid || !row.meta_json) return null;
    const { references, ...texts } = row.meta_json.body;
    const links = references.flatMap(({ uri, label }) => (uri ? [{ url: uri, label: label ?? uri }] : []));
    return { ...texts, links: links.slice(0, MAX_LINKS) };
  } catch (error) {
    console.warn(`The statement of ${drepId} is unavailable`, error);
    return null;
  }
}

const poolDetailRow = z.object({
  margin: z.number().nullable(),
  fixed_cost: lovelace,
  pledge: lovelace,
  live_delegators: z.int().nullable(),
  live_saturation: z.number().nullable(),
  block_count: z.int().nullable(),
  reward_addr_delegated_drep: z.string().nullable(),
  meta_json: z.object({ description: documentText, homepage: documentText }).nullable().catch(null),
});

export interface PoolDetail {
  /** Between 0 and 1. */
  margin: number;
  /** Lovelace. */
  fixedCost: string;
  /** Lovelace. */
  pledge: string;
  people: number;
  /** Percent. */
  saturation: number;
  blocks: number;
  description: string | null;
  homepage: string | null;
  /** How the pool counts when it does not vote. */
  silentVote: 'abstain' | 'no-confidence' | 'no';
}

/** Null when Koios does not answer. */
export async function getPoolDetail(poolId: string): Promise<PoolDetail | null> {
  try {
    const [pool] = await queryKoios({
      network: NETWORK,
      endpoint: 'pool_info',
      body: { _pool_bech32_ids: [poolId] },
      row: poolDetailRow,
      revalidate: CACHE_SECONDS,
    });
    if (!pool) return null;
    const drep = pool.reward_addr_delegated_drep;
    return {
      margin: pool.margin ?? 0,
      fixedCost: pool.fixed_cost,
      pledge: pool.pledge,
      people: pool.live_delegators ?? 0,
      saturation: pool.live_saturation ?? 0,
      blocks: pool.block_count ?? 0,
      description: pool.meta_json?.description ?? null,
      homepage: pool.meta_json?.homepage ?? null,
      silentVote:
        drep === 'drep_always_abstain'
          ? 'abstain'
          : drep === 'drep_always_no_confidence'
            ? 'no-confidence'
            : 'no',
    };
  } catch (error) {
    console.warn(`The details of ${poolId} are unavailable`, error);
    return null;
  }
}
