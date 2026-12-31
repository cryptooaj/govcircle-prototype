import { defineConfig, devices } from '@playwright/test';

const PORT = 3100;
/** Answers in place of Koios and IPFS, so that tests do not depend on what is on chain today. */
const CHAIN_PORT = 3110;

/** Answers in place of Google. */
const GOOGLE_PORT = 3111;

/** Runs against the production build, because the strict security policy applies only there. */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'on-first-retry',
    // Keeps tests from meeting a page half way. `motion.spec.ts` turns motion on.
    contextOptions: { reducedMotion: 'reduce' },
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    {
      name: 'phone',
      use: { ...devices['Pixel 7'], viewport: { width: 360, height: 780 } },
      testMatch: 'pages.spec.ts',
    },
  ],
  webServer: [
    { command: `node e2e/chain-stub.ts ${CHAIN_PORT}`, port: CHAIN_PORT, reuseExistingServer: false },
    { command: `node e2e/google-stub.ts ${GOOGLE_PORT}`, port: GOOGLE_PORT, reuseExistingServer: false },
    {
      command: `npm run start -- --port ${PORT}`,
      port: PORT,
      // A server from before the last build would serve files that no longer exist.
      reuseExistingServer: false,
      env: {
        KOIOS_MAINNET_URL: `http://localhost:${CHAIN_PORT}/mainnet`,
        KOIOS_PREPROD_URL: `http://localhost:${CHAIN_PORT}/preprod`,
        SESSION_SECRET: 'only-for-browser-tests-only-for-browser-tests',
        GOOGLE_ISSUER_URL: `http://localhost:${GOOGLE_PORT}`,
        GOOGLE_CLIENT_ID: 'test-client',
        GOOGLE_CLIENT_SECRET: 'test-secret',
        SITE_URL: `http://localhost:${PORT}`,
        IPFS_GATEWAY_URL: `http://localhost:${CHAIN_PORT}/ipfs`,
      },
    },
  ],
});
