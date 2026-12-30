'use client';

import { Check } from 'lucide-react';

import { useViewMode } from '@/features/view-mode/components/view-mode-provider';
import { useCopy } from '@/lib/use-copy';

import { ROLE_NAMES } from '../lib/role-names';
import type { GovernanceRole, GovernanceRoleType } from '../types';

const COLORS: Record<GovernanceRoleType, string> = {
  SPO: 'bg-role-spo/10 text-role-spo',
  CC: 'bg-role-cc/10 text-role-cc',
  DRep: 'bg-role-drep/10 text-role-drep',
};

const SHAPE = 'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[13px] font-semibold';

/** Shows a governance role: in plain words, or as its short code that copies the on-chain id. */
export function RoleBadge({ role }: { role: GovernanceRole }) {
  const { viewMode } = useViewMode();
  const { isCopied, copy } = useCopy(role.id);
  const { short, full, explanation } = ROLE_NAMES[role.type];
  const style = `${SHAPE} ${COLORS[role.type]}`;

  if (viewMode === 'general') {
    return (
      <span title={explanation} className={style}>
        {short}
      </span>
    );
  }
  return (
    <button
      type="button"
      onClick={copy}
      title={`${full}\n${role.id}\nPress to copy the id`}
      className={`relative z-10 transition-opacity hover:opacity-75 ${style}`}
    >
      {role.type}
      {isCopied && <Check size={13} aria-label="Id copied" />}
    </button>
  );
}
