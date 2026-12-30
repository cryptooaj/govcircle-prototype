import 'server-only';

import { z } from 'zod';

import { isDrepId, isStakeAddress } from '@/lib/cardano/addresses';

/** Accepts only well-formed Cardano ids, so nothing else can be passed on to Koios. */
export const governanceStatusRequestSchema = z
  .strictObject({
    network: z.enum(['mainnet', 'preprod']),
    stakeAddress: z.string().max(100),
    drepId: z.string().max(100).refine(isDrepId).nullable(),
  })
  .refine(({ network, stakeAddress }) => isStakeAddress(stakeAddress, network), { path: ['stakeAddress'] });
