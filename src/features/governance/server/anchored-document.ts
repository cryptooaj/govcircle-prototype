import 'server-only';

import { blake2b } from '@noble/hashes/blake2.js';
import { bytesToHex, concatBytes } from '@noble/hashes/utils.js';
import { z } from 'zod';

/** Asked in this order. The first refuses some hosting providers. The browser tests set the variable to their own server. */
const GATEWAY_URLS = process.env.IPFS_GATEWAY_URL
  ? [process.env.IPFS_GATEWAY_URL]
  : [
      'https://ipfs.blockfrost.dev/ipfs',
      'https://c-ipfs-gw.nmkr.io/ipfs',
      'https://gateway.pinata.cloud/ipfs',
    ];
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

/** Asks one gateway after another until one has the document. */
async function requestDocument(contentId: string): Promise<Response> {
  const failures: string[] = [];
  for (const gateway of GATEWAY_URLS) {
    try {
      const response = await fetch(`${gateway}/${contentId}`, {
        redirect: 'error',
        signal: AbortSignal.timeout(TIMEOUT_MS),
        next: { revalidate: CACHE_SECONDS },
      });
      if (response.ok) return response;
      failures.push(`${new URL(gateway).host} answered ${response.status}`);
    } catch (error) {
      failures.push(`${new URL(gateway).host}: ${error instanceof Error ? error.message : error}`);
    }
  }
  throw new Error(failures.join(', '));
}

/**
 * Reads a document that the chain points to. The chain holds its hash, and a document with another hash is refused.
 * Authors choose the address, so the server never opens it: it only asks known gateways for a content id.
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
    const bytes = await readLimited(await requestDocument(contentId));
    if (bytesToHex(blake2b(bytes, { dkLen: 32 })) !== hash) throw new Error('The hash does not match');
    return schema.parse(JSON.parse(new TextDecoder().decode(bytes)));
  } catch (error) {
    const cause = error instanceof Error ? error.message : error;
    console.warn(`A document on the chain is unavailable: ${contentId}`, cause);
    return null;
  }
}
