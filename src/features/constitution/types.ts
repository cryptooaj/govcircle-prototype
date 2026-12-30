export const CONSTITUTION_PART_TYPES = ['Article', 'Section', 'Tenet', 'Appendix', 'Guardrail'] as const;

export type ConstitutionPartType = (typeof CONSTITUTION_PART_TYPES)[number];

/** A heading in the constitution. Parts nest, and rules hang off a part. */
export interface ConstitutionPart {
  id: number;
  title: string;
  type: ConstitutionPartType;
  order: number;
  children: ConstitutionPart[];
}

export interface Rule {
  id: number;
  partId: number;
  content: string;
  order: number;
}

/** Percentages. */
export interface VoteResult {
  yes: number;
  no: number;
  abstain: number;
}

export interface ConstitutionVersionSummary {
  communityId: string;
  version: number;
  label: string;
  enactedEpoch: number;
  inForce: string;
  depositAda: number;
  submissionTxHash: string;
  guardrailsScriptHash: string;
  anchorUrl: string;
  votes: { committee: VoteResult; dreps: VoteResult };
}

export interface ConstitutionVersion extends ConstitutionVersionSummary {
  preamble: string;
  parts: ConstitutionPart[];
  rules: Rule[];
}
