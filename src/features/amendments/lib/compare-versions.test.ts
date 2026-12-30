import { describe, expect, it } from 'vitest';

import type { ConstitutionPart, ConstitutionVersion, Rule } from '@/features/constitution/types';

import { compareVersions } from './compare-versions';

const part = (id: number, title: string, children: ConstitutionPart[] = [], order = 1): ConstitutionPart => ({
  id,
  title,
  type: 'Section',
  order,
  children,
});
const rule = (id: number, partId: number, content: string, order = 1): Rule => ({
  id,
  partId,
  content,
  order,
});
const version = (parts: ConstitutionPart[], rules: Rule[] = []) => ({ parts, rules }) as ConstitutionVersion;

const summarise = (before: ConstitutionVersion, after: ConstitutionVersion) =>
  compareVersions(before, after).map(({ kind, action, path }) => `${kind} ${action}: ${path}`);

describe('compareVersions', () => {
  it('finds nothing in equal versions', () => {
    const same = version([part(1, 'Article I', [part(2, 'Section 1')])], [rule(1, 2, 'A rule')]);
    expect(compareVersions(same, structuredClone(same))).toEqual([]);
  });

  it('reports a change below a part once, not on its parents', () => {
    expect(
      summarise(
        version([part(1, 'Article I', [part(2, 'Section 1')])]),
        version([part(1, 'Article I', [part(2, 'Section 1 on fees')])]),
      ),
    ).toEqual(['part Edit: Article I > Section 1']);
  });

  it('describes removed items by their old place and added ones by their new place', () => {
    expect(
      summarise(
        version([part(1, 'Article I')], [rule(1, 1, 'Old rule')]),
        version([part(3, 'Article II')], [rule(2, 3, 'New rule', 2)]),
      ),
    ).toEqual([
      'part Remove: Article I',
      'part Add: Article II',
      'rule Remove: Article I > Rule #1',
      'rule Add: Article II > Rule #2',
    ]);
  });

  it('splits an unrelated replacement into a removal and an addition', () => {
    const parts = [part(1, 'Article I')];
    expect(
      summarise(
        version(parts, [rule(1, 1, 'Fees are low')]),
        version(parts, [rule(1, 1, 'Nobody may censor')]),
      ),
    ).toEqual(['rule Remove: Article I > Rule #1', 'rule Add: Article I > Rule #1']);
  });
});
