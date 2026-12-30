import { describePartPath, flattenParts, joinPath } from '@/features/constitution/lib/constitution-tree';
import type { ConstitutionPart, ConstitutionVersion, Rule } from '@/features/constitution/types';

import type { Amendment, AmendmentAction, PartAmendment, RuleAmendment } from '../types';

/** Below this share of common words, a change reads better as a removal plus an addition. */
const SAME_ITEM_SIMILARITY = 0.1;

const words = (text: string) =>
  new Set(
    text
      .toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/),
  );

/** Shared words divided by all words, from 0 to 1. */
function similarity(a: string, b: string): number {
  if (a === b) return 1;
  const [left, right] = [words(a), words(b)];
  return left.intersection(right).size / left.union(right).size;
}

interface Pair<T> {
  action: AmendmentAction;
  base?: T;
  revised?: T;
}

/** Pairs items by key and says what happened to each. Unchanged items are left out. */
function pairChanges<T>(
  before: T[],
  after: T[],
  keyOf: (item: T) => unknown,
  textOf: (item: T) => string,
): Pair<T>[] {
  const revisedByKey = new Map(after.map((item) => [keyOf(item), item]));
  const baseKeys = new Set(before.map(keyOf));

  const changed = before.flatMap((base): Pair<T>[] => {
    const revised = revisedByKey.get(keyOf(base));
    if (!revised) return [{ action: 'Remove', base }];
    if (JSON.stringify(base) === JSON.stringify(revised)) return [];
    return similarity(textOf(base), textOf(revised)) >= SAME_ITEM_SIMILARITY
      ? [{ action: 'Edit', base, revised }]
      : [
          { action: 'Remove', base },
          { action: 'Add', revised },
        ];
  });
  const added = after.filter((item) => !baseKeys.has(keyOf(item)));
  return [...changed, ...added.map((revised): Pair<T> => ({ action: 'Add', revised }))];
}

const REASONS: Record<AmendmentAction, string> = { Edit: 'Edited', Add: 'Added', Remove: 'Removed' };

function compareParts(before: ConstitutionVersion, after: ConstitutionVersion): PartAmendment[] {
  // Children are compared on their own, so a change below a part is not a change of the part.
  const flatten = (parts: ConstitutionPart[]) =>
    flattenParts(parts).map(({ part, parentId }) => ({ parentId, part: { ...part, children: [] } }));

  return pairChanges(
    flatten(before.parts),
    flatten(after.parts),
    ({ part }) => part.id,
    ({ part }) => part.title,
  ).map(({ action, base, revised }) => ({
    kind: 'part',
    action,
    reason: REASONS[action],
    path: base
      ? describePartPath(before.parts, base.part.id)
      : describePartPath(after.parts, revised!.part.id),
    parentId: (base ?? revised)!.parentId,
    base: base?.part,
    revised: revised?.part,
  }));
}

function compareRules(before: ConstitutionVersion, after: ConstitutionVersion): RuleAmendment[] {
  const pathOf = (version: ConstitutionVersion, rule: Rule) =>
    joinPath(describePartPath(version.parts, rule.partId), `Rule #${rule.order}`);

  return pairChanges(
    before.rules,
    after.rules,
    (rule) => `${rule.partId}:${rule.id}`,
    (rule) => rule.content,
  ).map(({ action, base, revised }) => ({
    kind: 'rule',
    action,
    reason: REASONS[action],
    path: base ? pathOf(before, base) : pathOf(after, revised!),
    base,
    revised,
  }));
}

/** Everything that changed from one version of the constitution to another. */
export const compareVersions = (before: ConstitutionVersion, after: ConstitutionVersion): Amendment[] => [
  ...compareParts(before, after),
  ...compareRules(before, after),
];
