export function formatAda(lovelace: bigint): string {
  const whole = (lovelace / 1_000_000n).toLocaleString('en-US');
  const cents = ((lovelace % 1_000_000n) / 10_000n).toString().padStart(2, '0');
  return `${whole}.${cents}`;
}

/** Leaves out the decimals of a whole amount. */
export const formatShortAda = (lovelace: bigint) => formatAda(lovelace).replace(/\.00$/, '');

/** Keeps both ends of a long id. */
export const shorten = (id: string, head = 12, tail = 6) =>
  id.length <= head + tail + 1 ? id : `${id.slice(0, head)}…${id.slice(-tail)}`;

export const formatWholeAda = (ada: number) => `${ada.toLocaleString('en-US')} ADA`;
