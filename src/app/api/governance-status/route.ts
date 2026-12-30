import { getGovernanceStatus } from '@/features/governance/server/governance-service';
import { governanceStatusRequestSchema } from '@/features/governance/server/governance-status-request';

const MAX_BODY_LENGTH = 1_000;

const NO_STORE = { 'Cache-Control': 'no-store' };

const refuse = (status: number, error: string) => Response.json({ error }, { status, headers: NO_STORE });

const parseJson = (text: string): unknown => {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
};

/**
 * Looks up delegation and DRep status. A POST, so that stake addresses stay out of URLs and access logs.
 */
export async function POST(request: Request) {
  // Browsers always send this header. It keeps other sites from using the endpoint as their own proxy.
  const site = request.headers.get('sec-fetch-site');
  if (site && site !== 'same-origin') return refuse(403, 'Only GovCircle pages can use this endpoint.');

  const text = await request.text();
  if (text.length > MAX_BODY_LENGTH) return refuse(413, 'The request is too large.');

  const parsed = governanceStatusRequestSchema.safeParse(parseJson(text));
  if (!parsed.success) return refuse(400, 'The request does not hold a valid stake address.');

  try {
    return Response.json(await getGovernanceStatus(parsed.data), { headers: NO_STORE });
  } catch (error) {
    // The cause is logged here only. The visitor does not need upstream details.
    console.error('Governance lookup failed', error);
    return refuse(502, 'The Cardano lookup service did not answer.');
  }
}
