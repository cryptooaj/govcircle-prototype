import type { NextConfig } from 'next';

/** The Content-Security-Policy needs a fresh nonce for every request, so `src/proxy.ts` sets it. */
const securityHeaders = [
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin-allow-popups' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  },
];

const nextConfig: NextConfig = {
  // Next.js would otherwise write instructions for coding agents into the repository.
  agentRules: false,
  experimental: { agentUpgrade: false },
  poweredByHeader: false,
  // It loads a WebAssembly file from its own folder, which bundling would break.
  serverExternalPackages: ['@emurgo/cardano-serialization-lib-nodejs'],
  reactStrictMode: true,
  typedRoutes: true,
  headers: async () => [{ source: '/:path*', headers: securityHeaders }],
};

export default nextConfig;
