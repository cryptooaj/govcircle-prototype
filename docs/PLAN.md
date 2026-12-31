# GovCircle plan

Work through this one phase at a time with `/govcircle-next` or the `govcircle-builder` agent.
A phase is `done`, `next`, `open`, `waiting` or `needs decision`. A `needs decision` phase starts with a
conversation with the owner, and the answer goes under "Decisions". A `waiting` phase needs something from
the owner first.

[ARCHITECTURE.md](ARCHITECTURE.md) holds the structure, the naming and the security rules. They apply to
every phase.

## Phases

### 1. Visual identity, pages and wallet: `done`

Cobalt from the logo leads and red stays with the wordmark. Light and dark, usable at 390px, contrast of
4.5:1 or better. Wallet connection by CIP-30 and CIP-95, read only: discovery, refusal, account switch,
reconnect, demo account.

### 2. Next.js: `done`

The whole frontend runs on Next.js 16 with the App Router. Real addresses for every page, server components,
one data layer, enforced import rules, a strict Content-Security-Policy, validated input, unit and browser tests.

### 2a. Constitutions, views and profile: `done`

- The home page lists constitutions of countries and blockchains. Cardano is the first that is open.
- A general and a professional view on every page.
- A profile that joins several accounts into one person. Accounts are proven with a wallet signature, SPO and CC
  roles with an offline signature.

### 3. A real wallet: `waiting`

The owner connects a real wallet on the preview deployment, on desktop and in a wallet app's browser on a
phone. Also add a second account in the profile, and prove a role with `cardano-signer`. Tests use a simulated
wallet, so this is the one thing they cannot show.

### 4. Backend: `waiting`

The backend is written in Java. Waiting for access to its repository. Then:

- read its API and compare its vocabulary with the `types.ts` files;
- replace the sample data inside the repositories, see "Data, and where the backend connects";
- sign in with a wallet signature (CIP-8 `signData`) that the backend verifies;
- save opinions, comments and reactions there;
- save profiles there: picture, linked accounts and proven roles.

### 5. Photos in sample content: `open`

The names, handles and ids are made up now. The photos are still those of real community members. The owner wants to
replace them later. This has to happen before the site is announced.

### 5a. Signing in: `waiting`

The flow for Google and for wallets is designed in `docs/SIGN_IN.md`, built and tested against a stand-in for Google. It
is off until the server has its settings. The owner:

- sets `SESSION_SECRET` on the server, so that proven wallets survive a reload;
- creates a Google OAuth client, once the domain and the pages for privacy and terms exist, see phase 6;
- decides where people are saved. Recommended: Next.js keeps the cookie and the talk with Google, and the Java backend
  keeps the people.

### 6. Production launch: `needs decision`

- Merge to `main`. This replaces the public site at https://govcircle.vercel.app.
- Domain: `govcircle.space`. Its certificate expired on 18 August 2026. Why it was not renewed is not known.
  Fix: add the domain to the Vercel project, point the web records to the values that Vercel shows, and turn the CDN
  proxy off for them. Vercel then issues the certificate. Leave the nameservers and the mail records (MX, TXT) alone.
- Vercel Firewall: a rate limit on everything under `/api`.
- Run `npm run check` and `npm run test:e2e` before the merge, and turn on GitHub's security updates for packages.

### 7. Real governance data: `open`

Skill: `governance-guide`. The vote percentages, the submission transaction (the same hash on every version) and
"592-now" are placeholders, and the constitution text is not checked against the ratified documents. Once the
backend is known, decide whether this data comes from it.

### 8. Voting on proposals: `done` on preprod, mainnet `waiting`

Live proposals from Cardano with their text, deadline and results. DReps vote with their wallet, ADA holders see how
their DRep voted, pools and the committee get commands for their offline keys.

The owner votes once with a real wallet on preprod. After that and an explicit yes, add `mainnet` in
`features/voting/lib/voting-networks.ts`.

### 8a. Delegation: `done` on preprod, mainnet `waiting`

ADA holders choose a DRep, abstain or no confidence at `/cardano/delegation`. The dialog shows the exact fee and deposit
before the wallet opens, and the profile follows until the chain shows the new choice.

The owner delegates once with a real wallet on preprod, best with a new account too, because that one pays the deposit.
After that and an explicit yes, add `mainnet` in `features/delegation/lib/delegation-networks.ts`. The button on the page
of every DRep then replaces the link to GovTool.

### 8b. More for DReps: `open`

Registering as a DRep, and a published reason with a vote (CIP-100), which needs a place to host the text.

### 9. Actors: `done`

Lists of DReps, pool operators and the committee, with a record of each: votes, reasons, timing and voting power, and
charts to explore them. Left out because they need the backend: badges, discussions and following someone.

### 9a. Motion: `done`

Every page answers a press, arrives in one short wave and says when it is loading. The rules are under "Motion" in
`docs/ARCHITECTURE.md`. People who ask their device for less motion get fades only.

### 10. Planned areas: `needs decision`

Circle, Treasury, Analytics. Pick the next one.

## Backlog

The owner accepted all of these. Voting came first.

| #   | Feature                                                                    | State             |
| --- | -------------------------------------------------------------------------- | ----------------- |
| 1   | Discussion on every clause                                                 | needs the backend |
| 2   | Which clauses a real proposal touches                                      | open              |
| 3   | Support for an amendment, shown separately for DReps, SPOs and ADA holders | needs the backend |
| 4   | A plain summary of each clause and change, with a link to the original     | open              |
| 5   | Live proposals with deadline and results                                   | done              |
| 6   | Reasons of DReps and the committee side by side                            | open              |
| 7   | Record of each DRep                                                        | done              |
| 8   | Find a DRep who thinks like you, with a few questions                      | open              |
| 9   | Notifications                                                              | needs the backend |
| 10  | Voting and delegation inside the site                                      | done on preprod   |
| 11  | Turn a popular amendment into a proposal on chain                          | open              |
| 12  | Compare constitutions by topic                                             | open              |
| 13  | Track what the treasury spends                                             | open              |

## Decisions

- The frontend is entirely Next.js, on the latest stable version, and is hosted on Vercel. GitHub Pages is no
  longer used.
- Structure, naming and clean code matter. Security comes first in every change.
- The backend is in Java and comes later. The frontend is the focus until there is access to it.
- Tests run only for the pages that changed. Small changes do not run the whole suite. See `CLAUDE.md`.
- Sample people have made-up names. The placeholder photos stay for now and are replaced later.
- GovCircle is for many constitutions, of countries and of blockchains. Cardano is one of them.
- There is a general and a professional view. The general view stays simple on every page.
- Work is tracked as tasks on GitHub, and a separate agent, `govcircle-task-manager`, keeps them.
- GovCircle is for everyone in governance: ADA holders, DReps, the Constitutional Committee and SPOs.
- Voting happens inside the site, not through a link to another tool, and is the first priority.
- The domain is `govcircle.space`. The owner fixes it later.

## Log

- Redesign and wallet connection built and deployed. Vercel made the project's first deployment a production
  one, although a preview was requested, so the redesign is public at https://govcircle.vercel.app. `main` still
  holds the old design. Pushes to other branches create previews.
- Removed two joke test strings from the constitution text of versions 2 and 2.3.
- Moved to Next.js. The sample texts and the computed changes between versions are the same as before.
  Event times are now real dates in UTC, and links in events must be web addresses.
- Like, dislike and reply did nothing without a wallet and did not say why. They now ask for one. The contents of the
  constitution stay in reach on a phone.
- Added the list of constitutions, the two views and the profile. The page `/wallet` became `/profile`, and Cardano's
  pages moved below `/cardano`.
- Added open proposals and voting on preprod. Votes on mainnet stay off until one real wallet has voted on preprod.
- Built the sign-in flow: Google with OAuth 2.0, wallets with a one-time code, one sealed session cookie.
- Added choosing a representative on preprod. Votes and delegations now share one builder and one dialog.
- Added the actors. Koios calls every change of a pool a registration, so the start of a pool is worked out from who had
  voting power when governance began. Before that, far too many pools seemed to vote regularly.
- Added motion to every page, after the skill `emil-design-eng`. The package `tw-animate-css` is gone: one file of our own
  holds every rule, and dialogs can now leave visibly too.
