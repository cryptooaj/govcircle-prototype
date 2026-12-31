import type { NextRequest } from 'next/server';

import { PROFILE_ROUTE } from '@/config/routes';
import { isGoogleAvailable } from '@/features/sign-in/server/google-settings';
import { finishGoogleSignIn, siteAddress } from '@/features/sign-in/server/google-sign-in';
import { signInWithGoogle } from '@/features/sign-in/server/session';
import type { SignInProblem } from '@/features/sign-in/types';

const goTo = (path: string) =>
  new Response(null, { status: 303, headers: { Location: siteAddress(path), 'Cache-Control': 'no-store' } });

const problemPath = (problem: SignInProblem) => `${PROFILE_ROUTE}?signIn=${problem}`;

/** Google sends visitors back here. Everything in the address is untrusted until it fits the attempt. */
export async function GET({ nextUrl }: NextRequest) {
  if (!(await isGoogleAvailable())) return new Response(null, { status: 404 });
  try {
    const { google, returnTo } = await finishGoogleSignIn(nextUrl.searchParams);
    await signInWithGoogle(google);
    return goTo(returnTo);
  } catch (error) {
    if (nextUrl.searchParams.get('error') === 'access_denied') return goTo(problemPath('cancelled'));
    // Only the name of the check that failed. The error itself can hold parts of the answer.
    console.error('Google sign-in failed', (error as { code?: string }).code ?? 'no attempt in this browser');
    return goTo(problemPath('failed'));
  }
}
