import { describe, expect, it } from 'vitest';

import { completeReference, parseComment, suggestReferences } from './references';

describe('parseComment', () => {
  it('leaves plain text alone', () => {
    expect(parseComment('No references')).toEqual([{ type: 'text', text: 'No references' }]);
    expect(parseComment('')).toEqual([]);
  });
  it('finds every kind of reference and keeps the punctuation', () => {
    expect(parseComment('\\u $ada 12 see \\c 2.3. And \\a 4!')).toEqual([
      { type: 'person', name: '$ada', commentId: '12' },
      { type: 'text', text: ' see ' },
      { type: 'version', version: '2.3' },
      { type: 'text', text: '. And ' },
      { type: 'amendment', number: '4' },
      { type: 'text', text: '!' },
    ]);
  });
});

describe('suggestions', () => {
  const options = {
    people: [
      { username: 'Ada', handle: '$ada' },
      { username: 'Bee', handle: '$bee' },
    ],
    versions: [
      { communityId: 'cardano', version: 2.3, label: 'Version 2.3' },
      { communityId: 'cardano', version: 2, label: 'Version 2' },
    ],
  };
  const labels = (text: string) => suggestReferences(text, options, 12).map(({ label }) => label);

  it('offers what fits the text before the cursor', () => {
    expect(labels('Hi \\u')).toEqual(['Ada', 'Bee']);
    expect(labels('Hi \\u b')).toEqual(['Bee']);
    expect(labels('Hi \\u $a')).toEqual(['Ada']);
    expect(labels('\\c 2.')).toEqual(['v2.3']);
    expect(labels('\\a')).toEqual(['Amendment 1', 'Amendment 2', 'Amendment 3']);
  });
  it('offers nothing without a reference or when it is complete', () => {
    expect(labels('Hello')).toEqual([]);
    expect(labels('C:\\users')).toEqual([]);
    expect(labels('\\c 2.3')).toEqual([]);
    expect(labels('\\u Zed')).toEqual([]);
  });
  it('replaces only the unfinished part', () => {
    expect(completeReference('Hi \\u b', { label: 'Bee', value: '\\u $bee' })).toBe('Hi \\u $bee ');
  });
});
