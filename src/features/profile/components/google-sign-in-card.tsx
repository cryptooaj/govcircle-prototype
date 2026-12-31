'use client';

import { BadgeCheck } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { GoogleButton } from '@/features/sign-in/components/google-button';

import { useProfile } from './profile-provider';

export function GoogleSignInCard() {
  const { google, isGoogleAvailable } = useProfile();

  return (
    <Card>
      <h2 className="text-xl font-bold">{google ? 'Signed in with Google' : 'Sign in with Google'}</h2>
      {google ? (
        <p className="mt-2 flex items-center gap-2">
          <BadgeCheck size={20} className="shrink-0 text-success" aria-hidden="true" />
          <span className="min-w-0 truncate font-semibold">{google.email ?? 'Your Google account'}</span>
        </p>
      ) : (
        <>
          <p className="mt-1 mb-4 text-muted">
            Google recognises you. Your wallet stays the proof of who you are on Cardano, so you need it to
            post and vote.
          </p>
          {isGoogleAvailable ? (
            <GoogleButton />
          ) : (
            <Button variant="secondary" disabled>
              Not available yet
            </Button>
          )}
        </>
      )}
      {google && (
        <p className="mt-2 text-[15px] text-muted">Only you see this address. GovCircle never shows it.</p>
      )}
    </Card>
  );
}
