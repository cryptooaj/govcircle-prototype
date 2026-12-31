# Project rules

The structure, naming and security rules are in `docs/ARCHITECTURE.md`. The plan and the owner's decisions are in
`docs/PLAN.md`.

## Tests

Run only the tests for what changed. Never run the whole suite for a small change.

| Change                                                                                               | Run                                                                   |
| ---------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Documentation or comments                                                                            | No tests                                                              |
| A function in `lib/` or `server/`                                                                    | `npx vitest related --run <changed files>`                            |
| One page or feature                                                                                  | Its unit tests as above, and its browser tests: build, then see below |
| Code every page uses: layout, `components/ui`, `globals.css`, `proxy.ts`, `next.config.ts`, packages | Everything: `npm run check` and `npm run test:e2e`                    |
| Before a merge to `main`                                                                             | Everything                                                            |

Browser tests by area, after `npm run build`:

- profile and wallet: `npx playwright test e2e/profile.spec.ts`
- proposals and voting: `npx playwright test e2e/voting.spec.ts`
- signing in, sessions and linked wallets: `npx playwright test e2e/sign-in.spec.ts`
- choosing who votes for you: `npx playwright test e2e/delegation.spec.ts`
- DReps, pools and the committee: `npx playwright test e2e/actors.spec.ts`
- opinions and comments: `npx playwright test e2e/opinions.spec.ts`
- constitutions, changes, views, menu: `npx playwright test e2e/navigation.spec.ts`
- motion: `npx playwright test e2e/motion.spec.ts`
- security headers and the endpoints: `npx playwright test e2e/security.spec.ts`
- the look of one page: `npx playwright test e2e/pages.spec.ts -g "/profile fits"`

Say in the report which tests ran and which did not.
