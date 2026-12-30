import { useCallback, useEffect, useState } from 'react';

import { listInstalledWallets } from '../lib/cip30';
import type { InstalledWallet } from '../types';

/** Extensions add themselves at some point after the page loads. */
const SEARCH_MS = 4_000;
const SEARCH_INTERVAL_MS = 400;

export function useInstalledWallets() {
  const [wallets, setWallets] = useState<InstalledWallet[]>([]);
  const [isSearching, setIsSearching] = useState(true);

  const search = useCallback(() => {
    const found = listInstalledWallets();
    setWallets((previous) => (previous.length === found.length ? previous : found));
  }, []);

  useEffect(() => {
    const interval = setInterval(search, SEARCH_INTERVAL_MS);
    const end = setTimeout(() => {
      clearInterval(interval);
      setIsSearching(false);
    }, SEARCH_MS);
    return () => {
      clearInterval(interval);
      clearTimeout(end);
    };
  }, [search]);

  return { wallets, isSearching, search };
}
