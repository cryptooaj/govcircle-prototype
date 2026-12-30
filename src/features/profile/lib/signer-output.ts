/**
 * Reads what `cardano-signer sign` prints: a signature of 64 bytes and a public key of 32, in hex. Anything longer
 * is refused and never sent, because the detailed output of that tool also holds the secret key.
 */
export function parseSignerOutput(output: string): { signature: string; publicKey: string } | null {
  const match = /^([0-9a-f]{128})\s+([0-9a-f]{64})$/i.exec(output.trim());
  return match ? { signature: match[1]!.toLowerCase(), publicKey: match[2]!.toLowerCase() } : null;
}
