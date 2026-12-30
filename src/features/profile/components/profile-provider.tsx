'use client';

import { createContext, type ReactNode, useContext, useState } from 'react';

import type { GovernanceRole } from '@/features/people/types';
import { useWallet } from '@/features/wallet/components/wallet-provider';
import { signMessage } from '@/features/wallet/lib/cip30';
import { browserStorage } from '@/lib/browser-storage';
import { shorten } from '@/lib/cardano/format';

import { ownershipMessage } from '../lib/ownership-message';
import { requireVerified } from '../lib/request-verdict';
import type { LinkedAccount, OwnershipClaim, OwnershipProof, ProvableRoleType, Viewer } from '../types';

const DEFAULT_AVATAR = '/people/default-avatar.jpg';

const displayNameKey = (profileId: string) => `govcircle:name:${profileId}`;

interface ProvenRole {
  profileId: string;
  role: GovernanceRole;
}

interface ProfileContextValue {
  /** Null until a wallet is connected. */
  viewer: Viewer | null;
  /** The accounts proven to belong to this person. The first one identifies the person. */
  accounts: LinkedAccount[];
  isCurrentAccountLinked: boolean;
  /** Asks the wallet for a signature. Rejects with a message that can be shown to the visitor. */
  linkCurrentAccount: () => Promise<void>;
  unlinkAccount: (stakeAddress: string) => void;
  /** Rejects with a message that can be shown to the visitor. */
  proveRole: (proof: OwnershipProof & { subject: ProvableRoleType }) => Promise<void>;
  setDisplayName: (name: string) => void;
  setAvatar: (url: string) => void;
}

const ProfileContext = createContext<ProfileContextValue | null>(null);

export function useProfile(): ProfileContextValue {
  const context = useContext(ProfileContext);
  if (!context) throw new Error('useProfile must be used inside a ProfileProvider');
  return context;
}

const uniqueById = (roles: GovernanceRole[]) => [...new Map(roles.map((role) => [role.id, role])).values()];

/**
 * Gathers a person's accounts and roles into one identity. Everything but the display name lasts until the tab
 * is closed or reloaded. This is the part that calls to the backend API will replace.
 */
export function ProfileProvider({ children }: { children: ReactNode }) {
  const { account, isDemo, governance } = useWallet();
  const [accounts, setAccounts] = useState<LinkedAccount[]>([]);
  const [provenRoles, setProvenRoles] = useState<ProvenRole[]>([]);
  const [names, setNames] = useState<Partial<Record<string, string>>>({});
  const [avatars, setAvatars] = useState<Partial<Record<string, string>>>({});

  const mainAddress = accounts[0]?.stakeAddress;
  const isCurrentAccountLinked = accounts.some(({ stakeAddress }) => stakeAddress === account?.stakeAddress);

  const isDrep = governance.state === 'ready' && governance.status.isDrepRegistered;
  // A role is shown only when the chain confirms it.
  const drepRole: GovernanceRole | null =
    isDrep && account?.drepId ? { type: 'DRep', id: account.drepId } : null;

  let viewer: Viewer | null = null;
  if (account) {
    const id = isCurrentAccountLinked ? mainAddress! : account.stakeAddress;
    const linked = isCurrentAccountLinked ? accounts.map((entry) => entry.drepRole) : [];
    const proven = provenRoles.filter(({ profileId }) => profileId === id).map(({ role }) => role);
    const name = names[id] ?? browserStorage.get(displayNameKey(id));
    viewer = {
      id,
      username: name || (isDemo ? 'Demo visitor' : `${account.walletName} user`),
      handle: isDemo ? 'demo account' : shorten(id, 9, 5),
      avatarUrl: avatars[id] ?? DEFAULT_AVATAR,
      roles: uniqueById([...linked, drepRole, ...proven].filter((role) => role !== null)),
    };
  }

  const linkCurrentAccount = async () => {
    if (!account || isDemo || isCurrentAccountLinked) return;
    const { stakeAddress, walletId, walletName, network } = account;
    const claim: OwnershipClaim = {
      subject: 'Account',
      id: stakeAddress,
      profileId: mainAddress ?? stakeAddress,
      issuedAt: new Date().toISOString(),
    };
    const { signature, key } = await signMessage(walletId, stakeAddress, ownershipMessage(claim));
    await requireVerified({ ...claim, signature, publicKey: key });
    setAccounts((current) =>
      current.some((entry) => entry.stakeAddress === stakeAddress)
        ? current
        : [...current, { stakeAddress, walletName, network, drepRole }],
    );
  };

  const proveRole: ProfileContextValue['proveRole'] = async (proof) => {
    await requireVerified(proof);
    const { subject: type, id, profileId } = proof;
    setProvenRoles((current) => [...current, { profileId, role: { type, id } }]);
  };

  const setDisplayName = (name: string) => {
    if (!viewer) return;
    const trimmed = name.trim();
    const key = displayNameKey(viewer.id);
    if (trimmed) browserStorage.set(key, trimmed);
    else browserStorage.remove(key);
    setNames({ ...names, [viewer.id]: trimmed });
  };

  return (
    <ProfileContext
      value={{
        viewer,
        accounts,
        isCurrentAccountLinked,
        linkCurrentAccount,
        unlinkAccount: (stakeAddress) =>
          setAccounts((current) => current.filter((entry) => entry.stakeAddress !== stakeAddress)),
        proveRole,
        setDisplayName,
        setAvatar: (url) => {
          if (viewer) setAvatars({ ...avatars, [viewer.id]: url });
        },
      }}
    >
      {children}
    </ProfileContext>
  );
}
