import 'server-only';

import { blake2b } from '@noble/hashes/blake2.js';
import { bytesToHex, concatBytes } from '@noble/hashes/utils.js';
import { z } from 'zod';

const GATEWAY_URL = process.env.IPFS_GATEWAY_URL ?? 'https://ipfs.blockfrost.dev/ipfs';
const TIMEOUT_MS = 8_000;
const MAX_BYTES = 500_000;
const CACHE_SECONDS = 86_400;

/** Finds the content id in `ipfs://…` and in the address of any gateway. */
const IPFS_ID = /^(?:ipfs:\/\/|https:\/\/[^/]+\/ipfs\/)([A-Za-z0-9]{46,80})$/;

/** JSON-LD writes a text either plainly or as `{ "@value": … }`. */
const text = z
  .union([z.string(), z.object({ '@value': z.string() }).transform((value) => value['@value'])])
  .transform((value) => value.trim() || null)
  .nullable()
  .catch(null)
  .default(null);

/** The parts of a CIP-108 document that GovCircle shows. */
const documentSchema = z.object({
  body: z.object({ title: text, abstract: text, motivation: text, rationale: text }),
});

export type ProposalText = z.infer<typeof documentSchema>['body'];

const NO_TEXT: ProposalText = { title: null, abstract: null, motivation: null, rationale: null };

async function readLimited(response: Response): Promise<Uint8Array> {
  const chunks: Uint8Array[] = [];
  let size = 0;
  for await (const chunk of response.body ?? []) {
    size += chunk.length;
    if (size > MAX_BYTES) throw new Error('The document is too large');
    chunks.push(chunk);
  }
  return concatBytes(...chunks);
}

/**
 * Reads what the author wrote. The chain holds a hash of the text, and a text with another hash is not shown.
 * Authors choose the address, so the server never opens it: it only asks one known gateway for a content id.
 */
export async function getProposalText(url: string, hash: string): Promise<ProposalText> {
  const contentId = IPFS_ID.exec(url)?.[1];
  if (!contentId) return NO_TEXT;
  try {
    const response = await fetch(`${GATEWAY_URL}/${contentId}`, {
      redirect: 'error',
      signal: AbortSignal.timeout(TIMEOUT_MS),
      next: { revalidate: CACHE_SECONDS },
    });
    if (!response.ok) throw new Error(`The gateway answered ${response.status}`);
    const bytes = await readLimited(response);
    if (bytesToHex(blake2b(bytes, { dkLen: 32 })) !== hash) throw new Error('The hash does not match');
    return documentSchema.parse(JSON.parse(new TextDecoder().decode(bytes))).body;
  } catch (error) {
    const cause = error instanceof Error ? error.message : error;
    console.warn(`The text of a proposal is unavailable: ${contentId}`, cause);
    return NO_TEXT;
  }
}
