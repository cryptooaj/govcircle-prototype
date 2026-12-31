import { expect, it } from 'vitest';

import { isReturnPath } from './return-path';

it('accepts pages of this site', () => {
  expect(isReturnPath('/')).toBe(true);
  expect(isReturnPath('/cardano/proposals?network=preprod')).toBe(true);
});

it.each([
  'https://example.com/',
  '//example.com/',
  '/\\example.com/',
  '/\t/example.com/',
  '/../\\/example.com',
  'javascript:alert(1)',
  'profile',
  '',
  '/api/sign-out',
])('refuses %j', (path) => {
  expect(isReturnPath(path)).toBe(false);
});
