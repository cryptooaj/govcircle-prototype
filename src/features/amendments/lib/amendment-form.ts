import { describePartPath, findPartTrail, joinPath } from '@/features/constitution/lib/constitution-tree';
import type { ConstitutionPart, ConstitutionPartType, Rule } from '@/features/constitution/types';

import type { Amendment, AmendmentAction } from '../types';

export const REASON_LENGTH = { min: 10, max: 70 };

/** What the form changes. An added item is placed inside a part, or at the top level. */
export type AmendmentTarget =
  { kind: 'rule'; rule: Rule } | { kind: 'part'; part: ConstitutionPart } | { kind: 'top-level' };

export interface AmendmentForm {
  kind: Amendment['kind'];
  action: AmendmentAction;
  target: AmendmentTarget | null;
  reason: string;
  title: string;
  type: ConstitutionPartType;
  content: string;
  order: number;
}

export const EMPTY_AMENDMENT_FORM: AmendmentForm = {
  kind: 'rule',
  action: 'Edit',
  target: null,
  reason: '',
  title: '',
  type: 'Section',
  content: '',
  order: 1,
};

/** Fills the fields with the chosen text when editing, and clears them when adding. */
export function selectTarget(
  form: AmendmentForm,
  target: AmendmentTarget,
  parts: ConstitutionPart[],
): AmendmentForm {
  if (form.action === 'Add') {
    const siblings = target.kind === 'part' ? target.part.children : target.kind === 'top-level' ? parts : [];
    return { ...form, target, title: '', type: 'Section', content: '', order: siblings.length + 1 };
  }
  if (target.kind === 'rule')
    return { ...form, target, content: target.rule.content, order: target.rule.order };
  if (target.kind === 'part') {
    const { title, type, order } = target.part;
    return { ...form, target, title, type, order };
  }
  return form;
}

/** Turns the form into an amendment, or returns null while something is missing. */
export function toAmendment(form: AmendmentForm, parts: ConstitutionPart[], newId: number): Amendment | null {
  const { kind, action, target, order, type } = form;
  const [reason, title, content] = [form.reason.trim(), form.title.trim(), form.content.trim()];
  if (!target || reason.length < REASON_LENGTH.min) return null;
  if (action !== 'Remove' && !(kind === 'rule' ? content : title)) return null;

  if (kind === 'rule') {
    const rulePath = (rule: Rule) => joinPath(describePartPath(parts, rule.partId), `Rule #${rule.order}`);
    if (action === 'Add') {
      if (target.kind !== 'part') return null;
      const revised = { id: newId, partId: target.part.id, content, order };
      return { kind, action, reason, path: rulePath(revised), revised };
    }
    if (target.kind !== 'rule') return null;
    const base = target.rule;
    const revised = action === 'Edit' ? { ...base, content, order } : undefined;
    return { kind, action, reason, path: rulePath(base), base, revised };
  }

  if (action === 'Add') {
    if (target.kind === 'rule') return null;
    const parentId = target.kind === 'part' ? target.part.id : undefined;
    const path = joinPath(describePartPath(parts, parentId), title);
    return { kind, action, reason, path, parentId, revised: { id: newId, title, type, order, children: [] } };
  }
  if (target.kind !== 'part') return null;
  const base = target.part;
  return {
    kind,
    action,
    reason,
    path: describePartPath(parts, base.id),
    parentId: findPartTrail(parts, base.id).at(-2)?.id,
    base,
    revised: action === 'Edit' ? { ...base, title, type, order } : undefined,
  };
}
