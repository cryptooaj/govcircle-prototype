export type GovernanceRoleType = 'SPO' | 'CC' | 'DRep';

export interface GovernanceRole {
  type: GovernanceRoleType;
  /** On-chain id: a DRep id, a pool id or a committee key hash. */
  id: string;
}

export interface Person {
  username: string;
  /** Unique, unlike the username. */
  handle: string;
  avatarUrl: string;
  roles: GovernanceRole[];
}
