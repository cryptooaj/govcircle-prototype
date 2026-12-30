import 'server-only';

import { z } from 'zod';

import type { CardanoNetwork } from '@/lib/cardano/addresses';

import type { GovernanceStatus, GovernanceStatusRequest } from '../types';

import { queryKoios } from './koios-client';

const EPOCH_CACHE_SECONDS = 300;

const tipRow = z.object({ epoch_no: z.int(), epoch_slot: z.int(), abs_slot: z.int(), block_time: z.int() });
const accountRow = z.object({ status: z.string(), delegated_drep: z.string().nullable() });
const drepRow = z.object({
  drep_status: z.string(),
  active: z.boolean(),
  amount: z.string().regex(/^\d+$/).nullable(),
});

const poolRow = z.object({ pool_status: z.string().nullable() });
const committeeRow = z.object({
  members: z.array(z.object({ status: z.string(), cc_hot_id: z.string().nullable() })),
});

const EPOCH_SECONDS = 432_000;

export interface ChainTime {
  epoch: number;
  slot: number;
  /** When an epoch starts, as ISO 8601. */
  epochStart: (epoch: number) => string;
}

/** Where the chain is now. A slot lasts one second on both networks. */
export async function getChainTime(network: CardanoNetwork, revalidate?: number): Promise<ChainTime> {
  const [tip] = await queryKoios({ network, endpoint: 'tip', row: tipRow, revalidate });
  if (!tip) throw new Error('Koios returned no tip');
  const currentStart = tip.block_time - tip.epoch_slot;
  return {
    epoch: tip.epoch_no,
    slot: tip.abs_slot,
    epochStart: (epoch) =>
      new Date((currentStart + (epoch - tip.epoch_no) * EPOCH_SECONDS) * 1000).toISOString(),
  };
}

/** Null when Koios does not answer: the epoch is a detail that no page depends on. */
export async function getCurrentEpoch(): Promise<number | null> {
  try {
    return (await getChainTime('mainnet', EPOCH_CACHE_SECONDS)).epoch;
  } catch (error) {
    console.warn('The current epoch is unavailable', error);
    return null;
  }
}

export async function getGovernanceStatus(request: GovernanceStatusRequest): Promise<GovernanceStatus> {
  const { network, stakeAddress, drepId } = request;
  const [[account], [drep]] = await Promise.all([
    queryKoios({
      network,
      endpoint: 'account_info',
      row: accountRow,
      body: { _stake_addresses: [stakeAddress] },
    }),
    drepId ? queryKoios({ network, endpoint: 'drep_info', row: drepRow, body: { _drep_ids: [drepId] } }) : [],
  ]);
  const isDrepRegistered = drep?.drep_status === 'registered';
  return {
    isStakeRegistered: account?.status === 'registered',
    delegatedDrep: account?.delegated_drep ?? null,
    isDrepRegistered,
    isDrepActive: isDrepRegistered && drep.active,
    drepVotingPower: drep?.amount ?? '0',
  };
}

export async function isRegisteredPool(poolId: string): Promise<boolean> {
  const [pool] = await queryKoios({
    network: 'mainnet',
    endpoint: 'pool_info',
    row: poolRow,
    body: { _pool_bech32_ids: [poolId] },
  });
  return pool?.pool_status === 'registered';
}

/** Tells whether a sitting member of the Constitutional Committee votes with this hot id. */
export async function isAuthorizedCommitteeHotId(hotId: string): Promise<boolean> {
  const [committee] = await queryKoios({ network: 'mainnet', endpoint: 'committee_info', row: committeeRow });
  return (
    committee?.members.some(({ status, cc_hot_id }) => status === 'authorized' && cc_hot_id === hotId) ??
    false
  );
}

/** Tells whether votes by this DRep are accepted. */
export async function isRegisteredDrep(network: CardanoNetwork, drepId: string): Promise<boolean> {
  const [drep] = await queryKoios({
    network,
    endpoint: 'drep_info',
    row: drepRow,
    body: { _drep_ids: [drepId] },
  });
  return drep?.drep_status === 'registered';
}
