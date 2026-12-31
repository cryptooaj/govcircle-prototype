import type { CardanoNetwork } from '@/lib/cardano/addresses';

/** Reads `?network=` from an address. Anything unknown means mainnet. */
export const networkFromParam = (value: string | string[] | undefined): CardanoNetwork =>
  value === 'preprod' ? 'preprod' : 'mainnet';
