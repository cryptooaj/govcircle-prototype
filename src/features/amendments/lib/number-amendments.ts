import type { Amendment } from '../types';

export interface NumberedAmendment {
  amendment: Amendment;
  /** What comments refer to as "Amendment 3". */
  number: number;
}

/** Structure changes come first, then rule changes, numbered from 1 across both. */
export function numberAmendments(amendments: Amendment[]) {
  const parts = amendments.filter((amendment) => amendment.kind === 'part');
  const rules = amendments.filter((amendment) => amendment.kind === 'rule');
  const numbered = [...parts, ...rules].map((amendment, index) => ({ amendment, number: index + 1 }));
  return { parts: numbered.slice(0, parts.length), rules: numbered.slice(parts.length) };
}
