# Architecture

Next.js 16 with the App Router, React 19 and TypeScript, hosted on Vercel. This repository is the
frontend. The backend is a separate Java service that is not connected yet.

## Layers

```
src/
  app/          Routes only: a page fetches data and puts components together
  features/     One folder per part of the product
    constitution/   versions, text, contents, votes
    amendments/     what changes: comparing, showing and proposing
    opinions/       opinions, events, comments
    wallet/         CIP-30 connection, account, profile
    governance/     what the chain says: epoch, delegation, DRep status
    people/         people and their governance roles
  components/   ui/ holds shared building blocks, layout/ the header, menu and footer
  lib/          Code without interface: Cardano encoding, dates, links, security
  config/       Settings such as the navigation
  proxy.ts      Runs before every page and sets the Content-Security-Policy
e2e/            Browser tests
```

Imports go one way: `app` → `features` → `components`, `lib`, `config`. Features may use each other in
this order only: `opinions` → `wallet`, `amendments` → `constitution`, `governance` → `people`.
ESLint (`import/no-restricted-paths`) rejects anything else.

Inside a feature:

| Folder        | Holds                                                                           |
| ------------- | ------------------------------------------------------------------------------- |
| `components/` | React components                                                                |
| `hooks/`      | React hooks, when they are not part of one component                            |
| `lib/`        | Plain functions. Rules of the product live here, with tests beside them         |
| `server/`     | Data access. Starts with `import 'server-only'`, so it cannot reach the browser |
| `types.ts`    | The feature's vocabulary                                                        |

## Data, and where the backend connects

Pages never read data themselves. They call the repositories:

- `features/constitution/server/constitution-repository.ts`
- `features/opinions/server/opinion-repository.ts`
- `features/people/server/people-repository.ts`

These return sample data today. To connect the Java API, change the inside of these functions: call the
API, check the answer with a zod schema, and map it to the types in `types.ts`. Then delete the
`sample-*.ts` files. Pages and components stay as they are. The API address and any key are server
environment variables, never `NEXT_PUBLIC_`.

What a visitor writes is kept in `features/opinions/components/opinion-session-provider.tsx` until the
tab closes. Requests to the API will replace it.

Chain data comes from Koios through `features/governance/server/`. The browser reaches it only through
`POST /api/governance-status`.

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
6. **The wallet is read only.** GovCircle asks for no signature today. It never asks for a recovery phrase. When
   signing comes, the server verifies the signature and the visitor sees what they sign.
7. **An address is not a login.** The connected address comes from the browser and can be faked. The backend must
   not trust it without a verified signature (CIP-8).
8. **Roles come from the chain**, never from the visitor.
9. **Errors say what to do, not what failed inside.** Causes are logged on the server only.
10. **Addresses are personal data.** They travel in request bodies, not in URLs, and are neither logged nor cached.
11. **Only Eternl may frame the site**, and wallet messages are accepted from Eternl's own origin only.

Not covered yet: a rate limit on `/api/governance-status`. It belongs in the Vercel Firewall, not in the code,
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
