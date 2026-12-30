import 'server-only';

import type { z } from 'zod';

const DEFAULT_MAX_BODY_LENGTH = 4_000;

const NO_STORE = { 'Cache-Control': 'no-store' };

/** An answer that the visitor's browser and every cache on the way must not keep. */
export const answer = (body: object, status = 200) => Response.json(body, { status, headers: NO_STORE });

const parseJson = (text: string): unknown => {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
};

/**
 * Makes a POST handler that lets through only small, well-formed requests from GovCircle's own pages. Personal
 * data belongs in the body, so that it stays out of URLs and access logs.
 */
export const jsonEndpoint =
  <Schema extends z.ZodType>(
    schema: Schema,
    handle: (data: z.infer<Schema>) => Promise<Response>,
    { maxBodyLength = DEFAULT_MAX_BODY_LENGTH } = {},
  ) =>
  async (request: Request): Promise<Response> => {
    // Browsers always send this header. It keeps other sites from using the endpoint as their own proxy.
    const site = request.headers.get('sec-fetch-site');
    if (site && site !== 'same-origin') {
      return answer({ error: 'Only GovCircle pages can use this endpoint.' }, 403);
    }

    const text = await request.text();
    if (text.length > maxBodyLength) return answer({ error: 'The request is too large.' }, 413);

    const parsed = schema.safeParse(parseJson(text));
    if (!parsed.success) return answer({ error: 'The request is not valid.' }, 400);

    try {
      return await handle(parsed.data);
    } catch (error) {
      // The cause is logged here only. The visitor does not need upstream details.
      console.error('A lookup failed', error);
      return answer({ error: 'The Cardano lookup service did not answer.' }, 502);
    }
  };
