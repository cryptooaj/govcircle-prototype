'use client';

import { BadgeCheck, Plus } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { RoleIds } from '@/features/people/components/role-ids';
import { ROLE_NAMES } from '@/features/people/lib/role-names';
import { useWallet } from '@/features/wallet/components/wallet-provider';

import type { ProvableRoleType, Viewer } from '../types';

import { RoleProofDialog } from './role-proof-dialog';

const PROVABLE_ROLES: ProvableRoleType[] = ['SPO', 'CC'];

/** The roles that the person holds on chain, and how to prove more of them. */
export function RolesCard({ viewer }: { viewer: Viewer }) {
  const { isDemo } = useWallet();
  const [roleToProve, setRoleToProve] = useState<ProvableRoleType | null>(null);

  return (
    <Card>
      <h2 className="text-xl font-bold">Your roles</h2>
      <p className="mt-1 mb-4 text-muted">
        A role shows next to your name only after GovCircle has checked it on Cardano.
      </p>
      <ul className="mb-4 space-y-2 empty:hidden">
        {viewer.roles.map(({ type, id }) => (
          <li key={id} className="flex items-center gap-2 font-semibold">
            <BadgeCheck size={20} className="shrink-0 text-success" aria-hidden="true" />
            {ROLE_NAMES[type].full}
          </li>
        ))}
      </ul>
      <RoleIds roles={viewer.roles} />
      <div className="mt-4 flex flex-wrap gap-3">
        {PROVABLE_ROLES.map((type) => (
          <Button
            key={type}
            variant="secondary"
            disabled={isDemo}
            icon={<Plus size={17} />}
            onClick={() => setRoleToProve(type)}
          >
            {type === 'SPO' ? 'I run a stake pool' : 'I am on the committee'}
          </Button>
        ))}
      </div>
      <p className="mt-3 text-sm text-muted">
        If your wallet holds a registered representative key (DRep), that role appears by itself.
      </p>
      {roleToProve && (
        <RoleProofDialog role={roleToProve} profileId={viewer.id} onClose={() => setRoleToProve(null)} />
      )}
    </Card>
  );
}
