import { createHash, randomUUID } from 'node:crypto';
import { createServer, type IncomingMessage } from 'node:http';

import { exportJWK, generateKeyPair, SignJWT } from 'jose';

const [, , port] = process.argv;
const ISSUER = `http://localhost:${port}`;

const KEY = await generateKeyPair('RS256');
const FORGED_KEY = await generateKeyPair('RS256');

/** What the visitor can pick on the stub's page. All but the first two are attacks. */
const CHOICES = ['Sara', 'Ben', 'Wrong nonce', 'Wrong audience', 'Forged signature', 'Wrong state'];

const requests = new Map<string, { query: URLSearchParams; choice: string }>();

async function readForm(request: IncomingMessage): Promise<URLSearchParams> {
  let body = '';
  for await (const chunk of request) body += String(chunk);
  return new URLSearchParams(body);
}

const signIdentity = (query: URLSearchParams, choice: string) =>
  new SignJWT({
    nonce: choice === 'Wrong nonce' ? 'another' : query.get('nonce')!,
    email: `${choice === 'Ben' ? 'ben' : 'sara'}@example.com`,
    email_verified: true,
  })
    .setProtectedHeader({ alg: 'RS256', kid: 'stub' })
    .setIssuer(ISSUER)
    .setSubject(choice === 'Ben' ? '2' : '1')
    .setAudience(choice === 'Wrong audience' ? 'another-client' : query.get('client_id')!)
    .setIssuedAt()
    .setExpirationTime('5m')
    .sign(choice === 'Forged signature' ? FORGED_KEY.privateKey : KEY.privateKey);

/** As strict as Google: the secret, the return address and the proof key must all fit. */
async function exchange(form: URLSearchParams): Promise<object | null> {
  const request = requests.get(form.get('code') ?? '');
  requests.delete(form.get('code') ?? '');
  const challenge = createHash('sha256')
    .update(form.get('code_verifier') ?? '')
    .digest('base64url');
  if (
    !request ||
    form.get('client_secret') !== 'test-secret' ||
    form.get('redirect_uri') !== request.query.get('redirect_uri') ||
    request.query.get('code_challenge') !== challenge
  ) {
    return null;
  }
  return {
    access_token: randomUUID(),
    token_type: 'Bearer',
    expires_in: 300,
    id_token: await signIdentity(request.query, request.choice),
  };
}

const page = (query: URLSearchParams) => {
  const answer = (parameters: Record<string, string>) =>
    `${query.get('redirect_uri')}?${new URLSearchParams({ iss: ISSUER, ...parameters })}`.replaceAll(
      '&',
      '&amp;',
    );
  const state = query.get('state')!;
  const links = CHOICES.map((choice) => {
    const code = randomUUID();
    requests.set(code, { query, choice });
    return `<a href="${answer({ code, state: choice === 'Wrong state' ? 'another' : state })}">${choice}</a>`;
  });
  return `<!doctype html><title>Stub</title><link rel="icon" href="data:,">${links.join('<br>')}<br>
    <a href="${answer({ error: 'access_denied', state })}">Cancel</a>`;
};

createServer(async (request, response) => {
  const { pathname, searchParams } = new URL(request.url!, ISSUER);
  const json = (body: object, status = 200) =>
    response.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify(body));

  switch (pathname) {
    case '/.well-known/openid-configuration':
      return json({
        issuer: ISSUER,
        authorization_endpoint: `${ISSUER}/authorize`,
        token_endpoint: `${ISSUER}/token`,
        jwks_uri: `${ISSUER}/keys`,
        response_types_supported: ['code'],
        subject_types_supported: ['public'],
        id_token_signing_alg_values_supported: ['RS256'],
        code_challenge_methods_supported: ['S256'],
        authorization_response_iss_parameter_supported: true,
      });
    case '/keys':
      return json({ keys: [{ ...(await exportJWK(KEY.publicKey)), kid: 'stub', alg: 'RS256', use: 'sig' }] });
    case '/token': {
      const tokens = await exchange(await readForm(request));
      return tokens ? json(tokens) : json({ error: 'invalid_grant' }, 400);
    }
    case '/authorize':
      return response.writeHead(200, { 'content-type': 'text/html' }).end(page(searchParams));
    default:
      return response.writeHead(pathname === '/' ? 200 : 404).end();
  }
}).listen(Number(port));
