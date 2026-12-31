import type { ReactNode } from 'react';

import { RoleBadge } from '@/features/people/components/role-badge';

import type { ActorRole } from '../types';

interface ProfileHeaderProps {
  role: ActorRole;
  id: string;
  name: string;
  /** Such as "Inactive". */
  status: string | null;
  children: ReactNode;
}

const initialsOf = (name: string) =>
  name
    .split(/[\s_|]+/)
    .filter((word) => /^[\p{L}\p{N}]/u.test(word))
    .slice(0, 2)
    .map((word) => [...word][0]!.toUpperCase())
    .join('');

/** Shows letters and no photo: a photo would load from an address that the person chose, and tell them who looks. */
export function ProfileHeader({ role, id, name, status, children }: ProfileHeaderProps) {
  return (
    <header className="mb-6 flex items-start gap-4">
      <span
        aria-hidden="true"
        className="hidden size-16 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xl font-extrabold text-primary sm:flex"
      >
        {initialsOf(name)}
      </span>
      <div className="min-w-0">
        <h1 className="text-2xl font-extrabold tracking-tight break-words sm:text-4xl">{name}</h1>
        <p className="mt-2 flex flex-wrap items-center gap-2">
          <RoleBadge role={{ type: role, id }} />
          {status && (
            <span className="rounded-full bg-warning/10 px-2.5 py-0.5 text-[13px] font-semibold text-warning">
              {status}
            </span>
          )}
        </p>
        <div className="mt-3 max-w-[65ch] text-muted">{children}</div>
      </div>
    </header>
  );
}
