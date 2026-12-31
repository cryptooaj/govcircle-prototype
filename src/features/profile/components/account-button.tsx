'use client';

import { CircleUser, LogIn, Wallet } from 'lucide-react';
import Link from 'next/link';

import { Avatar } from '@/components/ui/avatar';
import { Button, ButtonLink } from '@/components/ui/button';
import { PROFILE_ROUTE } from '@/config/routes';
import { useWallet } from '@/features/wallet/components/wallet-provider';

import { useProfile } from './profile-provider';

/** In the header: opens the ways to sign in, or shows who is here. */
export function AccountButton() {
  const { openWalletDialog } = useWallet();
  const { viewer, google, isGoogleAvailable } = useProfile();

  if (!viewer && google) {
    return (
      <ButtonLink href={PROFILE_ROUTE} variant="secondary" icon={<CircleUser size={18} />}>
        Profile
      </ButtonLink>
    );
  }
  if (!viewer) {
    return isGoogleAvailable ? (
      <Button onClick={openWalletDialog} icon={<LogIn size={18} />}>
        Sign in
      </Button>
    ) : (
      <Button onClick={openWalletDialog} icon={<Wallet size={18} />}>
        Connect<span className="-ml-1 hidden sm:inline">wallet</span>
      </Button>
    );
  }
  return (
    <Link
      href={PROFILE_ROUTE}
      aria-label={`Open profile of ${viewer.username}`}
      className="flex min-h-11 items-center gap-2 rounded-lg border border-border px-1.5 transition-colors hover:border-primary sm:pr-3"
    >
      <Avatar src={viewer.avatarUrl} />
      <span className="hidden max-w-36 leading-tight sm:block">
        <span className="block truncate text-sm font-semibold">{viewer.username}</span>
        <span className="block truncate text-[13px] text-muted">{viewer.handle}</span>
      </span>
    </Link>
  );
}
