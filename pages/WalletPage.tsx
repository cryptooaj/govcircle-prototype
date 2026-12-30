import React, { useState } from 'react';
import { ArrowUpRight, Check, Copy, LogOut, RefreshCw, TriangleAlert, Wallet } from 'lucide-react';
import { CircleMark } from '../components/Brand/CircleMark';
import { Button } from '../components/Button/Button';
import { Card } from '../components/Card/Card';
import { WalletIcon } from '../components/Modals/WalletModal';
import { Navigate } from '../components/Navbar/navigation';
import { PageHeader } from '../components/Page/PageHeader';
import { RoleBadge } from '../components/RoleBadge/RoleBadge';
import { StatusBadge } from '../components/Status/StatusBadge';
import { Governance, useUser } from '../contexts/UserContext';
import { opinionData } from '../data/opinions';
import { formatAda, shorten } from '../lib/cardano/codec';
import { WalletAccount } from '../lib/cardano/cip30';

const CopyableId: React.FC<{ label: string; value: string }> = ({ label, value }) => {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (error) {
      console.warn('Could not copy', error);
    }
  };
  return (
    <div className="flex items-center justify-between gap-3 border-t border-border py-2 first:border-0">
      <div className="min-w-0">
        <p className="text-sm text-textSecondary">{label}</p>
        <p className="truncate font-semibold" title={value}>
          {shorten(value, 16, 8)}
        </p>
      </div>
      <Button variant="ghost" iconOnly aria-label={copied ? 'Copied' : `Copy ${label.toLowerCase()}`} onClick={copy}>
        {copied ? <Check size={18} className="text-success" /> : <Copy size={18} />}
      </Button>
    </div>
  );
};

function describeDelegation(drep: string | null): { title: string; text: string } {
  if (!drep) {
    return {
      title: 'You have not delegated your vote',
      text: 'Choose a DRep to vote for you, or register as one. Until then your ADA has no voice in governance votes.',
    };
  }
  if (drep === 'drep_always_abstain') {
    return { title: 'Your vote is set to abstain', text: 'Your ADA is left out of DRep votes until you choose a DRep.' };
  }
  if (drep === 'drep_always_no_confidence') {
    return {
      title: 'Your vote is set to no confidence',
      text: 'Your ADA counts as Yes on motions of no confidence and No on every other action.',
    };
  }
  return { title: 'You are represented by a DRep', text: shorten(drep, 16, 8) };
}

const GovernanceCard: React.FC<{ account: WalletAccount; governance: Governance; onRetry: () => void }> = ({
  account,
  governance,
  onRetry,
}) => {
  if (governance.state === 'loading') {
    return (
      <Card>
        <h2 className="mb-4 text-xl font-bold">Your voice in governance</h2>
        <p role="status" className="animate-pulse text-textSecondary">
          Looking up your delegation on Cardano…
        </p>
      </Card>
    );
  }
  if (governance.state === 'unavailable') {
    return (
      <Card>
        <h2 className="mb-2 text-xl font-bold">Your voice in governance</h2>
        <p className="mb-4 text-textSecondary">
          Your wallet is connected, but the chain lookup did not answer. Your delegation may still be in place.
        </p>
        <Button variant="secondary" onClick={onRetry} iconLeft={<RefreshCw size={17} />}>
          Try again
        </Button>
      </Card>
    );
  }

  const delegation = describeDelegation(governance.delegatedDrep);
  return (
    <Card>
      <h2 className="text-xl font-bold">Your voice in governance</h2>
      <div className="mt-4 rounded-xl bg-surface-secondary p-4">
        <p className="text-lg font-bold">{delegation.title}</p>
        <p className="mt-1 text-textSecondary">{delegation.text}</p>
      </div>
      <dl className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <dt className="text-sm text-textSecondary">Stake key</dt>
          <dd className="font-semibold">{governance.isStakeRegistered ? 'Registered' : 'Not registered yet'}</dd>
        </div>
        <div>
          <dt className="text-sm text-textSecondary">Are you a DRep?</dt>
          <dd className="font-semibold">
            {governance.isDrepRegistered
              ? `Yes, ${governance.isDrepActive ? 'active' : 'inactive'}, with ${formatAda(governance.drepVotingPower)} ADA`
              : account.drepId
                ? 'No, not registered'
                : 'Unknown, this wallet shares no DRep key'}
          </dd>
        </div>
      </dl>
      <a
        href={account.isMainnet ? 'https://gov.tools' : 'https://preprod.gov.tools'}
        target="_blank"
        rel="noreferrer"
        className="mt-4 inline-flex min-h-11 items-center gap-1.5 font-semibold text-primary hover:underline"
      >
        Change your delegation in GovTool
        <ArrowUpRight size={17} aria-hidden="true" />
      </a>
    </Card>
  );
};

export const WalletPage: React.FC<{ onNavigate: Navigate }> = ({ onNavigate }) => {
  const { user, account, isDemo, governance, refresh, disconnect, setDisplayName, setWalletModalOpen } = useUser();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState('');

  if (!user || !account) {
    return (
      <div className="mx-auto max-w-lg py-10 text-center">
        <CircleMark className="mx-auto mb-6 size-32 text-primary" />
        <h1 className="text-3xl font-extrabold tracking-tight">No wallet connected</h1>
        <p className="mt-3 mb-6 text-textSecondary">
          Connect a Cardano wallet to see your balance, who votes for you, and the opinions you have written.
        </p>
        <Button onClick={() => setWalletModalOpen(true)} iconLeft={<Wallet size={18} />}>
          Connect wallet
        </Button>
      </div>
    );
  }

  const handleRefresh = async () => {
    setError('');
    setIsRefreshing(true);
    try {
      await refresh();
    } catch (reason) {
      setError((reason as Error).message);
    } finally {
      setIsRefreshing(false);
    }
  };

  const mine = opinionData.filter((opinion) => opinion.owner.handle === user.handle);
  const { assetCount, lovelace } = account.balance;

  return (
    <>
      <PageHeader title="Your wallet" description="What GovCircle can see about your account.">
        {!isDemo && (
          <Button
            variant="secondary"
            disabled={isRefreshing}
            onClick={handleRefresh}
            iconLeft={<RefreshCw size={17} className={isRefreshing ? 'animate-spin' : ''} />}
          >
            Refresh
          </Button>
        )}
        <Button variant="secondary" onClick={disconnect} iconLeft={<LogOut size={17} />}>
          Disconnect
        </Button>
      </PageHeader>

      {(isDemo || !account.isMainnet || error) && (
        <div className="mb-4 space-y-3">
          {error && (
            <p role="alert" className="rounded-lg bg-error/10 px-4 py-3 text-error">
              {error}
            </p>
          )}
          {isDemo && (
            <p className="flex gap-3 rounded-lg bg-warning/10 px-4 py-3 text-warning">
              <TriangleAlert size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
              This is a demo account with made-up figures. No wallet is connected.
            </p>
          )}
          {!account.isMainnet && (
            <p className="flex gap-3 rounded-lg bg-warning/10 px-4 py-3 text-warning">
              <TriangleAlert size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
              Your wallet is on a test network, so these figures have no value. Delegation is looked up on preprod.
            </p>
          )}
        </div>
      )}

      <div className="grid items-start grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[1fr_1.35fr]">
        <div className="space-y-4">
          <section className="relative overflow-hidden rounded-xl bg-[#0047b3] p-6 text-white">
            <CircleMark className="pointer-events-none absolute -right-20 -bottom-24 size-72 text-[#3a7be8]" />
            <div className="relative">
              <div className="flex items-center gap-3">
                <WalletIcon icon={account.walletIcon} size={40} />
                <p className="font-semibold capitalize">
                  {account.walletName}
                  <span className="block text-sm font-normal text-white/90 normal-case">
                    {isDemo ? 'Demo' : account.isMainnet ? 'Mainnet' : 'Test network'}
                  </span>
                </p>
              </div>
              <h2 className="mt-8 text-white/90">Balance</h2>
              <p className="text-4xl font-extrabold tracking-tight tabular-nums">
                {formatAda(lovelace)} <span className="text-2xl">ADA</span>
              </p>
              <p className="mt-1 text-white/90">
                {assetCount === 0 ? 'No other tokens' : `and ${assetCount} other ${assetCount === 1 ? 'token' : 'tokens'}`}
              </p>
            </div>
          </section>

          {!isDemo && (
            <Card className="!py-3">
              <CopyableId label="Address" value={account.address} />
              <CopyableId label="Stake address" value={account.stakeAddress} />
              {account.drepId && <CopyableId label="DRep ID" value={account.drepId} />}
            </Card>
          )}
        </div>

        <div className="space-y-4">
          <GovernanceCard account={account} governance={governance} onRetry={handleRefresh} />

          <Card>
            <h2 className="mb-4 text-xl font-bold">How you appear to others</h2>
            <form
              key={account.stakeAddress}
              className="flex flex-col gap-3 sm:flex-row sm:items-end"
              onSubmit={(event) => {
                event.preventDefault();
                setDisplayName(new FormData(event.currentTarget).get('name') as string);
              }}
            >
              <label className="flex-1 text-sm font-semibold">
                Display name
                <input
                  id="display-name"
                  name="name"
                  defaultValue={user.username}
                  maxLength={40}
                  autoComplete="nickname"
                  className="field mt-1 font-normal"
                />
              </label>
              <Button type="submit" variant="secondary">
                Save name
              </Button>
            </form>
            <p className="mt-3 flex flex-wrap items-center gap-2 text-[15px] text-textSecondary" role="status">
              Posting as <strong className="text-textPrimary">{user.username}</strong> {user.handle}
              {user.roles.map((role) => (
                <RoleBadge key={role.type} role={role} />
              ))}
            </p>
          </Card>

          <Card>
            <h2 className="mb-3 text-xl font-bold">Your opinions</h2>
            {mine.length === 0 ? (
              <p className="text-textSecondary">You have not published an opinion yet.</p>
            ) : (
              <ul>
                {mine.map((opinion) => (
                  <li key={opinion.id} className="border-t border-border first:border-0">
                    <button
                      type="button"
                      onClick={() => onNavigate('opinion-detail', opinion.id)}
                      className="flex min-h-12 w-full items-center gap-3 py-2 text-left hover:text-primary"
                    >
                      <span className="flex-1 truncate">{opinion.intent}</span>
                      <StatusBadge status={opinion.status} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <Button className="mt-4" onClick={() => onNavigate('new-opinion')}>
              Write an opinion
            </Button>
          </Card>
        </div>
      </div>
      <p className="mt-6 text-sm text-textSecondary">
        Balance and addresses come from your wallet. Delegation is looked up through Koios, a public Cardano service, which
        receives your stake address.
      </p>
    </>
  );
};
