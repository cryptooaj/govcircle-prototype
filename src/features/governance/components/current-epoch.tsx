import { getCurrentEpoch } from '../server/governance-service';

export async function CurrentEpoch() {
  const epoch = await getCurrentEpoch();
  return epoch === null ? null : <p>Cardano is in epoch {epoch}.</p>;
}
