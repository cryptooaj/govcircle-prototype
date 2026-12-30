import { expect, it } from 'vitest';

import { diffWords } from './word-diff';

const rebuild = (before: string, after: string, omit: 'added' | 'removed') =>
  diffWords(before, after)
    .filter((segment) => segment.type !== omit)
    .map((segment) => segment.text)
    .join('');

it('marks only the words that changed', () => {
  expect(diffWords('fees shall be low', 'fees shall stay low')).toEqual([
    { type: 'same', text: 'fees shall ' },
    { type: 'removed', text: 'be' },
    { type: 'added', text: 'stay' },
    { type: 'same', text: ' low' },
  ]);
});

it.each([
  ['', 'new text'],
  ['old text', ''],
  ['a b c d', 'b d a c'],
  ['same', 'same'],
])('gives back both texts for %j and %j', (before, after) => {
  expect(rebuild(before, after, 'added')).toBe(before);
  expect(rebuild(before, after, 'removed')).toBe(after);
});
