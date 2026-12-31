'use client';

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react';

import type { DelegationChoice } from '@/features/governance/types';
import { browserStorage } from '@/lib/browser-storage';

import { useGovernanceLookup } from '../hooks/use-governance-lookup';
import { useInstalledWallets } from '../hooks/use-installed-wallets';
import { connectWallet, isAlreadyAllowed } from '../lib/cip30';
import { DEMO_ACCOUNT, isDemoAccount } from '../lib/demo-account';
import { listenForEternlBridge } from '../lib/eternl-bridge';
import type { GovernanceLookup, InstalledWallet, WalletAccount } from '../types';

import { WalletDialog } from './wallet-dialog';

const LAST_WALLET_KEY = 'govcircle:wallet';

interface WalletContextValue {
  /** Null until a wallet is connected. */
  account: WalletAccount | null;
  isDemo: boolean;
  governance: GovernanceLookup;
  /** Whom the visitor has just chosen to vote for them, until the chain shows it. */
  awaitedChoice: DelegationChoice | null;
  /** Call it once a delegation is sent. */
  awaitChoice: (choice: DelegationChoice) => void;
  installedWallets: InstalledWallet[];
  isSearchingWallets: boolean;
  /** Rejects with a message that can be shown to the visitor. */
  connect: (walletId: string) => Promise<void>;
  connectDemo: () => void;
  /** Reads the account again. */
  refresh: () => Promise<void>;
  disconnect: () => void;
  openWalletDialog: () => void;
}

const WalletContext = createContext<WalletContextValue | null>(null);

export function useWallet(): WalletContextValue {
  const context = useContext(WalletContext);
  if (!context) throw new Error('useWallet must be used inside a WalletProvider');
  return context;
}

interface WalletProviderProps {
  /** Other ways to sign in, shown below the wallets. */
  otherSignIn?: ReactNode;
  children: ReactNode;
}

export function WalletProvider({ otherSignIn, children }: WalletProviderProps) {
  const { wallets, isSearching, search } = useInstalledWallets();
  const [account, setAccount] = useState<WalletAccount | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [sentChoice, setSentChoice] = useState<{ stakeAddress: string; choice: DelegationChoice } | null>(
    null,
  );
  const ownChoice =
    sentChoice && sentChoice.stakeAddress === account?.stakeAddress ? sentChoice.choice : null;
  const governance = useGovernanceLookup(account, ownChoice?.id ?? null);
  const isChoiceOnChain = governance.state === 'ready' && governance.status.delegatedDrep === ownChoice?.id;
  /** Counts the visitor's choices, so a slow answer cannot replace a newer one. */
  const choice = useRef(0);

  const connect = useCallback(async (walletId: string) => {
    const current = ++choice.current;
    const next = await connectWallet(walletId);
    if (current !== choice.current) return;
    browserStorage.set(LAST_WALLET_KEY, walletId);
    setAccount(next);
  }, []);

  const connectDemo = useCallback(() => {
    choice.current++;
    browserStorage.remove(LAST_WALLET_KEY);
    setAccount(DEMO_ACCOUNT);
  }, []);

  const disconnect = useCallback(() => {
    choice.current++;
    browserStorage.remove(LAST_WALLET_KEY);
    setAccount(null);
  }, []);

  const refresh = useCallback(async () => {
    if (account && !isDemoAccount(account)) await connect(account.walletId);
  }, [account, connect]);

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

  return (
    <WalletContext
      value={{
        account,
        isDemo,
        governance,
        awaitedChoice: isChoiceOnChain ? null : ownChoice,
        awaitChoice: (choice) => {
          if (account) setSentChoice({ stakeAddress: account.stakeAddress, choice });
        },
        installedWallets: wallets,
        isSearchingWallets: isSearching,
        connect,
        connectDemo,
        refresh,
        disconnect,
        openWalletDialog: () => setIsDialogOpen(true),
      }}
    >
      {children}
      {isDialogOpen && <WalletDialog otherSignIn={otherSignIn} onClose={() => setIsDialogOpen(false)} />}
    </WalletContext>
  );
}
