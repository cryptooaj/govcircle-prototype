import 'server-only';

import { headers } from 'next/headers';

import { canSealCookies } from './sealed-cookie';

export interface GoogleSettings {
  issuer: URL;
  clientId: string;
  clientSecret: string;
  /** Google returns visitors to this address only. */
  siteUrl: URL;
}

const isLocal = ({ hostname }: URL) => hostname === 'localhost';
const isSafe = (url: URL) => url.protocol === 'https:' || isLocal(url);

/** Null until the owner has set up a Google client on the server. */
export function getGoogleSettings(): GoogleSettings | null {
  const { GOOGLE_CLIENT_ID: clientId, GOOGLE_CLIENT_SECRET: clientSecret, SITE_URL } = process.env;
  if (!clientId || !clientSecret || !SITE_URL || !canSealCookies()) return null;
  // Browser tests put their own service in Google's place.
  const issuer = new URL(process.env.GOOGLE_ISSUER_URL ?? 'https://accounts.google.com');
  const siteUrl = new URL(SITE_URL);
  if (!isSafe(issuer) || !isSafe(siteUrl)) throw new Error('Google sign-in needs https addresses');
  return { issuer, clientId, clientSecret, siteUrl };
}

/** Preview addresses are left out: Google would return the visitor to another site, without the cookie. */
export async function isGoogleAvailable(): Promise<boolean> {
  return getGoogleSettings()?.siteUrl.host === (await headers()).get('host');
}
