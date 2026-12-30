import { expect, it } from 'vitest';

import { formatAda, shorten } from './format';

it('formats ADA', () => {
  expect(formatAda(1_234_567_890n)).toBe('1,234.56');
  expect(formatAda(50_000n)).toBe('0.05');
});

it('shortens long ids only', () => {
  expect(shorten('stake1u9ylzsgxaa6xctf4juup682', 6, 4)).toBe('stake1…p682');
  expect(shorten('$handle')).toBe('$handle');
});
