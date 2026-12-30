import type { GovernanceRole } from '../types';

import { RoleBadge } from './role-badge';

export function RoleBadges({ roles }: { roles: GovernanceRole[] }) {
  if (roles.length === 0) return null;
  return (
    <span className="inline-flex min-w-0 flex-wrap gap-1">
      {roles.map((role) => (
        <RoleBadge key={role.id} role={role} />
      ))}
    </span>
  );
}
