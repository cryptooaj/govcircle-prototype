import Link from 'next/link';

import { communityRoutes } from '@/config/routes';
import type { CardanoNetwork } from '@/lib/cardano/addresses';

const NETWORKS: { id: CardanoNetwork; label: string }[] = [
  { id: 'mainnet', label: 'Real votes' },
  { id: 'preprod', label: 'Practice' },
];

/** Switches between the proposals of mainnet and those of the test network. */
export function NetworkSwitch({ communityId, network }: { communityId: string; network: CardanoNetwork }) {
  return (
    <nav aria-label="Network" className="flex gap-1 rounded-lg bg-surface-muted p-1">
      {NETWORKS.map(({ id, label }) => (
        <Link
          key={id}
          href={communityRoutes(communityId).proposals(id)}
          aria-current={id === network ? 'page' : undefined}
          className="flex min-h-11 flex-1 items-center justify-center rounded-md px-4 text-[15px] font-semibold whitespace-nowrap text-muted hover:text-foreground aria-[current]:bg-surface aria-[current]:text-foreground aria-[current]:shadow-sm"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
