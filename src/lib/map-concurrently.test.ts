import { expect, it, vi } from 'vitest';

import { mapConcurrently } from './map-concurrently';

it('keeps the order and the limit', async () => {
  let running = 0;
  let most = 0;
  const results = await mapConcurrently([3, 1, 2, 0], 2, async (value) => {
    most = Math.max(most, ++running);
    await new Promise((resolve) => setTimeout(resolve, value));
    running--;
    return value * 10;
  });
  expect(results).toEqual([30, 10, 20, 0]);
  expect(most).toBe(2);
});

it('starts nothing more after a failure', async () => {
  const run = vi.fn(async (value: number) => {
    if (value === 1) throw new Error('refused');
  });
  await expect(mapConcurrently([1, 2, 3, 4, 5, 6], 2, run)).rejects.toThrow('refused');
  expect(run.mock.calls.length).toBeLessThan(6);
});
