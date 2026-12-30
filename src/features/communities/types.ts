export type CommunityKind = 'blockchain' | 'country';

/** Whoever lives by a constitution: a blockchain, a DAO or a country. */
export interface Community {
  /** Used in web addresses. */
  id: string;
  name: string;
  kind: CommunityKind;
  constitutionTitle: string;
  /** One line that places the constitution in time or context. */
  summary: string;
  /** True when its constitution can be read and discussed here. */
  isOpen: boolean;
  /** The full text elsewhere, for communities that are not open here. */
  sourceUrl?: string;
}
