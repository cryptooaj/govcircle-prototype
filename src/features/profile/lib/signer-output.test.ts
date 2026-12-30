import { expect, it } from 'vitest';

import { parseSignerOutput } from './signer-output';

const SIGNATURE = 'ab'.repeat(64);
const KEY = 'cd'.repeat(32);

it('reads a signature and a public key', () => {
  expect(parseSignerOutput(` ${SIGNATURE.toUpperCase()}\n${KEY} \n`)).toEqual({
    signature: SIGNATURE,
    publicKey: KEY,
  });
});

it('refuses anything else, such as output that also holds the secret key', () => {
  expect(parseSignerOutput(`${SIGNATURE} ${KEY} ${KEY}`)).toBeNull();
  expect(parseSignerOutput(`{"signature":"${SIGNATURE}","secretKey":"${KEY}"}`)).toBeNull();
  expect(parseSignerOutput(KEY)).toBeNull();
});
