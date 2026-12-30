import type { ConstitutionPart, Rule } from '@/features/constitution/types';

export type AmendmentAction = 'Edit' | 'Add' | 'Remove';

interface AmendmentBase {
  action: AmendmentAction;
  /** Where in the constitution it applies, for example "ARTICLE I > Section 1". */
  path: string;
  reason: string;
}

export interface RuleAmendment extends AmendmentBase {
  kind: 'rule';
  /** Missing when a rule is added. */
  base?: Rule;
  /** Missing when a rule is removed. */
  revised?: Rule;
}

export interface PartAmendment extends AmendmentBase {
  kind: 'part';
  parentId?: number;
  base?: ConstitutionPart;
  revised?: ConstitutionPart;
}

export type Amendment = RuleAmendment | PartAmendment;
