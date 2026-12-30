import type { GovernanceRoleType } from '../types';

interface RoleName {
  /** For badges in the general view. */
  short: string;
  full: string;
  explanation: string;
}

export const ROLE_NAMES: Record<GovernanceRoleType, RoleName> = {
  DRep: {
    short: 'Representative',
    full: 'Delegated representative',
    explanation: 'Votes on behalf of ADA holders who chose them.',
  },
  CC: {
    short: 'Committee member',
    full: 'Constitutional Committee member',
    explanation: 'Checks that decisions follow the constitution.',
  },
  SPO: {
    short: 'Pool operator',
    full: 'Stake pool operator',
    explanation: 'Runs the computers that keep Cardano going.',
  },
};
