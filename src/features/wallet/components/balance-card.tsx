import { CircleMark } from '@/components/ui/circle-mark';
import { formatAda } from '@/lib/cardano/format';

import { isDemoAccount } from '../lib/demo-account';
import type { WalletAccount } from '../types';

import { WalletIcon } from './wallet-icon';

function describeTokens(count: number) {
  if (count === 0) return 'No other tokens';
  return `and ${count} other ${count === 1 ? 'token' : 'tokens'}`;
}

function describeNetwork(account: WalletAccount) {
  if (isDemoAccount(account)) return 'Demo';
  return account.network === 'mainnet' ? 'Mainnet' : 'Test network';
}

export function BalanceCard({ account }: { account: WalletAccount }) {
  const { lovelace, assetCount } = account.balance;
  return (
    <section className="relative overflow-hidden rounded-xl bg-brand p-6 text-white">
      <CircleMark className="pointer-events-none absolute -right-20 -bottom-24 size-72 text-brand-soft" />
      <div className="relative">
        <div className="flex items-center gap-3">
          <WalletIcon icon={account.walletIcon} />
          <p className="font-semibold">
            {account.walletName}
            <span className="block text-sm font-normal text-white/90">{describeNetwork(account)}</span>
          </p>
        </div>
        <h2 className="mt-8 text-white/90">Balance</h2>
        <p className="text-4xl font-extrabold tracking-tight tabular-nums">
          {formatAda(lovelace)} <span className="text-2xl">ADA</span>
        </p>
        <p className="mt-1 text-white/90">{describeTokens(assetCount)}</p>
      </div>
    </section>
  );
}
