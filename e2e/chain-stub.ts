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
  reason: { comment: 'It costs too much.\n<img src=x onerror=alert(1)>' },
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

const EPOCH_START = 1_798_328_600;
const bech32Id = (prefix: string, hex: string) => bech32.encode(prefix, bech32.toWords(hexToBytes(hex)), 200);
const drepId = (index: number) => bech32Id('drep', `22${String(index).padStart(56, 'd')}`);
const poolId = (index: number) => bech32Id('pool', String(index).padStart(56, 'a'));

export const ACTOR_IDS = {
  anna: drepId(1),
  ben: drepId(2),
  lake: poolId(1),
  member: bech32Id('cc_hot', `12${'c'.repeat(56)}`),
};

/** Closed proposals, enough to judge who takes part. */
const PAST_PROPOSALS = Array.from({ length: 12 }, (_, index) => {
  const epoch = EPOCH - 100 + index;
  return {
    proposal_id: bech32Id('gov_action', `${String(index).padStart(64, '9')}00`),
    proposal_type: 'InfoAction',
    block_time: EPOCH_START - (EPOCH - epoch) * EPOCH_SECONDS,
    expiration: epoch + 7,
    ratified_epoch: null,
    expired_epoch: epoch + 7,
    dropped_epoch: epoch + 8,
    meta_url: 'ipfs://none',
    meta_hash: '00',
    meta_is_valid: true,
    title: `Past proposal ${index + 1}`,
  };
});

const DAY = 86_400;
const castVote = (voter_id: string, index: number, vote: string, explained = false) => {
  const { proposal_id, block_time } = PAST_PROPOSALS[index]!;
  return {
    voter_id,
    proposal_id,
    vote,
    block_time: block_time + 2 * DAY,
    meta_url: explained ? `ipfs://${contentId('reason')}` : null,
    meta_hash: explained ? bytesToHex(blake2b(encode(DOCUMENTS.reason), { dkLen: 32 })) : null,
  };
};
const everyIndex = PAST_PROPOSALS.map((_, index) => index);
const VOTES: Record<string, ReturnType<typeof castVote>[]> = {
  DRep: [
    ...everyIndex.map((index) =>
      castVote(ACTOR_IDS.anna, index, index % 4 === 0 ? 'No' : 'Yes', index === 0),
    ),
    ...everyIndex.slice(0, 3).map((index) => castVote(ACTOR_IDS.ben, index, 'Abstain')),
  ],
  SPO: everyIndex.map((index) => castVote(ACTOR_IDS.lake, index, 'Yes')),
  ConstitutionalCommittee: everyIndex.map((index) => castVote(ACTOR_IDS.member, index, 'Yes', true)),
};

const ALL_VOTES = Object.values(VOTES).flat();
const valueOf = (query: URLSearchParams, name: string) => query.get(name)?.replace('eq.', '');

const ENDPOINTS: Record<string, (query: URLSearchParams) => object[]> = {
  tip: () => [
    {
      epoch_no: EPOCH,
      epoch_slot: 1_000,
      abs_slot: 140_000_000,
      block_time: EPOCH_START + 1_000,
    },
  ],
  proposal_list: (query) => {
    if (query.has('order') && query.get('select')?.includes('meta_is_valid')) return PAST_PROPOSALS;
    const id = valueOf(query, 'proposal_id');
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
      committee_min_size: 5,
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
  committee_info: () => [
    {
      quorum_numerator: 2,
      quorum_denominator: 3,
      members: [
        {
          status: 'authorized',
          cc_hot_id: ACTOR_IDS.member,
          cc_cold_id: 'cc_cold1example',
          expiration_epoch: EPOCH + 50,
        },
      ],
    },
  ],
  account_info: () => [{ status: 'registered', delegated_drep: null }],
  drep_info: () =>
    [ACTOR_IDS.anna, ACTOR_IDS.ben].map((drep_id, index) => ({
      drep_id,
      drep_status: 'registered',
      active: true,
      amount: String(9_000_000_000_000 / (index + 1)),
      live_delegator_count: 40 + index,
    })),
  drep_list: () => [ACTOR_IDS.anna, ACTOR_IDS.ben].map((drep_id) => ({ drep_id })),
  drep_metadata: () => [
    {
      drep_id: ACTOR_IDS.anna,
      is_valid: true,
      name: 'Anna Example',
      hidden: null,
      meta_json: {
        body: {
          objectives: 'Spend less.',
          references: [
            { label: 'Website', uri: 'https://example.com' },
            { label: 'Trap', uri: 'javascript:alert(1)' },
          ],
        },
      },
    },
    {
      drep_id: ACTOR_IDS.ben,
      is_valid: true,
      name: { '@value': 'Ben Example' },
      hidden: null,
      meta_json: null,
    },
  ],
  drep_updates: () =>
    [ACTOR_IDS.anna, ACTOR_IDS.ben].map((drep_id) => ({ drep_id, block_time: 1_700_000_000 })),
  drep_history: () =>
    [0, 1, 2].map((ago) => ({ epoch_no: EPOCH - ago, amount: String((9 - ago) * 10 ** 12) })),
  pool_list: () => [
    { pool_id_bech32: ACTOR_IDS.lake, ticker: 'LAKE', active_stake: '7000000000000' },
    { pool_id_bech32: poolId(2), ticker: 'QUIET', active_stake: '1000000000000' },
  ],
  pool_metadata: () => [{ pool_id_bech32: ACTOR_IDS.lake, name: 'Blue Lake', ticker: 'LAKE' }],
  pool_updates: () => [],
  pool_voting_power_history: (query) =>
    query.has('_epoch_no')
      ? [ACTOR_IDS.lake, poolId(2)].map((pool_id_bech32) => ({ pool_id_bech32 }))
      : [0, 1].map((ago) => ({ epoch_no: EPOCH - ago, amount: '7000000000000' })),
  pool_info: () => [
    {
      pool_status: 'registered',
      margin: 0.02,
      fixed_cost: '170000000',
      pledge: '1000000000',
      live_delegators: 12,
      live_saturation: 9.1,
      block_count: 321,
      reward_addr_delegated_drep: 'drep_always_abstain',
      meta_json: { description: 'A small pool.', homepage: 'https://example.com' },
    },
  ],
  vote_list: (query) => {
    const role = valueOf(query, 'voter_role');
    if (role) return VOTES[role]!;
    const known = ALL_VOTES.filter(
      ({ voter_id, proposal_id }) =>
        voter_id === valueOf(query, 'voter_id') &&
        (!query.has('proposal_id') || proposal_id === valueOf(query, 'proposal_id')),
    );
    return known.length > 0 ? known : [{ vote: 'No' }];
  },
};

function answer({ pathname, searchParams }: URL) {
  const [, source, name = ''] = pathname.split('/');
  if (source === 'ipfs') {
    const document = Object.entries(DOCUMENTS).find(([key]) => contentId(key) === name)?.[1];
    return document && { body: encode(document), total: 1 };
  }
  const rows = ENDPOINTS[name]?.(searchParams);
  return rows && { body: JSON.stringify(rows), total: rows.length };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  createServer((request, response) => {
    const found = answer(new URL(request.url ?? '/', 'http://localhost'));
    response
      .writeHead(found ? 200 : 404, {
        'content-type': 'application/json',
        'content-range': `0-0/${found?.total ?? 0}`,
      })
      .end(found?.body);
  }).listen(Number(process.argv[2]));
}
