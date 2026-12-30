import { describe, expect, it } from 'vitest';

import type { ConstitutionPart, Rule } from '@/features/constitution/types';

import { type AmendmentForm, EMPTY_AMENDMENT_FORM, selectTarget, toAmendment } from './amendment-form';

const section: ConstitutionPart = { id: 2, title: 'Section 1', type: 'Section', order: 1, children: [] };
const parts: ConstitutionPart[] = [
  { id: 1, title: 'Article I', type: 'Article', order: 1, children: [section] },
];
const rule: Rule = { id: 7, partId: 2, content: 'Fees are low', order: 3 };

const form = (changes: Partial<AmendmentForm>): AmendmentForm => ({
  ...EMPTY_AMENDMENT_FORM,
  reason: 'A long enough reason',
  ...changes,
});

describe('selectTarget', () => {
  it('fills the fields when editing', () => {
    expect(selectTarget(form({}), { kind: 'rule', rule }, parts)).toMatchObject({
      content: 'Fees are low',
      order: 3,
    });
  });
  it('proposes the next position when adding', () => {
    const adding = form({ kind: 'part', action: 'Add', title: 'left over' });
    expect(selectTarget(adding, { kind: 'part', part: parts[0]! }, parts)).toMatchObject({
      title: '',
      order: 2,
    });
    expect(selectTarget(adding, { kind: 'top-level' }, parts)).toMatchObject({ order: 2 });
  });
});

describe('toAmendment', () => {
  it('edits a rule', () => {
    const edited = toAmendment(
      form({ target: { kind: 'rule', rule }, content: 'Fees are fair', order: 3 }),
      parts,
      99,
    );
    expect(edited).toMatchObject({
      path: 'Article I > Section 1 > Rule #3',
      base: rule,
      revised: { id: 7, content: 'Fees are fair' },
    });
  });
  it('adds a part at the top level and inside another part', () => {
    const adding = form({ kind: 'part', action: 'Add', title: 'Annex', target: { kind: 'top-level' } });
    expect(toAmendment(adding, parts, 99)).toMatchObject({
      path: 'Annex',
      parentId: undefined,
      revised: { id: 99 },
    });
    expect(toAmendment({ ...adding, target: { kind: 'part', part: section } }, parts, 99)).toMatchObject({
      path: 'Article I > Section 1 > Annex',
      parentId: 2,
    });
  });
  it('removes a part and remembers its parent', () => {
    const removing = form({ kind: 'part', action: 'Remove', target: { kind: 'part', part: section } });
    expect(toAmendment(removing, parts, 99)).toMatchObject({
      parentId: 1,
      base: section,
      revised: undefined,
    });
  });
  it.each([
    ['no target', { content: 'x' }],
    ['a short reason', { target: { kind: 'rule', rule } as const, content: 'x', reason: 'short' }],
    ['no text', { target: { kind: 'rule', rule } as const, content: '  ' }],
    ['a target of the wrong kind', { target: { kind: 'part', part: section } as const, content: 'x' }],
  ])('refuses %s', (_, changes) => expect(toAmendment(form(changes), parts, 99)).toBeNull());
});
