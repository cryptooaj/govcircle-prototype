import type { ConstitutionPart, Rule } from '../types';

interface FlatPart {
  part: ConstitutionPart;
  parentId?: number;
}

export function flattenParts(parts: ConstitutionPart[], parentId?: number): FlatPart[] {
  return parts.flatMap((part) => [{ part, parentId }, ...flattenParts(part.children, part.id)]);
}

/** The parts from the top level down to the one asked for. Empty when it is not in the tree. */
export function findPartTrail(parts: ConstitutionPart[], id: number): ConstitutionPart[] {
  for (const part of parts) {
    if (part.id === id) return [part];
    const trail = findPartTrail(part.children, id);
    if (trail.length > 0) return [part, ...trail];
  }
  return [];
}

/** "Article I: Tenets" is shortened to "Article I". */
const shortTitle = (title: string) => title.split(':')[0]!.trim();

export const joinPath = (...segments: string[]) => segments.filter(Boolean).join(' > ');

/** For example "ARTICLE I > Section 1". Empty when the part is not in the tree. */
export const describePartPath = (parts: ConstitutionPart[], id: number | undefined) =>
  id === undefined ? '' : joinPath(...findPartTrail(parts, id).map((part) => shortTitle(part.title)));

/** The rules of each part, in reading order. */
export const groupRulesByPart = (rules: Rule[]) =>
  Map.groupBy(
    rules.toSorted((a, b) => a.order - b.order),
    (rule) => rule.partId,
  );
