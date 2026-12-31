import 'server-only';

import { z } from 'zod';

import { documentText, readAnchoredDocument } from '@/features/governance/server/anchored-document';

/** The parts of a CIP-108 document that GovCircle shows. */
const documentSchema = z.object({
  body: z.object({
    title: documentText,
    abstract: documentText,
    motivation: documentText,
    rationale: documentText,
  }),
});

export type ProposalText = z.infer<typeof documentSchema>['body'];

const NO_TEXT: ProposalText = { title: null, abstract: null, motivation: null, rationale: null };

/** Reads what the author wrote. */
export const getProposalText = async (url: string, hash: string): Promise<ProposalText> =>
  (await readAnchoredDocument(url, hash, documentSchema))?.body ?? NO_TEXT;
