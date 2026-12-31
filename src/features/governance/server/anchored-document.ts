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
export const documentText = z
  .union([z.string(), z.object({ '@value': z.string() }).transform((value) => value['@value'])])
  .transform((value) => value.trim() || null)
  .nullable()
  .catch(null)
  .default(null);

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
 * Reads a document that the chain points to. The chain holds its hash, and a document with another hash is refused.
 * Authors choose the address, so the server never opens it: it only asks one known gateway for a content id.
 * Null when the document cannot be read or checked.
 */
export async function readAnchoredDocument<Schema extends z.ZodType>(
  url: string,
  hash: string,
  schema: Schema,
): Promise<z.infer<Schema> | null> {
  const contentId = IPFS_ID.exec(url)?.[1];
  if (!contentId) return null;
  try {
    const response = await fetch(`${GATEWAY_URL}/${contentId}`, {
      redirect: 'error',
      signal: AbortSignal.timeout(TIMEOUT_MS),
      next: { revalidate: CACHE_SECONDS },
    });
    if (!response.ok) throw new Error(`The gateway answered ${response.status}`);
    const bytes = await readLimited(response);
    if (bytesToHex(blake2b(bytes, { dkLen: 32 })) !== hash) throw new Error('The hash does not match');
    return schema.parse(JSON.parse(new TextDecoder().decode(bytes)));
  } catch (error) {
    const cause = error instanceof Error ? error.message : error;
    console.warn(`A document on the chain is unavailable: ${contentId}`, cause);
    return null;
  }
}
