# GovCircle plan

Work through this one phase at a time with `/govcircle-next` or the `govcircle-builder` agent.
A phase is `done`, `next`, `open` or `needs decision`. A `needs decision` phase starts with a
conversation with the owner, and the answer goes under "Decisions".

## Phases

### 1. Build that runs anywhere: `done`
Tailwind compiled at build time instead of the CDN, self-hosted fonts, types that check, tests,
no secrets in the bundle, `vercel.json` with the Koios rewrites and headers.

### 2. Visual identity: `done`
Cobalt from the logo leads and red stays with the wordmark. Tokens for light and dark in `index.css`,
Ubuntu Sans for the interface, Source Serif 4 for the constitution text. Contrast of 4.5:1 or better.

### 3. Navigation and pages: `done`
New overview page, four working sections, usable at 390px, keyboard-friendly dialogs, sample content
labelled as sample.

### 4. Wallet connection: `done`
Skill: `connect-wallet`. CIP-30 and CIP-95, read only: discovery, refusal, account switch, reconnect,
demo account. Remaining check: a real wallet on a phone and on desktop, by the owner (phase 5).

### 5. On Vercel: `next`
Project `govcircle`, linked to this repository, live at https://govcircle.vercel.app. Left to do: the
owner connects a real wallet there, on desktop and in a wallet app's browser on a phone.
Vercel made the project's first deployment a production one, although a preview was requested, so the
site is public before phase 6 is decided. Pushes to other branches now create previews. A push to `main`
replaces the public site, and `main` still holds the old design.

### 6. Production launch: `needs decision`
- Domain: which one, and who controls its DNS?
- Opinions attributed to real community members, with their photos: fictional people, or written
  permission from each person? Recommended: fictional people before the site is public.
- Keep the current address public until then, or close it?
- Merge to `main`, which replaces the public site.

### 7. Governance actions from the wallet: `needs decision`
Skills: `governance-guide`, `connect-wallet`, and MeshJS `mesh-wallet` and `mesh-transaction`.
Delegate to a DRep, register as a DRep, vote. Preprod first. Every transaction shows what it does and
costs before the wallet opens.

### 8. Accounts and saved content: `needs decision`
Opinions, comments and reactions live in memory and vanish on reload. Needs a database and sign-in
with a wallet signature (CIP-8 `signData`) verified on the server.

### 9. Real governance data: `open`
Skill: `governance-guide`. Replace in `data/versionHistory.ts`: vote percentages, the submission
transaction (the same hash on every version), "592-now", and check the constitution text itself
against the ratified documents. Phase 8 decides where this data is stored.

### 10. Planned areas: `needs decision`
Circle, Proposals, Actors, Treasury, Analytics. Pick the first one.

## Decisions

None yet.

## Log

- Phases 1 to 4 built. Checked with `npm run check`, and in Chromium at 390, 820 and 1440px in light and
  dark with a simulated wallet and simulated Koios answers. Not yet checked with a real wallet.
- Removed two joke test strings from the constitution text of versions 2 and 2.3.
- Deployed to Vercel. Pages, live epoch and Koios lookups checked on the public address.
