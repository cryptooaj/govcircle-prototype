import { MAX_UTXOS } from '@/features/governance/lib/transaction-limits';
import type { PreparedTransaction, TransactionAnswer, WalletFunds } from '@/features/governance/types';
import { postJson } from '@/lib/http/post-json';

const NOT_ENOUGH_ADA = 'Your wallet needs about 5 ADA for this. Almost all of it stays yours.';

/**
 * Has the server build a transaction. Rejects with a message that can be shown to the visitor.
 * @param refusals What to say for every reason that the endpoint gives.
 */
export async function requestTransaction<Refusal extends string>(
  path: `/api/${string}`,
  request: WalletFunds,
  refusals: Record<Refusal, string>,
): Promise<PreparedTransaction> {
  // Some wallets return everything they hold. The shortest outputs carry the fewest tokens, so they cost least.
  const utxos = request.utxos.toSorted((a, b) => a.length - b.length).slice(0, MAX_UTXOS);
  const response = await postJson(path, { ...request, utxos }).catch(() => null);
  if (!response?.ok) throw new Error('The transaction could not be prepared. Try again in a moment.');
  const transaction = (await response.json()) as TransactionAnswer<Refusal>;
  if (transaction.state === 'ready') return transaction;
  const { reason } = transaction;
  throw new Error(reason === 'not-enough-ada' ? NOT_ENOUGH_ADA : refusals[reason as Refusal]);
}
