import 'server-only';

import { z } from 'zod';

import { isStandingChoice } from '@/features/governance/lib/standing-choices';
import { networkField, walletFundsFields } from '@/features/governance/server/request-fields';
import { drepCredential, isStakeAddress, stakeKeyHash } from '@/lib/cardano/addresses';

export const delegationRequestSchema = z
  .strictObject({
    network: networkField,
    // An account that a script controls cannot sign with a wallet.
    stakeAddress: z
      .string()
      .max(100)
      .refine((value) => stakeKeyHash(value) !== null),
    choice: z
      .string()
      .max(100)
      .refine((value) => isStandingChoice(value) || drepCredential(value) !== null),
    ...walletFundsFields,
  })
  .refine(({ network, stakeAddress }) => isStakeAddress(stakeAddress, network), { path: ['stakeAddress'] });
