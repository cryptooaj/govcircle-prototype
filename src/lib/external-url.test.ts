import { expect, it } from 'vitest';

import { toExternalUrl } from './external-url';

it('keeps web links', () => {
  expect(toExternalUrl('https://example.com/a?b=1')).toBe('https://example.com/a?b=1');
});

it.each([
  'javascript:alert(1)',
  ' JavaScript:alert(1)',
  'data:text/html,x',
  '//example.com',
  'example.com',
  '',
  undefined,
])('refuses %s', (value) => expect(toExternalUrl(value)).toBeNull());
