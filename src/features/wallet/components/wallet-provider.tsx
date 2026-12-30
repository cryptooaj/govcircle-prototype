'use client';

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
} from 'react';

import { browserStorage } from '@/lib/browser-storage';
import { shorten } from '@/lib/cardano/format';

import { useGovernanceLookup } from '../hooks/use-governance-lookup';
import { useInstalledWallets } from '../hooks/use-installed-wallets';
import { connectWallet, isAlreadyAllowed } from '../lib/cip30';
import { DEMO_ACCOUNT, isDemoAccount } from '../lib/demo-account';
import { listenForEternlBridge } from '../lib/eternl-bridge';
import type { GovernanceLookup, InstalledWallet, WalletAccount, WalletProfile } from '../types';

import { WalletDialog } from './wallet-dialog';

const LAST_WALLET_KEY = 'govcircle:wallet';
const displayNameKey = (stakeAddress: string) => `govcircle:name:${stakeAddress}`;

interface WalletContextValue {
  /** Null until a wallet is connected. */
  account: WalletAccount | null;
  profile: WalletProfile | null;
  isDemo: boolean;
  governance: GovernanceLookup;
  installedWallets: InstalledWallet[];
  isSearchingWallets: boolean;
  /** Rejects with a message that can be shown to the visitor. */
  connect: (walletId: string) => Promise<void>;
  connectDemo: () => void;
  /** Reads the account again. */
  refresh: () => Promise<void>;
  disconnect: () => void;
  setDisplayName: (name: string) => void;
  openWalletDialog: () => void;
}

const WalletContext = createContext<WalletContextValue | null>(null);

export function useWallet(): WalletContextValue {
  const context = useContext(WalletContext);
  if (!context) throw new Error('useWallet must be used inside a WalletProvider');
  return context;
}

export function WalletProvider({ children }: { children: ReactNode }) {
  const { wallets, isSearching, search } = useInstalledWallets();
  const [account, setAccount] = useState<WalletAccount | null>(null);
  const [displayName, setDisplayNameState] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const governance = useGovernanceLookup(account);
  /** Counts the visitor's choices, so a slow answer cannot replace a newer one. */
  const choice = useRef(0);

  const adopt = useCallback((next: WalletAccount) => {
    setAccount(next);
    setDisplayNameState(browserStorage.get(displayNameKey(next.stakeAddress)) ?? '');
  }, []);

  const connect = useCallback(
    async (walletId: string) => {
      const current = ++choice.current;
      const next = await connectWallet(walletId);
      if (current !== choice.current) return;
      browserStorage.set(LAST_WALLET_KEY, walletId);
      adopt(next);
    },
    [adopt],
  );

  const connectDemo = useCallback(() => {
    choice.current++;
    browserStorage.remove(LAST_WALLET_KEY);
    adopt(DEMO_ACCOUNT);
  }, [adopt]);

  const disconnect = useCallback(() => {
    choice.current++;
    browserStorage.remove(LAST_WALLET_KEY);
    setAccount(null);
  }, []);

  const refresh = useCallback(async () => {
    if (account && !isDemoAccount(account)) await connect(account.walletId);
  }, [account, connect]);

  const setDisplayName = useCallback(
    (name: string) => {
      if (!account) return;
      const trimmed = name.trim();
      const key = displayNameKey(account.stakeAddress);
      if (trimmed) browserStorage.set(key, trimmed);
      else browserStorage.remove(key);
      setDisplayNameState(trimmed);
    },
    [account],
  );

  /** Reconnects the last wallet, but only if that shows no prompt and the visitor has not chosen yet. */
  const reconnect = useEffectEvent(async () => {
    const lastWallet = browserStorage.get(LAST_WALLET_KEY);
    if (choice.current > 0 || !wallets.some((wallet) => wallet.id === lastWallet)) return;
    try {
      if ((await isAlreadyAllowed(lastWallet!)) && choice.current === 0) await connect(lastWallet!);
    } catch (error) {
      console.warn('Could not reconnect the wallet', error);
    }
  });

  useEffect(() => {
    void reconnect();
  }, [wallets]);

  useEffect(() => {
    listenForEternlBridge(() => {
      search();
      connect('eternl').catch((error: unknown) => console.warn('Could not connect inside Eternl', error));
    });
  }, [connect, search]);

  const isDemo = account !== null && isDemoAccount(account);
  const isDrep = governance.state === 'ready' && governance.status.isDrepRegistered;

  const profile = useMemo<WalletProfile | null>(() => {
    if (!account) return null;
    return {
      id: account.stakeAddress,
      username: displayName || (isDemo ? 'Demo visitor' : `${account.walletName} user`),
      handle: isDemo ? 'demo account' : shorten(account.stakeAddress, 9, 5),
      avatarUrl: '/people/default-avatar.jpg',
      // A role is shown only when the chain confirms it.
      roles: isDrep && account.drepId ? [{ type: 'DRep', id: account.drepId }] : [],
    };
  }, [account, displayName, isDemo, isDrep]);

  return (
    <WalletContext
      value={{
        account,
        profile,
        isDemo,
        governance,
        installedWallets: wallets,
        isSearchingWallets: isSearching,
        connect,
        connectDemo,
        refresh,
        disconnect,
        setDisplayName,
        openWalletDialog: () => setIsDialogOpen(true),
      }}
    >
      {children}
      {isDialogOpen && <WalletDialog onClose={() => setIsDialogOpen(false)} />}
    </WalletContext>
  );
}
