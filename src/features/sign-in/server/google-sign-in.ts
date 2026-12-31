import 'server-only';

import * as openid from 'openid-client';
import { z } from 'zod';

import { getGoogleSettings, type GoogleSettings } from './google-settings';
import { sealedCookie } from './sealed-cookie';

const CALLBACK_PATH = '/api/sign-in/google/callback';

const ATTEMPT_SECONDS = 10 * 60;

/** What Google's answer must fit. The cookie ties the answer to the browser that asked. */
const attemptCookie = sealedCookie(
  'google-attempt',
  z.strictObject({
    state: z.string(),
    nonce: z.string(),
    codeVerifier: z.string(),
    returnTo: z.string(),
  }),
  ATTEMPT_SECONDS,
);

let configuration: Promise<openid.Configuration> | null = null;

/** Reads Google's published addresses and keys, and keeps them while this server runs. */
function getConfiguration({ issuer, clientId, clientSecret }: GoogleSettings): Promise<openid.Configuration> {
  configuration ??= openid
    .discovery(issuer, clientId, undefined, openid.ClientSecretPost(clientSecret), {
      execute: [
        // Checks the signature of the identity token too, not only the connection it came through.
        openid.enableNonRepudiationChecks,
        ...(issuer.protocol === 'http:' ? [openid.allowInsecureRequests] : []),
      ],
    })
    .catch((error: unknown) => {
      configuration = null;
      throw error;
    });
  return configuration;
}

function requireSettings(): GoogleSettings {
  const settings = getGoogleSettings();
  if (!settings) throw new Error('Google sign-in is not set up');
  return settings;
}

/** Remembers a new attempt in this browser and returns the page of Google to open. */
export async function startGoogleSignIn(returnTo: string): Promise<URL> {
  const settings = requireSettings();
  const google = await getConfiguration(settings);
  const attempt = {
    state: openid.randomState(),
    nonce: openid.randomNonce(),
    codeVerifier: openid.randomPKCECodeVerifier(),
    returnTo,
  };
  await attemptCookie.write(attempt);

  return openid.buildAuthorizationUrl(google, {
    redirect_uri: new URL(CALLBACK_PATH, settings.siteUrl).href,
    // The least that works: who it is, and an address that the visitor recognises.
    scope: 'openid email',
    state: attempt.state,
    nonce: attempt.nonce,
    code_challenge: await openid.calculatePKCECodeChallenge(attempt.codeVerifier),
    code_challenge_method: 'S256',
    // On a shared computer nobody lands in someone else's account.
    prompt: 'select_account',
  });
}

/** Checks Google's answer. Rejects unless every check passes. The tokens are dropped at once. */
export async function finishGoogleSignIn(answer: URLSearchParams) {
  const attempt = await attemptCookie.read();
  await attemptCookie.clear();
  if (!attempt) throw new Error('No sign-in was started in this browser');

  const settings = requireSettings();
  const callback = new URL(CALLBACK_PATH, settings.siteUrl);
  callback.search = answer.toString();
  const tokens = await openid.authorizationCodeGrant(await getConfiguration(settings), callback, {
    expectedState: attempt.state,
    expectedNonce: attempt.nonce,
    pkceCodeVerifier: attempt.codeVerifier,
    idTokenExpected: true,
  });

  const { sub, email, email_verified } = tokens.claims()!;
  return {
    google: { subject: sub, email: email_verified === true && typeof email === 'string' ? email : null },
    returnTo: attempt.returnTo,
  };
}

/** The page to open next, always on the address that Google returns to. */
export const siteAddress = (path: string) => new URL(path, requireSettings().siteUrl).href;
