import { CopyableId } from '@/components/ui/copyable-id';
import { Notice } from '@/components/ui/notice';
import { ShownIn } from '@/features/view-mode/components/shown-in';
import type { CardanoNetwork } from '@/lib/cardano/addresses';
import { formatCompactAda } from '@/lib/cardano/format';

import { choiceName } from '../lib/describe-delegation';
import { getActiveRepresentatives } from '../server/representative-repository';

import { DelegateButton } from './delegate-button';

export async function RepresentativeList({ network }: { network: CardanoNetwork }) {
  const representatives = await getActiveRepresentatives(network).catch((error: unknown) => {
    console.error('The list of representatives is unavailable', error);
    return null;
  });
  if (!representatives) {
    return <Notice tone="error">The list could not be read from Cardano. Try again in a minute.</Notice>;
  }
  return (
    <ul className="divide-y divide-border rounded-xl border border-border bg-surface">
      {representatives.map(({ id, name, power, people }) => (
        <li key={id} className="px-4 py-3 sm:px-5">
          <div className="flex items-center gap-4">
            <div className="min-w-0 flex-1">
              <h3 className="truncate font-bold">{choiceName({ id, name })}</h3>
              <p className="text-sm text-muted">
                {people === 1 ? '1 person' : `${people.toLocaleString('en-US')} people`} ·{' '}
                {formatCompactAda(BigInt(power))}
              </p>
            </div>
            <DelegateButton network={network} choice={{ id, name }} />
          </div>
          <ShownIn mode="professional">
            <CopyableId label="DRep id" value={id} />
          </ShownIn>
        </li>
      ))}
    </ul>
  );
}
