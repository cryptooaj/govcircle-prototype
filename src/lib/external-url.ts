/** Returns the address only when it is a web link, so `javascript:` and similar never reach an `href`. */
export function toExternalUrl(value: string | undefined): string | null {
  if (!value || !URL.canParse(value)) return null;
  const { protocol, href } = new URL(value);
  return protocol === 'https:' || protocol === 'http:' ? href : null;
}
