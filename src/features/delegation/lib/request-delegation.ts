import { requestTransaction } from '@/features/wallet/lib/request-transaction';

import type { DelegationRefusal, DelegationRequest } from '../types';

const REFUSALS: Record<DelegationRefusal, string> = {
  'delegation-disabled': 'Choosing a representative here is not open on this network yet.',
  'drep-not-registered': 'This representative is no longer registered. Choose someone else.',
};

export const requestDelegation = (request: DelegationRequest) =>
  requestTransaction('/api/delegation-transactions', request, REFUSALS);
