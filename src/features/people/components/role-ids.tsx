import { CopyableId } from '@/components/ui/copyable-id';
import { ShownIn } from '@/features/view-mode/components/shown-in';

import { ROLE_NAMES } from '../lib/role-names';
import type { GovernanceRole } from '../types';

/** The on-chain ids behind someone's roles. Only in the professional view. */
export function RoleIds({ roles }: { roles: GovernanceRole[] }) {
  if (roles.length === 0) return null;
  return (
    <ShownIn mode="professional">
      <div className="mt-5 border-y border-border">
        {roles.map((role) => (
          <CopyableId key={role.id} label={ROLE_NAMES[role.type].full} value={role.id} />
        ))}
      </div>
    </ShownIn>
  );
}
