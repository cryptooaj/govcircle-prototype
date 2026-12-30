import { expect, test } from 'vitest';

import { epochStart } from './epochs';

test('matches the start times that Koios reports', () => {
  expect(epochStart(592)).toBe('2025-10-31T21:44:51.000Z');
  expect(epochStart(542)).toBe(new Date(1_740_347_091_000).toISOString());
});
