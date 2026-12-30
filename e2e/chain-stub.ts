import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';

import { blake2b } from '@noble/hashes/blake2.js';
import { bytesToHex, hexToBytes } from '@noble/hashes/utils.js';
import { bech32 } from '@scure/base';

const EPOCH = 334;
const EPOCH_SECONDS = 432_000;

const DOCUMENTS = {
  poll: {
    title: 'Lower the fee for small payments',
    abstract: 'Should payments below 10 ADA cost less?\n<img src=x onerror=alert(1)>',
    motivation: 'Small payments cost too much for what they are.',
    rationale: { '@value': 'A poll shows what people think before anyone writes a change.' },
  },
  grant: { title: 'Fund the maintenance of a wallet library', abstract: 'Three months of work.' },
  forged: { title: 'This text was swapped', abstract: 'It must never show.' },
};

const contentId = (name: string) => name.padEnd(59, 'x');
const encode = (body: object) => new TextEncoder().encode(JSON.stringify({ body }));
const transactionHash = (index: number) => String(index + 1).repeat(64);
const proposalId = (index: number) =>
  bech32.encode('gov_action', bech32.toWords(hexToBytes(`${transactionHash(index)}00`)), 200);

export const PROPOSAL_IDS = { poll: proposalId(0), grant: proposalId(1), forged: proposalId(2) };

const proposal = (index: number, name: keyof typeof DOCUMENTS, changes = {}) => ({
  proposal_id: proposalId(index),
  proposal_tx_hash: transactionHash(index),
  proposal_index: 0,
  proposal_type: 'InfoAction',
  deposit: '100000000000',
  proposed_epoch: EPOCH - 1,
  expiration: EPOCH + 3 + index,
  ratified_epoch: null,
  enacted_epoch: null,
  dropped_epoch: null,
  expired_epoch: null,
  meta_url: `ipfs://${contentId(name)}`,
  meta_hash:
    name === 'forged' ? '00'.repeat(32) : bytesToHex(blake2b(encode(DOCUMENTS[name]), { dkLen: 32 })),
  withdrawal: [],
  ...changes,
});

const PROPOSALS = [
  proposal(0, 'poll'),
  proposal(1, 'grant', { proposal_type: 'TreasuryWithdrawals', withdrawal: [{ amount: '250000000000' }] }),
  proposal(2, 'forged'),
];

const threshold = 0.67;

const ENDPOINTS: Record<string, (query: URLSearchParams) => object[]> = {
  tip: () => [
    {
      epoch_no: EPOCH,
      epoch_slot: 1_000,
      abs_slot: 140_000_000,
      block_time: 1_798_329_600 + (1_000 % EPOCH_SECONDS),
    },
  ],
  proposal_list: (query) => {
    const id = query.get('proposal_id')?.replace('eq.', '');
    return PROPOSALS.filter((row) => !id || row.proposal_id === id);
  },
  proposal_voting_summary: () => [
    {
      drep_yes_votes_cast: 35,
      drep_no_votes_cast: 9,
      drep_abstain_votes_cast: 1,
      drep_yes_pct: 41.2,
      pool_yes_votes_cast: 4,
      pool_no_votes_cast: 0,
      pool_abstain_votes_cast: 0,
      pool_yes_pct: 3.5,
      committee_yes_votes_cast: 1,
      committee_no_votes_cast: 0,
      committee_abstain_votes_cast: 0,
      committee_yes_pct: 14.29,
    },
  ],
  epoch_params: () => [
    {
      min_fee_a: 44,
      min_fee_b: 155_381,
      max_tx_size: 16_384,
      max_val_size: 5_000,
      coins_per_utxo_size: '4310',
      key_deposit: '2000000',
      pool_deposit: '500000000',
      dvt_motion_no_confidence: threshold,
      dvt_committee_normal: threshold,
      dvt_update_to_constitution: 0.75,
      dvt_hard_fork_initiation: 0.6,
      dvt_treasury_withdrawal: threshold,
      pvt_motion_no_confidence: 0.51,
      pvt_committee_normal: 0.51,
      pvt_hard_fork_initiation: 0.51,
    },
  ],
  committee_info: () => [{ quorum_numerator: 2, quorum_denominator: 3, members: [] }],
  drep_info: () => [{ drep_status: 'registered', active: true, amount: '1000000' }],
  vote_list: () => [{ vote: 'No' }],
};

function answer({ pathname, searchParams }: URL) {
  const [, source, name = ''] = pathname.split('/');
  if (source === 'ipfs') {
    const document = Object.entries(DOCUMENTS).find(([key]) => contentId(key) === name)?.[1];
    return document && encode(document);
  }
  const rows = ENDPOINTS[name]?.(searchParams);
  return rows && JSON.stringify(rows);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  createServer((request, response) => {
    const body = answer(new URL(request.url ?? '/', 'http://localhost'));
    response.writeHead(body ? 200 : 404, { 'content-type': 'application/json' }).end(body);
  }).listen(Number(process.argv[2]));
}
