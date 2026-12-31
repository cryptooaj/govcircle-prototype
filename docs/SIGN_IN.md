# Signing in

There are two ways in, and one session behind them.

|                | Wallet                                       | Google                                      |
| -------------- | -------------------------------------------- | ------------------------------------------- |
| Standard       | CIP-30 to connect, CIP-8 to sign a message   | OAuth 2.0 code flow with OpenID Connect     |
| Proves         | control of a Cardano account                 | control of a Google account                 |
| Good for       | reading, posting, voting, choosing a DRep    | being recognised, without a wallet at hand  |
| Never good for |                                              | anything on Cardano, or a governance role   |
| Works today    | yes, remembered once `SESSION_SECRET` is set | built and tested, off until it has a client |

Google never replaces the wallet. A vote or an opinion always belongs to a Cardano account.

## What the visitor sees

1. **Sign in** in the header opens one dialog: the wallets in this browser, then Google, then the demo account. Without
   a Google client the button says **Connect wallet** and Google is not shown.
2. With a **wallet** the visitor approves the connection. That is enough to look around. The profile then offers to add
   the account, which asks the wallet for a signature. It costs nothing.
3. With **Google** the visitor picks an account there and returns to the page they left. The profile shows the address
   and asks for a wallet as the next step.
4. **Sign out** ends the session and disconnects the wallet.

When something goes wrong, the visitor lands on the profile with one sentence that says what to do. After "Cancel" at
Google, nothing has changed.

## Google, step by step

```
Browser                     GovCircle server                         Google
  │ POST /api/sign-in/google       │                                    │
  │ ─────────────────────────────► │ makes state, nonce, code verifier  │
  │ ◄───────────────────────────── │ seals them in a 10-minute cookie   │
  │ opens Google with state, nonce and the hash of the verifier ──────► │
  │ ◄───────────────────────────── returns with code and state ──────── │
  │ GET /api/sign-in/google/callback                                    │
  │ ─────────────────────────────► │ compares state with the cookie     │
  │                                │ code + verifier + secret ────────► │
  │                                │ ◄──────────────── identity token   │
  │ ◄───────────────────────────── │ checks it, seals the session       │
```

- The server uses `openid-client`, a certified library. Nothing of the protocol is written by hand.
- It asks for `openid email` only: no name, no picture, no contacts. The access token is dropped at once.
- Google's `sub` identifies the person. The email address is shown to them alone and never used as a key, because an
  address can move to someone else.

## A wallet, step by step

1. The page asks for a one-time code. The server seals the same code in a 10-minute cookie.
2. The wallet signs a readable sentence with the account, the profile, the time, the site and the code.
3. The server builds the sentence again, checks the signature and that the key belongs to the account, and spends the
   code. Then it adds the account to the session.

Stake pool and committee keys are signed on another computer, so they use the time in place of a code, and count for the
open tab only.

## The session

One cookie, `__Host-session`: encrypted with AES-256-GCM, `HttpOnly`, `Secure`, `SameSite=Lax`, valid for seven days. It
holds Google's `sub`, the email address and up to ten proven accounts. There is no database yet, and that sets the
limits:

- A session lives in one browser. Google does not yet bring a profile back on another device.
- Signing out ends it in that browser. A stolen cookie would work until it expires, so the time is short. A new
  `SESSION_SECRET` signs everyone out.

## Rules for joining

| Case                                                    | What happens                                               |
| ------------------------------------------------------- | ---------------------------------------------------------- |
| First wallet                                            | It becomes the person's main account                       |
| Another wallet, while signed in                         | Joins the same person after its own signature              |
| Google, while wallets are remembered                    | Joins the same person                                      |
| Another Google account in the same browser              | A new session. The earlier wallets do not move to it       |
| The session ended while a page stayed open              | The signature is refused, and the visitor reloads the page |
| The wallet or Google account already belongs to someone | Needs the database: refuse, and offer to sign in as them   |
| The last way in is removed                              | Needs the database: refuse, so nobody loses their profile  |
| Two emails that look the same                           | Never joined by email                                      |

## Threats

| Threat                                          | Answer                                                                        |
| ----------------------------------------------- | ----------------------------------------------------------------------------- |
| Someone feeds a visitor their own Google answer | `state` must fit the sealed cookie of the browser that asked                  |
| A stolen or swapped code                        | PKCE with S256, and the client secret on the server                           |
| A forged or replayed identity token             | Signature, issuer, audience, expiry and `nonce` are checked                   |
| A link that sends the visitor to another site   | Only paths of this site are accepted, and Google returns to one address       |
| A script reads the session                      | `HttpOnly`, encryption and the strict policy                                  |
| Another site sends a request                    | `SameSite=Lax`, JSON only, and `Sec-Fetch-Site` must be the same origin       |
| A wallet signature is used again                | The code works once and in one browser                                        |
| A false site asks for the signature             | The sentence names the site, so the wallet shows it. The visitor must read it |
| Codes or addresses end up in a log              | Only the name of the failed check is logged                                   |

`e2e/sign-in.spec.ts` plays these attacks against a stand-in for Google.

## Where it does not work

- **Inside a wallet app on a phone**, because Google's policy does not allow its sign-in in embedded browsers. The dialog
  says so.
- **Inside the dApp browser of a desktop wallet**, the site runs in a frame and browsers keep its cookies back. A wallet
  still connects and signs, and the account lasts until the tab is reloaded.
- **On preview addresses**, because Google returns to one address only.

## To switch it on

`.env.example` lists the variables. In the Google Cloud console, create an OAuth client of the type "Web application" with
this redirect address, and publish the consent screen with links to a privacy policy and terms:

```
https://<the domain>/api/sign-in/google/callback
```

The client secret goes into the server's settings only.

## When the Java backend arrives

Recommended: Next.js keeps the cookie and the talk with Google, and the backend keeps the people. After a sign-in, this
server passes the verified `sub` or account to the backend over a private connection and receives a session id, which
takes the place of the data in the cookie. The browser never holds a token. Only the inside of
`features/sign-in/server/session.ts` changes, and it brings profiles on any device, ending a session everywhere and the
rules above that need a database.

The other way is to let the backend talk to Google itself. The steps and the checks stay the same.
