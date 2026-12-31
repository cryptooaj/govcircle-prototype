import { postJson } from '@/lib/http/post-json';

/** Inside a wallet's own dApp browser the site runs in a frame, where browsers keep back its cookies. */
export const isFramed = () => window.self !== window.top;

/** Sends the visitor to Google. Throws an error whose message can be shown to the visitor. */
export async function goToGoogle(): Promise<void> {
  if (isFramed()) {
    throw new Error('Google does not open inside a wallet. Open GovCircle in its own browser tab.');
  }
  const returnTo = location.pathname + location.search;
  const response = await postJson('/api/sign-in/google', { returnTo }).catch(() => null);
  if (!response?.ok)
    throw new Error('Google does not answer now. Try again in a moment, or use your wallet.');
  const { url } = (await response.json()) as { url: string };
  location.assign(url);
}

/** A one-time code for the wallet to sign. Null when the server keeps no sessions. */
export async function requestChallengeCode(): Promise<string | null> {
  if (isFramed()) return null;
  const response = await postJson('/api/sign-in-challenges', {}).catch(() => null);
  if (!response?.ok) throw new Error('GovCircle did not answer. Try again in a moment.');
  return ((await response.json()) as { code: string | null }).code;
}

export async function requestSignOut(): Promise<void> {
  const response = await postJson('/api/sign-out', {}).catch(() => null);
  if (!response?.ok) throw new Error('You are still signed in, because GovCircle did not answer. Try again.');
}

export async function requestUnlink(stakeAddress: string): Promise<void> {
  const response = await postJson('/api/unlinked-accounts', { stakeAddress }).catch(() => null);
  if (!response?.ok) throw new Error('The wallet was not removed. Try again in a moment.');
}
