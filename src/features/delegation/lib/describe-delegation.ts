import { ALWAYS_ABSTAIN, ALWAYS_NO_CONFIDENCE } from '@/features/governance/lib/standing-choices';
import type { DelegationChoice } from '@/features/governance/types';
import { shorten } from '@/lib/cardano/format';

/** Explains where an account's vote goes, in words a newcomer understands. */
export function describeDelegation(choice: DelegationChoice | null): { title: string; text: string } {
  switch (choice?.id) {
    case undefined:
      return {
        title: 'Nobody votes for you yet',
        text: 'Until you choose, your ADA has no voice in governance votes.',
      };
    case ALWAYS_ABSTAIN:
      return {
        title: 'Your vote is set to abstain',
        text: 'Your ADA is left out of the votes of representatives.',
      };
    case ALWAYS_NO_CONFIDENCE:
      return {
        title: 'Your vote is set to no confidence',
        text: 'Your ADA counts as yes on motions of no confidence, and as no on everything else.',
      };
    default:
      return {
        title: `${choice!.name ?? 'Your representative'} votes for you`,
        text: 'They vote with your ADA. It stays in your wallet, and you can choose someone else at any time.',
      };
  }
}

/** What to call a choice, also when a DRep published no name. */
export function choiceName({ id, name }: DelegationChoice): string {
  if (id === ALWAYS_ABSTAIN) return 'Abstain';
  if (id === ALWAYS_NO_CONFIDENCE) return 'No confidence';
  return name ?? shorten(id);
}
