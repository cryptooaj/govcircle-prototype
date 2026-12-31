'use client';

import { createContext, type ReactNode, useContext, useState } from 'react';

import type { GovernanceRole } from '@/features/people/types';
import { requestChallengeCode, requestSignOut, requestUnlink } from '@/features/sign-in/lib/sign-in-api';
import type { SignInState } from '@/features/sign-in/types';
import { useWallet } from '@/features/wallet/components/wallet-provider';
import { signMessage } from '@/features/wallet/lib/cip30';
import { browserStorage } from '@/lib/browser-storage';
import { isStakeAddress } from '@/lib/cardano/addresses';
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
  isGoogleAvailable: boolean;
  /** Set while signed in with Google. On its own it lets nobody post or vote. */
  google: SignInState['google'];
  /** True when this browser finds the accounts again after a reload. */
  isRemembered: boolean;
  /** Asks the wallet for a signature. Rejects with a message that can be shown to the visitor. */
  linkCurrentAccount: () => Promise<void>;
  /** Rejects with a message that can be shown to the visitor. */
  unlinkAccount: (stakeAddress: string) => Promise<void>;
  /** Ends the session and disconnects the wallet. Rejects with a message that can be shown to the visitor. */
  signOut: () => Promise<void>;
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
 * Gathers a person's accounts and roles into one identity. `signIn` is what the session cookie remembers. Proven
 * roles and the picture last until the tab is closed or reloaded. The backend will take over both.
 */
export function ProfileProvider({ signIn, children }: { signIn: SignInState; children: ReactNode }) {
  const { account, isDemo, governance, disconnect } = useWallet();
  const [google, setGoogle] = useState(signIn.google);
  const [accounts, setAccounts] = useState<LinkedAccount[]>(() =>
    signIn.accounts.map((entry) => ({
      ...entry,
      network: isStakeAddress(entry.stakeAddress, 'mainnet') ? 'mainnet' : 'preprod',
      // Known again once this wallet connects and the chain confirms it.
      drepRole: null,
    })),
  );
  const [isRemembered, setIsRemembered] = useState(signIn.accounts.length > 0);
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
    const code = await requestChallengeCode();
    const message = ownershipMessage(claim, code ? { site: location.host, code } : null);
    const { signature, key } = await signMessage(walletId, stakeAddress, message);
    const answer = await requireVerified({ ...claim, signature, publicKey: key, walletName });
    setIsRemembered(answer.isRemembered);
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

  const unlinkAccount = async (stakeAddress: string) => {
    if (isRemembered) await requestUnlink(stakeAddress);
    setAccounts((current) => current.filter((entry) => entry.stakeAddress !== stakeAddress));
  };

  const signOut = async () => {
    if (google || isRemembered) await requestSignOut();
    setGoogle(null);
    setAccounts([]);
    setProvenRoles([]);
    setIsRemembered(false);
    disconnect();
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
        isGoogleAvailable: signIn.isGoogleAvailable,
        google,
        isRemembered,
        unlinkAccount,
        signOut,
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
