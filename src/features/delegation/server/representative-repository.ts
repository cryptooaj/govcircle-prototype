import 'server-only';

import { z } from 'zod';

import { DREP_NAME_FIELDS, drepNameRow } from '@/features/governance/server/governance-service';
import { queryAllKoios, queryKoiosByIds } from '@/features/governance/server/koios-client';
import type { CardanoNetwork } from '@/lib/cardano/addresses';
import { isDrepId } from '@/lib/cardano/addresses';

import type { Representative } from '../types';

const CACHE_SECONDS = 300;

const drepRow = z.object({
  drep_id: z.string(),
  active: z.boolean(),
  amount: z.string().regex(/^\d+$/).nullable(),
  live_delegator_count: z.int().nullable(),
});

/**
 * Everyone on a network who can vote for others and still does. For the short list of a test network: on mainnet,
 * the actors area shows the DReps with their record.
 */
export async function getActiveRepresentatives(network: CardanoNetwork): Promise<Representative[]> {
  const list = { network, revalidate: CACHE_SECONDS } as const;
  const registered = await queryAllKoios({
    ...list,
    endpoint: 'drep_list',
    params: { registered: 'eq.true', select: 'drep_id', order: 'drep_id.asc' },
    row: z.object({ drep_id: z.string().refine(isDrepId) }),
  });
  const byId = { ...list, idField: '_drep_ids', ids: registered.map(({ drep_id }) => drep_id) };
  const [dreps, names] = await Promise.all([
    queryKoiosByIds({ ...byId, endpoint: 'drep_info', row: drepRow }),
    queryKoiosByIds({ ...byId, endpoint: 'drep_metadata', params: DREP_NAME_FIELDS, row: drepNameRow }),
  ]);
  const metadata = new Map(names.filter(({ is_valid }) => is_valid).map((row) => [row.drep_id, row]));
  return (
    dreps
      .filter(({ drep_id, active }) => active && !metadata.get(drep_id)?.hidden)
      .map((drep) => ({
        id: drep.drep_id,
        name: metadata.get(drep.drep_id)?.name ?? null,
        power: drep.amount ?? '0',
        people: drep.live_delegator_count ?? 0,
      }))
      // By name and not by power, so that the largest does not grow because it is the largest.
      .sort((a, b) =>
        a.name && b.name ? a.name.localeCompare(b.name) : Number(Boolean(b.name)) - Number(Boolean(a.name)),
      )
  );
}
