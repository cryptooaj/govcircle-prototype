export const VIEW_MODES = ['general', 'professional'] as const;

/**
 * How much the visitor wants to see.
 * - `general`: plain words and dates, for people who are new to Cardano. The default.
 * - `professional`: also epochs, ids, addresses and hashes, in full.
 */
export type ViewMode = (typeof VIEW_MODES)[number];
