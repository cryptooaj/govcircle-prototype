import { expect, it } from 'vitest';

import type { ConstitutionPart } from '../types';

import { describePartPath, findPartTrail, flattenParts } from './constitution-tree';

const part = (id: number, title: string, children: ConstitutionPart[] = []): ConstitutionPart => ({
  id,
  title,
  type: 'Section',
  order: 1,
  children,
});

const tree = [
  part(1, 'Article I: Tenets', [part(2, 'Section 1', [part(3, 'Tenet 1')])]),
  part(4, 'Article II'),
];

it('lists every part with its parent', () => {
  expect(flattenParts(tree).map(({ part: { id }, parentId }) => [id, parentId])).toEqual([
    [1, undefined],
    [2, 1],
    [3, 2],
    [4, undefined],
  ]);
});

it('finds the way to a part', () => {
  expect(findPartTrail(tree, 3).map(({ id }) => id)).toEqual([1, 2, 3]);
  expect(findPartTrail(tree, 9)).toEqual([]);
});

it('describes a path with short titles', () => {
  expect(describePartPath(tree, 3)).toBe('Article I > Section 1 > Tenet 1');
  expect(describePartPath(tree, undefined)).toBe('');
});
