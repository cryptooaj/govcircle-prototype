import type { Route } from 'next';
import Link from 'next/link';

import { ActiveMark } from '@/components/motion/active-mark';
import { LinkPending } from '@/components/motion/link-pending';
import type { CardanoNetwork } from '@/lib/cardano/addresses';

const NETWORKS: { id: CardanoNetwork; label: string }[] = [
  { id: 'mainnet', label: 'Real votes' },
  { id: 'preprod', label: 'Practice' },
];

interface NetworkSwitchProps {
  current: CardanoNetwork;
  hrefOf: (network: CardanoNetwork) => Route;
}

/** Switches a page between mainnet and the test network. */
export function NetworkSwitch({ current, hrefOf }: NetworkSwitchProps) {
  return (
    <nav aria-label="Network" className="isolate flex gap-1 rounded-lg bg-surface-muted p-1">
      {NETWORKS.map(({ id, label }) => (
        <Link
          key={id}
          href={hrefOf(id)}
          aria-current={id === current ? 'page' : undefined}
          className="relative flex min-h-11 flex-1 items-center justify-center rounded-md px-4 text-[15px] font-semibold whitespace-nowrap text-muted transition-colors hover:text-foreground aria-[current]:text-foreground"
        >
          {label}
          <LinkPending />
          {id === current && (
            <ActiveMark group="network" className="inset-0 -z-10 rounded-md bg-surface shadow-sm" />
          )}
        </Link>
      ))}
    </nav>
  );
}
