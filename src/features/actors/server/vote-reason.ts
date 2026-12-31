import 'server-only';

import { z } from 'zod';

import { documentText, readAnchoredDocument } from '@/features/governance/server/anchored-document';
import { queryKoios } from '@/features/governance/server/koios-client';
import { isCommitteeHotId, isDrepId, isGovernanceActionId, isPoolId } from '@/lib/cardano/addresses';

import type { VoteReason } from '../types';

import { NETWORK } from './ballot';

/** Takes ids only, never an address, so nobody can make the server open a page of their choice. */
export const voteReasonLookupSchema = z.strictObject({
  proposalId: z.string().max(120).refine(isGovernanceActionId),
  voterId: z
    .string()
    .max(120)
    .refine((id) => isDrepId(id) || isPoolId(id) || isCommitteeHotId(id)),
});

/** DReps write a `comment` (CIP-100). The committee writes a summary and a longer statement (CIP-136). */
const reasonSchema = z.object({
  body: z.object({ comment: documentText, summary: documentText, rationaleStatement: documentText }),
});

/** Why someone voted as they did. Null when they published no reason. */
export async function getVoteReason({
  proposalId,
  voterId,
}: z.infer<typeof voteReasonLookupSchema>): Promise<VoteReason | null> {
  const [vote] = await queryKoios({
    network: NETWORK,
    endpoint: 'vote_list',
    params: {
      proposal_id: `eq.${proposalId}`,
      voter_id: `eq.${voterId}`,
      select: 'block_time,meta_url,meta_hash',
      order: 'block_time.desc',
      limit: '1',
    },
    row: z.object({ meta_url: z.string().nullable(), meta_hash: z.string().nullable() }),
    revalidate: 300,
  });
  if (!vote?.meta_url || !vote.meta_hash) return null;
  const document = await readAnchoredDocument(vote.meta_url, vote.meta_hash, reasonSchema);
  const { comment, summary, rationaleStatement } = document?.body ?? {};
  return {
    url: vote.meta_url,
    paragraphs: [summary, comment, rationaleStatement].filter((part) => typeof part === 'string'),
  };
}
