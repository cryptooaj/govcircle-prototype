/** Any address will do for the base: only a path that stays on it is accepted. */
const BASE = 'https://govcircle.invalid';

/** Tells whether a path stays on this site. `//example.com` and `/\example.com` lead away from it. */
export function isReturnPath(path: string): boolean {
  if (!path.startsWith('/') || path.startsWith('/api/')) return false;
  try {
    const url = new URL(path, BASE);
    return url.origin === BASE && url.pathname + url.search === path;
  } catch {
    return false;
  }
}
