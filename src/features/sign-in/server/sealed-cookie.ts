import 'server-only';

import { createHash } from 'node:crypto';

import { EncryptJWT, jwtDecrypt } from 'jose';
import { cookies } from 'next/headers';
import type { z } from 'zod';

const MIN_SECRET_LENGTH = 32;

/** Null when the server has no secret. Then nothing is remembered. */
function getSealingKey(): Uint8Array | null {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < MIN_SECRET_LENGTH) return null;
  return createHash('sha256').update(secret).digest();
}

export const canSealCookies = () => getSealingKey() !== null;

/**
 * A cookie that only this server can read or write. It is encrypted, bound to its name and valid for a limited
 * time. The `__Host-` prefix makes browsers refuse a copy that another subdomain or plain HTTP has set.
 */
export function sealedCookie<Schema extends z.ZodType>(name: string, schema: Schema, maxAgeSeconds: number) {
  const cookieName = `__Host-${name}`;
  const options = { httpOnly: true, secure: true, sameSite: 'lax', path: '/' } as const;

  return {
    async read(): Promise<z.infer<Schema> | null> {
      const key = getSealingKey();
      if (!key) return null;
      const sealed = (await cookies()).get(cookieName)?.value;
      if (!sealed) return null;
      try {
        const { payload } = await jwtDecrypt(sealed, key, {
          audience: cookieName,
          keyManagementAlgorithms: ['dir'],
          contentEncryptionAlgorithms: ['A256GCM'],
          requiredClaims: ['exp'],
        });
        return schema.parse(payload.value);
      } catch {
        // Expired, sealed with an earlier secret, or not ours. All of them mean signed out.
        return null;
      }
    },

    async write(value: z.infer<Schema>): Promise<void> {
      const key = getSealingKey();
      if (!key) throw new Error('SESSION_SECRET is missing or too short');
      const sealed = await new EncryptJWT({ value })
        .setProtectedHeader({ alg: 'dir', enc: 'A256GCM' })
        .setAudience(cookieName)
        .setExpirationTime(Math.floor(Date.now() / 1000) + maxAgeSeconds)
        .encrypt(key);
      (await cookies()).set(cookieName, sealed, { ...options, maxAge: maxAgeSeconds });
    },

    async clear(): Promise<void> {
      if (canSealCookies()) (await cookies()).set(cookieName, '', { ...options, maxAge: 0 });
    },
  };
}
