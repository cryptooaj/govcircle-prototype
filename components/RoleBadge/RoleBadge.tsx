import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { RoleIdentity, RoleType } from '../../types';

const STYLES: Record<RoleType, string> = {
  SPO: 'text-role-spo bg-role-spo/10 hover:bg-role-spo/20',
  CC: 'text-role-cc bg-role-cc/10 hover:bg-role-cc/20',
  DRep: 'text-role-drep bg-role-drep/10 hover:bg-role-drep/20',
};

const NAMES: Record<RoleType, string> = {
  SPO: 'Stake pool operator',
  CC: 'Constitutional Committee member',
  DRep: 'Delegated representative',
};

/** Shows a governance role. Hover to see the on-chain id, press to copy it. */
export const RoleBadge: React.FC<{ role: RoleIdentity }> = ({ role }) => {
  const [copied, setCopied] = useState(false);

  const copy = async (event: React.MouseEvent) => {
    event.stopPropagation();
    try {
      await navigator.clipboard.writeText(role.id);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (error) {
      console.warn('Could not copy the id', error);
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      title={`${NAMES[role.type]}\n${role.id}\nPress to copy the id`}
      className={`relative z-10 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[13px] font-semibold transition-colors ${STYLES[role.type]}`}
    >
      {role.type}
      {copied && <Check size={13} aria-label="Id copied" />}
    </button>
  );
};
