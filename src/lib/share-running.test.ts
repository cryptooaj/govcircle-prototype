import { expect, it, vi } from 'vitest';

import { shareRunning } from './share-running';

it('runs once for everyone who asks at the same time, and anew afterwards', async () => {
  const run = vi.fn(async () => 'list');
  const read = shareRunning(run);
  expect(await Promise.all([read(), read()])).toEqual(['list', 'list']);
  expect(run).toHaveBeenCalledTimes(1);
  await read();
  expect(run).toHaveBeenCalledTimes(2);
});

it('tries again after a failure', async () => {
  const run = vi
    .fn<() => Promise<string>>()
    .mockRejectedValueOnce(new Error('busy'))
    .mockResolvedValue('list');
  const read = shareRunning(run);
  await expect(read()).rejects.toThrow('busy');
  expect(await read()).toBe('list');
});
