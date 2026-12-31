const IPFS_ADDRESS = /^ipfs:\/\/([\w./-]+)$/;

/**
 * Returns the address only when it is a web link, so `javascript:` and similar never reach an `href`. Browsers cannot
 * open `ipfs://`, so those go through a public gateway.
 */
export function toExternalUrl(value: string | undefined): string | null {
  const ipfsPath = value && IPFS_ADDRESS.exec(value)?.[1];
  const address = ipfsPath ? `https://ipfs.io/ipfs/${ipfsPath}` : value;
  if (!address || !URL.canParse(address)) return null;
  const { protocol, href } = new URL(address);
  return protocol === 'https:' || protocol === 'http:' ? href : null;
}
