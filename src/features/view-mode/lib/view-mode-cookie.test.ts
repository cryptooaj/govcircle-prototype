import { expect, test } from 'vitest';

import { parseViewMode, serializeViewMode } from './view-mode-cookie';

test('falls back to the general view', () => {
  expect(parseViewMode('professional')).toBe('professional');
  expect(parseViewMode(undefined)).toBe('general');
  expect(parseViewMode('<script>')).toBe('general');
});

test('sends the cookie over https only when the page is on https', () => {
  expect(serializeViewMode('professional', true)).toMatch(/^view-mode=professional; .*SameSite=Lax; Secure$/);
  expect(serializeViewMode('general', false)).not.toContain('Secure');
});
