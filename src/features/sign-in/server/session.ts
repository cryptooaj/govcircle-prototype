import 'server-only';

import { z } from 'zod';

import type { RememberedAccount, SignInState } from '../types';

import { isGoogleAvailable } from './google-settings';
import { sealedCookie } from './sealed-cookie';

/** Short, because without a database a session cannot be ended from another device. */
const SESSION_SECONDS = 7 * 24 * 60 * 60;

/** A cookie holds about 4,000 characters. */
const MAX_ACCOUNTS = 10;

const sessionSchema = z.strictObject({
  /** Google's `sub` identifies the person. An email address can move to someone else. */
  google: z.strictObject({ subject: z.string(), email: z.string().nullable() }).nullable(),
  accounts: z.array(z.strictObject({ stakeAddress: z.string(), walletName: z.string() })),
});

type Session = z.infer<typeof sessionSchema>;

const sessionCookie = sealedCookie('session', sessionSchema, SESSION_SECONDS);

const EMPTY: Session = { google: null, accounts: [] };

export async function getSignInState(): Promise<SignInState> {
  const { google, accounts } = (await sessionCookie.read()) ?? EMPTY;
  return {
    isGoogleAvailable: await isGoogleAvailable(),
    google: google && { email: google.email },
    accounts,
  };
}

/** Adds Google to the person who is signed in. Another Google account is another person, who starts afresh. */
export async function signInWithGoogle(google: NonNullable<Session['google']>): Promise<void> {
  const current = (await sessionCookie.read()) ?? EMPTY;
  const isSamePerson = !current.google || current.google.subject === google.subject;
  await sessionCookie.write({ google, accounts: isSamePerson ? current.accounts : [] });
}

/**
 * Remembers an account. Call it only after its signature over a one-time code is verified.
 * `personId` is the account that the visitor saw as the person's first one when they signed.
 */
export async function rememberAccount(
  account: RememberedAccount,
  personId: string,
): Promise<'remembered' | 'session-changed' | 'too-many-accounts'> {
  const session = (await sessionCookie.read()) ?? EMPTY;
  const { accounts } = session;
  if ((accounts[0]?.stakeAddress ?? account.stakeAddress) !== personId) return 'session-changed';
  if (accounts.some(({ stakeAddress }) => stakeAddress === account.stakeAddress)) return 'remembered';
  if (accounts.length >= MAX_ACCOUNTS) return 'too-many-accounts';
  await sessionCookie.write({ ...session, accounts: [...accounts, account] });
  return 'remembered';
}

export async function forgetAccount(stakeAddress: string): Promise<void> {
  const session = await sessionCookie.read();
  if (!session) return;
  const accounts = session.accounts.filter((account) => account.stakeAddress !== stakeAddress);
  if (accounts.length > 0 || session.google) await sessionCookie.write({ ...session, accounts });
  else await sessionCookie.clear();
}

export const signOut = () => sessionCookie.clear();
