import type { ReactNode } from 'react';

import { Card } from './card';

interface StatProps {
  label: string;
  value: ReactNode;
  detail?: ReactNode;
}

/** One headline number. Belongs in a `StatList`. */
export function Stat({ label, value, detail }: StatProps) {
  return (
    <Card className="flex flex-col !p-4 sm:!p-5">
      <dt className="text-sm font-semibold text-muted">{label}</dt>
      <dd className="mt-1 flex grow flex-col">
        <span className="text-2xl font-extrabold tracking-tight sm:text-3xl">{value}</span>
        {detail && <span className="mt-1 text-sm text-muted">{detail}</span>}
      </dd>
    </Card>
  );
}

export function StatList({ children }: { children: ReactNode }) {
  return <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">{children}</dl>;
}
