import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Mirrors the rewrites in vercel.json, because Koios sends no CORS headers.
const koios = (network: string, host: string) => ({
  [`/koios/${network}`]: {
    target: `https://${host}`,
    changeOrigin: true,
    rewrite: (url: string) => url.replace(`/koios/${network}`, '/api/v1'),
  },
});
const proxy = { ...koios('mainnet', 'api.koios.rest'), ...koios('preprod', 'preprod.koios.rest') };

export default defineConfig({
  // GitHub Pages serves the site from a subfolder; everywhere else it is the root.
  base: process.env.BASE_PATH ?? '/',
  plugins: [react(), tailwindcss()],
  server: { port: 3000, host: '0.0.0.0', proxy },
  preview: { proxy },
  resolve: { alias: { '@': path.resolve(__dirname, '.') } },
});
