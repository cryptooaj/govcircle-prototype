import React from 'react';
import { opinionData } from '../../data/opinions';
import { Card } from '../Card/Card';
import { StatusBadge } from '../Status/StatusBadge';

export const OpinionPanel: React.FC<{ onOpinionClick: (id: string) => void }> = ({ onOpinionClick }) => (
  <Card>
    <h2 className="text-lg font-bold">Opinions on this version</h2>
    <p className="mb-2 text-sm text-textSecondary">Sample content</p>
    <ul className="-mx-2">
      {opinionData.slice(0, 3).map((opinion) => (
        <li key={opinion.id}>
          <button
            type="button"
            onClick={() => onOpinionClick(opinion.id)}
            className="flex w-full items-center gap-3 rounded-lg p-2 text-left transition-colors hover:bg-hover"
          >
            <img src={opinion.owner.avatar} alt="" className="size-10 shrink-0 rounded-full border border-border object-cover" />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold">{opinion.owner.username}</span>
              <span className="block truncate text-sm text-textSecondary">{opinion.owner.handle}</span>
            </span>
            <StatusBadge status={opinion.status} />
          </button>
        </li>
      ))}
    </ul>
  </Card>
);
