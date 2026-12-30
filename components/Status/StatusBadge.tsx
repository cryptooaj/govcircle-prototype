import React from 'react';
import { OpinionStatus } from '../../types';

const STYLES: Record<OpinionStatus, string> = {
  Live: 'text-success bg-success/10',
  Voting: 'text-warning bg-warning/10',
  Ratified: 'text-info bg-info/10',
  Denied: 'text-error bg-error/10',
  Closed: 'text-textSecondary bg-textSecondary/10',
  Draft: 'text-textSecondary bg-textSecondary/10',
};

export const StatusBadge: React.FC<{ status: OpinionStatus }> = ({ status }) => (
  <span className={`inline-block rounded-full px-3 py-1 text-sm font-semibold ${STYLES[status]}`}>{status}</span>
);
