/** Explains where an account's vote goes, in words a newcomer understands. */
export function describeDelegation(delegatedDrep: string | null): { title: string; text: string } {
  switch (delegatedDrep) {
    case null:
      return {
        title: 'You have not delegated your vote',
        text: 'Choose a DRep to vote for you, or register as one. Until then your ADA has no voice in governance votes.',
      };
    case 'drep_always_abstain':
      return {
        title: 'Your vote is set to abstain',
        text: 'Your ADA is left out of DRep votes until you choose a DRep.',
      };
    case 'drep_always_no_confidence':
      return {
        title: 'Your vote is set to no confidence',
        text: 'Your ADA counts as Yes on motions of no confidence and No on every other action.',
      };
    default:
      return {
        title: 'You are represented by a DRep',
        text: 'The representative you chose votes with your ADA. You can change this at any time.',
      };
  }
}
