import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { initCardanoDAppConnectorBridge } from '@eternl/cardano-dapp-connector-bridge';
import { RoleIdentity } from '../types';
import { shorten } from '../lib/cardano/codec';
import { connectWallet, InstalledWallet, isAlreadyAllowed, listInstalledWallets, WalletAccount } from '../lib/cardano/cip30';
import { fetchGovernanceStatus, GovernanceStatus } from '../lib/cardano/koios';

const WALLET_KEY = 'govcircle:wallet';
const nameKey = (stakeAddress: string) => `govcircle:name:${stakeAddress}`;
/** Extensions inject themselves after the page loads. */
const DISCOVERY_MS = 4000;

const DEMO_ACCOUNT: WalletAccount = {
  walletId: 'demo',
  walletName: 'Demo wallet',
  isMainnet: true,
  address: 'Not a real address',
  stakeAddress: 'Not a real stake address',
  balance: { lovelace: 12_500_000_000n, assetCount: 4 },
  drepId: null,
};

export interface UserProfile {
  username: string;
  handle: string;
  avatar: string;
  roles: RoleIdentity[];
}

export type Governance =
  | { state: 'loading' }
  | { state: 'unavailable' }
  | ({ state: 'ready' } & GovernanceStatus);

interface UserContextType {
  user: UserProfile | null;
  isConnected: boolean;
  account: WalletAccount | null;
  isDemo: boolean;
  governance: Governance;
  wallets: InstalledWallet[];
  isSearchingWallets: boolean;
  isWalletModalOpen: boolean;
  setWalletModalOpen: (open: boolean) => void;
  /** Rejects with a message that can be shown to the user. */
  connect: (walletId: string) => Promise<void>;
  connectDemo: () => void;
  refresh: () => Promise<void>;
  disconnect: () => void;
  setDisplayName: (name: string) => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [account, setAccount] = useState<WalletAccount | null>(null);
  const [displayName, setName] = useState('');
  const [governance, setGovernance] = useState<Governance>({ state: 'loading' });
  const [lookup, setLookup] = useState(0);
  const [wallets, setWallets] = useState<InstalledWallet[]>([]);
  const [isSearchingWallets, setSearching] = useState(true);
  const [isWalletModalOpen, setWalletModalOpen] = useState(false);
  /** Counts connection attempts, so a slow answer cannot replace a newer choice. */
  const attempt = useRef(0);

  const isDemo = account?.walletId === 'demo';

  const adopt = useCallback((next: WalletAccount) => {
    setAccount(next);
    setName(localStorage.getItem(nameKey(next.stakeAddress)) ?? '');
    setLookup((count) => count + 1);
  }, []);

  const connect = useCallback(
    async (walletId: string) => {
      const current = ++attempt.current;
      const next = await connectWallet(walletId);
      if (current !== attempt.current) return;
      localStorage.setItem(WALLET_KEY, walletId);
      adopt(next);
    },
    [adopt],
  );

  const disconnect = useCallback(() => {
    attempt.current++;
    localStorage.removeItem(WALLET_KEY);
    setAccount(null);
  }, []);

  // Find wallets as they load, and reconnect the last one if it still allows this site.
  useEffect(() => {
    let isReconnecting = false;
    const scan = () => {
      const found = listInstalledWallets();
      setWallets((previous) => (previous.length === found.length ? previous : found));
      const saved = localStorage.getItem(WALLET_KEY);
      if (isReconnecting || attempt.current > 0 || !saved || !found.some((wallet) => wallet.id === saved)) return;
      isReconnecting = true;
      isAlreadyAllowed(saved)
        .then((allowed) => (allowed && attempt.current === 0 ? connect(saved) : undefined))
        .catch((error) => console.warn('Could not reconnect the wallet', error));
    };

    scan();
    const timer = setInterval(scan, 400);
    const stop = setTimeout(() => {
      clearInterval(timer);
      setSearching(false);
    }, DISCOVERY_MS);
    return () => {
      clearInterval(timer);
      clearTimeout(stop);
    };
  }, [connect]);

  // Eternl's in-app browser hands the wallet over by message instead of injecting it.
  useEffect(() => {
    initCardanoDAppConnectorBridge(() => {
      setWallets(listInstalledWallets());
      connect('eternl').catch((error) => console.warn('Could not connect inside Eternl', error));
    });
  }, [connect]);

  const accountRef = useRef(account);
  accountRef.current = account;
  const refresh = useCallback(async () => {
    const connected = accountRef.current;
    if (!connected || connected.walletId === 'demo') return;
    await connect(connected.walletId);
  }, [connect]);

  const { isMainnet, stakeAddress, drepId } = account ?? {};
  useEffect(() => {
    if (!stakeAddress || isDemo) return;
    let isCurrent = true;
    setGovernance({ state: 'loading' });
    fetchGovernanceStatus(isMainnet!, stakeAddress, drepId ?? null)
      .then((status) => isCurrent && setGovernance({ state: 'ready', ...status }))
      .catch((error) => {
        console.warn('Governance lookup failed', error);
        if (isCurrent) setGovernance({ state: 'unavailable' });
      });
    return () => {
      isCurrent = false;
    };
  }, [isMainnet, stakeAddress, drepId, isDemo, lookup]);

  const connectDemo = useCallback(() => {
    attempt.current++;
    localStorage.removeItem(WALLET_KEY);
    adopt(DEMO_ACCOUNT);
    setGovernance({
      state: 'ready',
      isStakeRegistered: true,
      delegatedDrep: 'drep_always_abstain',
      isDrepRegistered: false,
      isDrepActive: false,
      drepVotingPower: 0n,
    });
  }, [adopt]);

  const setDisplayName = (name: string) => {
    if (!account) return;
    const trimmed = name.trim();
    if (trimmed) localStorage.setItem(nameKey(account.stakeAddress), trimmed);
    else localStorage.removeItem(nameKey(account.stakeAddress));
    setName(trimmed);
  };

  const isDrep = governance.state === 'ready' && governance.isDrepRegistered;
  const user = useMemo<UserProfile | null>(() => {
    if (!account) return null;
    return {
      username: displayName || (isDemo ? 'Demo visitor' : `${account.walletName} user`),
      handle: isDemo ? 'demo account' : shorten(account.stakeAddress, 9, 5),
      avatar: `${import.meta.env.BASE_URL}assets/govcircle-user-avatar.jpg`,
      // A role is shown only when the chain confirms it.
      roles: isDrep && account.drepId ? [{ type: 'DRep', id: account.drepId }] : [],
    };
  }, [account, displayName, isDemo, isDrep]);

  return (
    <UserContext.Provider
      value={{
        user,
        isConnected: !!user,
        account,
        isDemo,
        governance,
        wallets,
        isSearchingWallets,
        isWalletModalOpen,
        setWalletModalOpen,
        connect,
        connectDemo,
        refresh,
        disconnect,
        setDisplayName,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) throw new Error('useUser must be used within a UserProvider');
  return context;
};
