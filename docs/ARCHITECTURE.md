# Architecture

Next.js 16 with the App Router, React 19 and TypeScript, hosted on Vercel. This repository is the
frontend. The backend is a separate Java service that is not connected yet.

## Layers

```
src/
  app/          Routes only: a page fetches data and puts components together
  features/     One folder per part of the product
    communities/    the countries and blockchains that have a constitution
    constitution/   versions, text, contents, votes
    amendments/     what changes: comparing, showing and proposing
    opinions/       opinions, events, comments
    actors/         DReps, pools and the committee: lists, records, charts
    voting/         open proposals, results and casting a vote
    delegation/     choosing who votes for you
    profile/        one person: name, picture, proven accounts and roles
    wallet/         CIP-30 connection and account
    sign-in/        the session cookie, Google and the wallet's one-time code
    governance/     what the chain says: epoch, delegation, DRep status
    people/         people and their governance roles
    view-mode/      the general and the professional view
  components/   ui/ holds shared building blocks, charts/ what charts share, motion/ what moves by script,
                layout/ the header, menu and footer
  lib/          Code without interface: Cardano encoding, dates, links, security
  config/       Settings such as the navigation
  proxy.ts      Runs before every page and sets the Content-Security-Policy
e2e/            Browser tests
```

Imports go one way: `app` → `features` → `components`, `lib`, `config`. Features may use each other in
this order only: `opinions` → `profile` → `delegation` → `wallet`, `actors` → `voting` → `wallet`, `actors` → `delegation`, `amendments` → `constitution`, `governance`, `communities` →
`people` → `view-mode`. Every feature may use `sign-in`, which uses none.
ESLint (`import/no-restricted-paths`) rejects anything else.

Inside a feature:

| Folder        | Holds                                                                           |
| ------------- | ------------------------------------------------------------------------------- |
| `components/` | React components                                                                |
| `hooks/`      | React hooks, when they are not part of one component                            |
| `lib/`        | Plain functions. Rules of the product live here, with tests beside them         |
| `server/`     | Data access. Starts with `import 'server-only'`, so it cannot reach the browser |
| `types.ts`    | The feature's vocabulary                                                        |

## Addresses

Everything that belongs to one constitution lies below its community: `/cardano`, `/cardano/constitution/2.3`,
`/cardano/changes`, `/cardano/proposals`, `/cardano/actors/dreps`, `/cardano/opinions`. The lists of actors are `dreps`,
`pools` and `committee`, and what a visitor searches, filters and sorts by is in the address too. `?network=preprod` shows the proposals and the
representatives of the test network. `/` lists the communities and `/profile` is the visitor. Addresses are
built in `config/routes.ts` only. To open another community, add its constitution versions and set it to open in
`features/communities/server/listed-communities.ts`.

## Motion

Motion tells the visitor something, or it is left out. Every rule lives in `app/motion.css`, and the parts that need a
script in `components/motion/`. Read the skill `emil-design-eng` before adding any.

| What happens                         | How it moves                                                                  |
| ------------------------------------ | ----------------------------------------------------------------------------- |
| A press                              | `press`: the button gives way a little                                        |
| A card that is one link              | `lift` under the pointer, and a line along its edge while the page is loading |
| Another page                         | `PageTransition`: heading first, then the rest, in a third of a second        |
| Another option in a menu or a switch | `ActiveMark` slides from the old option to the new one                        |
| A dialog                             | Comes from where it belongs and leaves the same way, a little faster          |
| A message, a reply, a small panel    | `enter`                                                                       |
| Data arrives                         | `Skeleton` holds its place, then `fade-in`                                    |
| A chart is seen for the first time   | `draw-in` or `grow-in`, once                                                  |
| The first screen, a sent transaction | `ripple-in` and a check that draws itself. Nowhere else                       |

- Only `transform`, `opacity` and colours change, so nothing else on the page shifts.
- The first page is there at once. Text never waits for motion, and everything can be used while it moves.
- Long lists, tables, tooltips that follow the pointer, and what a filter changes do not move.
- With reduced motion things still fade, but nothing moves.

## Two views

Visitors choose how much they see, and a cookie remembers it. **General** is the default: plain words and dates.
**Professional** adds addresses, transactions, hashes, ids and epochs, in full and ready to copy. Every page serves
both: wrap what only one view needs in `<ShownIn mode="professional">`. Nothing a visitor needs in order to act may
be missing from the general view.

## Data, and where the backend connects

There is no database and no backend call yet.

Pages never read data themselves. They call the repositories:

- `features/communities/server/community-repository.ts`
- `features/constitution/server/constitution-repository.ts`
- `features/opinions/server/opinion-repository.ts`
- `features/people/server/people-repository.ts`

These return sample data today. To connect the Java API, change the inside of these functions: call the
API, check the answer with a zod schema, and map it to the types in `types.ts`. Then delete the
`sample-*.ts` files. Pages and components stay as they are. The API address and any key are server
environment variables, never `NEXT_PUBLIC_`.

What a visitor writes is kept in `features/opinions/components/opinion-session-provider.tsx` until the
tab closes. Requests to the API will replace it.

Chain data comes from Koios through `features/governance/server/`. Open proposals and results are live and cached for two
minutes. The browser reaches the chain only through the endpoints under `/api`.

The text of a proposal or of a reason for a vote lies on IPFS.
`features/governance/server/anchored-document.ts` reads it through fixed gateways, one after another, and shows
it only when its hash is the one on chain. Authors can also publish at a web address. The server never opens those,
because a stranger chose them.

## Actors

Three lists, each with a page for every actor, all from mainnet. `features/actors/server/` reads every vote ever cast and
works out who takes part. That is dozens of requests, so a finished list is kept for an hour and renewed in the
background, and full pages of old votes are kept for a week. Koios refuses a server for a minute after 100 requests within
10 seconds, so `koios-client.ts` makes long lists wait in line and leaves room for wallets and voting.

What the numbers mean, in `features/actors/lib/participation.ts`:

- **Voted on**: closed proposals with a vote, divided by all that closed since the actor could vote. A group is only asked
  about proposals that somebody in the group voted on. No share shows below ten proposals.
- **Gave reasons**: votes with a published reason. A repeated vote replaces the one before.
- **Order**: who votes most comes first, not who holds most. Equal actors change places every day.

Names of committee members are in `server/committee-names.ts`, because the chain only knows their keys. Add new members
there after an election. DReps who ask not to be listed are left out. Photos are not shown: loading one would tell a
stranger's server who is looking.

Charts are plain SVG. They follow the theme's tokens, work with a mouse, a finger and the keyboard, never rely on colour
alone, and the same numbers are in a list on the page.

## Transactions

GovCircle prepares two: a vote, and a delegation, which says who votes with an account's ADA. Both work the same way.

1. The visitor picks a vote or a representative. `features/wallet/components/transaction-dialog.tsx` opens and says
   what it does.
2. The wallet gives a few unspent outputs, and `POST /api/vote-transactions` or `POST /api/delegation-transactions`
   builds a transaction from them. They check that the network is allowed, the DRep is registered and the proposal is
   open.
3. The transaction holds that one thing, pays the fee and returns the rest to the visitor's own address. It expires after
   two hours. Unit tests read it back and check that it holds nothing else.
4. The dialog shows the exact fee, and the deposit when the network does not know the account yet. Only then can the
   visitor open the wallet.
5. The wallet shows the transaction, signs it and sends it. GovCircle never holds a key.

`features/governance/server/wallet-transaction.ts` holds what both share. After a delegation, the page asks the chain
every 20 seconds until it shows the new choice.

`features/voting/lib/voting-networks.ts` and `features/delegation/lib/delegation-networks.ts` list where this works: only
preprod until the owner opens mainnet. Each has its own list, so that one can open before the other. The representatives of
preprod are on `/cardano/delegation?network=preprod`, because the actors area shows mainnet.

Pools and the committee vote with keys that are not in a browser wallet, so they get commands for `cardano-cli`.

## The profile

Linked accounts are in the session cookie, see `docs/SIGN_IN.md`. Proven roles and the picture live in
`features/profile/components/profile-provider.tsx` until the tab is reloaded. The display name is in the browser's
local storage.

## Conventions

- Files are `kebab-case`. Components are `PascalCase` and exported by name. Only files that Next.js
  requires have a default export.
- Names say what a thing is in the product: `ConstitutionPart`, `toggleReaction`. No abbreviations, and
  one word per concept: a comment has an `author`, an opinion has an `author`.
- Functions that answer yes or no start with `is`, `has` or `can`. Hooks start with `use`. Repository
  functions start with `get`.
- Components are server components unless they need state, effects or browser APIs. `'use client'` goes
  as low in the tree as possible.
- Send the browser only what it shows: `OpinionSummary` for a list, not the whole `Opinion`.
- Dates are ISO 8601 in UTC and are formatted with `lib/dates.ts`. Lovelace is a `bigint`, and a string in JSON.
- Colours and fonts come from the tokens in `app/globals.css`.
- A comment explains why, not what.

## Security

Every change follows these rules.

1. **Strict Content-Security-Policy.** Only scripts with the request's nonce run. No inline styles either:
   use classes, or SVG attributes for sizes that come from data. The policy is in
   `lib/security/content-security-policy.ts`. Allowing another origin needs a reason in the commit.
2. **All input is untrusted**: request bodies, wallet answers, API answers, web addresses. Check it where it
   enters, with a zod schema or a decoder that verifies checksums. Refuse unknown fields.
3. **External links go through `ExternalLink`**, which refuses anything but http and https.
4. **No raw HTML.** `dangerouslySetInnerHTML` is used once, for the theme script, which holds no data.
5. **Secrets stay on the server** in environment variables. Nothing secret starts with `NEXT_PUBLIC_`, and
   nothing secret is committed.
6. **The wallet signs, never GovCircle.** It never asks for a recovery phrase or a secret key. It prepares only votes
   and delegations, see "Transactions". Another kind needs the owner's decision and a test that reads it back. The text that
   proves ownership is built in `features/profile/lib/ownership-message.ts`, names the profile
   it is for and expires. The server builds it again and checks the signature, the key and the chain.
7. **An address is not a login.** The connected address comes from the browser and can be faked. Only a verified
   signature over the server's one-time code (CIP-8) opens a session. The backend must verify again what this
   frontend has verified. Sessions live in sealed cookies that scripts cannot read, see `docs/SIGN_IN.md`.
8. **Roles come from the chain**, never from the visitor.
9. **Errors say what to do, not what failed inside.** Causes are logged on the server only.
10. **Addresses are personal data.** They travel in request bodies, not in URLs, and are neither logged nor cached.
11. **Only Eternl may frame the site**, and wallet messages are accepted from Eternl's own origin only.

Not covered yet: a rate limit on the endpoints under `/api`. It belongs in the Vercel Firewall, not in the code,
because functions share no memory. See phase 6 of the plan.

## Checks

```bash
npm run check      # formatting, lint, types, unit tests, production build
npm run test:e2e   # browser tests against that build
```

These run everything. `CLAUDE.md` says which tests a change needs.

A browser test fails on any error in the console, and a blocked script or style is one.

`eslint` is on version 9 and TypeScript on 6 because the plugins of `eslint-config-next` do not support newer
major versions yet.
