import { expect, it } from 'vitest';

import { formatAda, formatExactAda, shorten } from './format';

it('formats ADA', () => {
  expect(formatAda(1_234_567_890n)).toBe('1,234.56');
  expect(formatAda(50_000n)).toBe('0.05');
});

it('shortens long ids only', () => {
  expect(shorten('stake1u9ylzsgxaa6xctf4juup682', 6, 4)).toBe('stake1…p682');
  expect(shorten('$handle')).toBe('$handle');
});

it('shows a cost to the last lovelace', () => {
  expect(formatExactAda(176_985n)).toBe('0.176985');
  expect(formatExactAda(2_000_000n)).toBe('2');
  expect(formatExactAda(1_234_500_000n)).toBe('1,234.5');
});
