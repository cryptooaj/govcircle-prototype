import 'server-only';

import { randomBytes } from 'node:crypto';

import { headers } from 'next/headers';
import { z } from 'zod';

import type { WalletChallenge } from '../types';

import { canSealCookies, sealedCookie } from './sealed-cookie';

/** Time enough to find the wallet's password. */
const CHALLENGE_SECONDS = 10 * 60;

const challengeCookie = sealedCookie(
  'wallet-challenge',
  z.strictObject({ code: z.string() }),
  CHALLENGE_SECONDS,
);

/** Gives this browser a code to sign, in place of any earlier one. Null when nothing can be remembered. */
export async function issueChallengeCode(): Promise<string | null> {
  if (!canSealCookies()) return null;
  const code = randomBytes(16).toString('hex');
  await challengeCookie.write({ code });
  return code;
}

/** The challenge that this browser was given. It works once. */
export async function takeChallenge(): Promise<WalletChallenge | null> {
  const challenge = await challengeCookie.read();
  if (!challenge) return null;
  await challengeCookie.clear();
  return { site: (await headers()).get('host') ?? '', code: challenge.code };
}
