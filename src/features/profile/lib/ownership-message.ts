import type { OwnershipClaim, OwnershipSubject } from '../types';

const SUBJECT_NAMES: Record<OwnershipSubject, string> = {
  Account: 'Cardano account',
  SPO: 'stake pool',
  CC: 'committee hot key',
};

/**
 * The text that is signed. The browser shows it and the server builds it again from the claim, so nothing but
 * this exact text is accepted. One line, so that it fits in a shell command.
 */
export const ownershipMessage = ({ subject, id, profileId, issuedAt }: OwnershipClaim) =>
  `GovCircle ownership proof. This is not a transaction. I control the ${SUBJECT_NAMES[subject]} ${id} and add it to the GovCircle profile ${profileId}. Time: ${issuedAt}`;
