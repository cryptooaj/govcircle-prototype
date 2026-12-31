import 'server-only';

import { z } from 'zod';

import { MAX_UTXOS } from '../lib/transaction-limits';

export const networkField = z.enum(['mainnet', 'preprod']);

const hex = (maxBytes: number) =>
  z
    .string()
    .max(maxBytes * 2)
    .regex(/^([0-9a-f]{2})+$/i);

/** The fields of every request that asks for a transaction. */
export const walletFundsFields = {
  utxos: z.array(hex(20_000)).min(1).max(MAX_UTXOS),
  changeAddress: hex(57),
};

/** The length that a valid request for a transaction can have. Outputs that hold many tokens are large. */
export const MAX_TRANSACTION_REQUEST_LENGTH = 200_000;
