'use client';

import { Check } from 'lucide-react';

import { useCopy } from '@/lib/use-copy';

import type { GovernanceRole, GovernanceRoleType } from '../types';

const ROLES: Record<GovernanceRoleType, { name: string; className: string }> = {
  SPO: { name: 'Stake pool operator', className: 'bg-role-spo/10 text-role-spo hover:bg-role-spo/20' },
  CC: {
    name: 'Constitutional Committee member',
    className: 'bg-role-cc/10 text-role-cc hover:bg-role-cc/20',
  },
  DRep: {
    name: 'Delegated representative',
    className: 'bg-role-drep/10 text-role-drep hover:bg-role-drep/20',
  },
};

/** Shows a governance role. Hover to see the on-chain id, press to copy it. */
export function RoleBadge({ role }: { role: GovernanceRole }) {
  const { isCopied, copy } = useCopy(role.id);
  const { name, className } = ROLES[role.type];
  return (
    <button
      type="button"
      onClick={copy}
      title={`${name}\n${role.id}\nPress to copy the id`}
      className={`relative z-10 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[13px] font-semibold transition-colors ${className}`}
    >
      {role.type}
      {isCopied && <Check size={13} aria-label="Id copied" />}
    </button>
  );
}
