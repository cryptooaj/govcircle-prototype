/** What the browser may know about the session. The cookie itself is sealed and out of reach of scripts. */
export interface SignInState {
  /** False until the server has a Google client, and on addresses that Google does not return to. */
  isGoogleAvailable: boolean;
  google: GoogleAccount | null;
  /** The first one identifies the person. */
  accounts: RememberedAccount[];
}

export interface GoogleAccount {
  /** Null when Google has not verified it. */
  email: string | null;
}

/** A Cardano account whose key has signed a one-time code from the server. */
export interface RememberedAccount {
  stakeAddress: string;
  walletName: string;
}

/** Ties a wallet signature to one site and one attempt. */
export interface WalletChallenge {
  site: string;
  code: string;
}

/** Why a visitor came back from Google without being signed in. */
export type SignInProblem = 'cancelled' | 'failed';
