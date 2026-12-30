import 'server-only';

import { z } from 'zod';

import type { GovernanceStatus, GovernanceStatusRequest } from '../types';

import { queryKoios } from './koios-client';

const EPOCH_CACHE_SECONDS = 300;

const tipRow = z.object({ epoch_no: z.int() });
const accountRow = z.object({ status: z.string(), delegated_drep: z.string().nullable() });
const drepRow = z.object({
  drep_status: z.string(),
  active: z.boolean(),
  amount: z.string().regex(/^\d+$/).nullable(),
});

/** Null when Koios does not answer: the epoch is a detail that no page depends on. */
export async function getCurrentEpoch(): Promise<number | null> {
  try {
    const [tip] = await queryKoios({
      network: 'mainnet',
      endpoint: 'tip',
      row: tipRow,
      revalidate: EPOCH_CACHE_SECONDS,
    });
    return tip?.epoch_no ?? null;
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
