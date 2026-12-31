import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { createPacer } from './pacer';

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

it('never starts more calls in a window than allowed', async () => {
  const pace = createPacer(2, 1_000);
  const begin = Date.now();
  const starts: number[] = [];
  const calls = Array.from({ length: 5 }, () => pace().then(() => starts.push(Date.now() - begin)));
  await vi.runAllTimersAsync();
  await Promise.all(calls);
  expect(starts).toEqual([0, 0, 1_000, 1_000, 2_000]);
});

it('does not wait when the window has passed', async () => {
  const pace = createPacer(1, 1_000);
  await pace();
  vi.advanceTimersByTime(1_000);
  await pace();
  expect(vi.getTimerCount()).toBe(0);
});
