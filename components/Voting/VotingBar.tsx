import React from 'react';
import { VotingStats } from '../../types';

const PARTS = [
  { key: 'yes', label: 'Yes', color: 'bg-vote-yes' },
  { key: 'no', label: 'No', color: 'bg-vote-no' },
  { key: 'abstain', label: 'Abstain', color: 'bg-vote-abstain' },
] as const;

export const VotingBar: React.FC<{ label: string; stats: VotingStats }> = ({ label, stats }) => (
  <div>
    <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
      <span className="font-semibold text-textPrimary">{label}</span>
      <span className="whitespace-nowrap text-textSecondary tabular-nums">
        {PARTS.map(({ key, label: name }, i) => (
          <span key={key} className={i === 0 ? 'font-semibold text-textPrimary' : ''}>
            {i > 0 && ' · '}
            {name} {stats[key]}%
          </span>
        ))}
      </span>
    </div>
    <div className="flex h-2.5 gap-0.5 overflow-hidden rounded-full" aria-hidden="true">
      {PARTS.map(({ key, color }) => (
        <div key={key} className={color} style={{ width: `${stats[key]}%` }} />
      ))}
    </div>
  </div>
);
