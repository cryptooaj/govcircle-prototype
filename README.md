# GovCircle

One place for constitutions, of blockchains and of countries. Read every version of the Cardano Constitution, compare
them, and argue for what should change.
This is a prototype: opinions, votes and events are sample content, and nothing is saved on a server.

Built with Next.js, React, TypeScript and Tailwind CSS. Hosted on Vercel.

```bash
npm install
npm run dev        # http://localhost:3000
npm run check      # formatting, lint, types, unit tests, production build
npm run test:e2e   # browser tests, after a build
```

Needs Node.js 22 or newer. No environment variables are needed. The first time, browser tests also need
`npx playwright install chromium`.

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): layers, naming, security rules, and where the backend connects.
- [docs/PLAN.md](docs/PLAN.md): phases, decisions and log. `/govcircle-next` in Claude Code does the next one.
