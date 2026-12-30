import type { CardanoNetwork } from '@/lib/cardano/addresses';

import type { VoteChoice } from '../types';

/** Voters whose key is kept away from browsers. */
export type OfflineVoter = 'SPO' | 'CC';

const KEYS: Record<OfflineVoter, { option: string; file: string }> = {
  SPO: { option: '--cold-verification-key-file', file: 'cold' },
  CC: { option: '--cc-hot-verification-key-file', file: 'cc-hot' },
};

interface OfflineVote {
  network: CardanoNetwork;
  transactionHash: string;
  index: number;
  voter: OfflineVoter;
  vote: VoteChoice;
}

/** The commands for `cardano-cli`, in order. The first and third need the key of the voter. */
export function offlineVoteCommands({ network, transactionHash, index, voter, vote }: OfflineVote) {
  const { option, file } = KEYS[voter];
  const networkOption = network === 'mainnet' ? '--mainnet' : '--testnet-magic 1';
  return [
    {
      label: '1. Write the vote',
      command: `cardano-cli latest governance vote create --${vote.toLowerCase()} --governance-action-tx-id ${transactionHash} --governance-action-index ${index} ${option} ${file}.vkey --out-file vote.json`,
    },
    {
      label: '2. Put it in a transaction, on a computer with a node',
      command: `cardano-cli latest transaction build ${networkOption} --tx-in YOUR_INPUT --change-address YOUR_ADDRESS --vote-file vote.json --witness-override 2 --out-file vote.raw`,
    },
    {
      label: '3. Sign it',
      command: `cardano-cli latest transaction sign ${networkOption} --tx-body-file vote.raw --signing-key-file payment.skey --signing-key-file ${file}.skey --out-file vote.signed`,
    },
    {
      label: '4. Send it',
      command: `cardano-cli latest transaction submit ${networkOption} --tx-file vote.signed`,
    },
  ];
}
