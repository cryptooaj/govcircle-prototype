import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { z } from 'zod';

import { sealedCookie } from './sealed-cookie';

const jar = new Map<string, string>();

vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: (name: string) => (jar.has(name) ? { value: jar.get(name) } : undefined),
    set: (name: string, value: string) => void jar.set(name, value),
  }),
}));

const schema = z.strictObject({ name: z.string() });
const cookie = sealedCookie('test', schema, 60);

beforeEach(() => {
  jar.clear();
  vi.stubEnv('SESSION_SECRET', 'a'.repeat(32));
  vi.useFakeTimers({ now: new Date('2026-12-30T12:00:00.000Z'), toFake: ['Date'] });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

it('reads back what it wrote, and shows nothing of it in the cookie', async () => {
  await cookie.write({ name: 'Sara' });
  expect(await cookie.read()).toEqual({ name: 'Sara' });
  const sealed = jar.get('__Host-test')!;
  expect(Buffer.from(sealed.split('.').join(''), 'base64url').toString('latin1')).not.toContain('Sara');
});

it('forgets it when the time is over', async () => {
  await cookie.write({ name: 'Sara' });
  vi.advanceTimersByTime(61_000);
  expect(await cookie.read()).toBeNull();
});

it('refuses a cookie that was changed, renamed or sealed with another secret', async () => {
  await cookie.write({ name: 'Sara' });
  const sealed = jar.get('__Host-test')!;

  jar.set('__Host-other', sealed);
  expect(await sealedCookie('other', schema, 60).read()).toBeNull();

  const parts = sealed.split('.');
  parts[3] = `${parts[3]!.startsWith('A') ? 'B' : 'A'}${parts[3]!.slice(1)}`;
  jar.set('__Host-test', parts.join('.'));
  expect(await cookie.read()).toBeNull();

  jar.set('__Host-test', sealed);
  vi.stubEnv('SESSION_SECRET', 'b'.repeat(32));
  expect(await cookie.read()).toBeNull();
});

it.each(['', 'short'])('keeps nothing with the secret %j', async (secret) => {
  vi.stubEnv('SESSION_SECRET', secret);
  expect(await cookie.read()).toBeNull();
  await expect(cookie.write({ name: 'Sara' })).rejects.toThrow('SESSION_SECRET');
});
