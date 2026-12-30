import { expect, it } from 'vitest';

import { isEternlOrigin } from './eternl-bridge';

it.each(['https://eternl.io', 'https://app.eternl.io'])('trusts %s', (origin) => {
  expect(isEternlOrigin(origin)).toBe(true);
});

it.each(['http://eternl.io', 'https://eternl.io.evil.test', 'https://noteternl.io', 'null', ''])(
  'does not trust %j',
  (origin) => expect(isEternlOrigin(origin)).toBe(false),
);
