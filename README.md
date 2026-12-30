# GovCircle

Read every version of the Cardano Constitution, compare them, and argue for what should change.
This is a prototype: opinions, votes and events are sample content, and nothing is saved on a server.

```bash
npm install
npm run dev      # local site
npm run check    # types, tests and production build
```

## Where things are

- `docs/PLAN.md`: the phases, open decisions and log. `/govcircle-next` in Claude Code does the next one.
- `index.css`: all colours and fonts, light and dark.
- `lib/cardano/`: wallet connection (CIP-30, CIP-95), address and balance decoding, Koios lookups.
- `contexts/UserContext.tsx`: who is connected. The wallet is read only: GovCircle never signs anything.
- `vercel.json`: Koios sends no CORS headers, so `/koios/<network>/…` is rewritten to it.
  `vite.config.ts` does the same for local work. A static host such as GitHub Pages has no such rewrite,
  so delegation and the current epoch are not shown there.
