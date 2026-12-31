/** What ADA holders can choose instead of a representative. Koios and the ledger use these names. */
export const ALWAYS_ABSTAIN = 'drep_always_abstain';
export const ALWAYS_NO_CONFIDENCE = 'drep_always_no_confidence';

export const isStandingChoice = (choice: string) =>
  choice === ALWAYS_ABSTAIN || choice === ALWAYS_NO_CONFIDENCE;
