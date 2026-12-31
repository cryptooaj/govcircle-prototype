export function formatAda(lovelace: bigint): string {
  const whole = (lovelace / 1_000_000n).toLocaleString('en-US');
  const cents = ((lovelace % 1_000_000n) / 10_000n).toString().padStart(2, '0');
  return `${whole}.${cents}`;
}

/** Leaves out the decimals of a whole amount. */
export const formatShortAda = (lovelace: bigint) => formatAda(lovelace).replace(/\.00$/, '');

/** Every decimal there is, for amounts that must match what the wallet shows. */
export function formatExactAda(lovelace: bigint): string {
  const whole = (lovelace / 1_000_000n).toLocaleString('en-US');
  const decimals = (lovelace % 1_000_000n).toString().padStart(6, '0').replace(/0+$/, '');
  return decimals ? `${whole}.${decimals}` : whole;
}

const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });

/** For a glance: 105.4K, 3.7B. */
export const formatCompact = (value: number) => compact.format(value);

export const formatCompactAda = (lovelace: bigint) => `${formatCompact(Number(lovelace / 1_000_000n))} ADA`;

export const formatPercent = (share: number, digits = 0) => `${(share * 100).toFixed(digits)}%`;

/** Keeps both ends of a long id. */
export const shorten = (id: string, head = 12, tail = 6) =>
  id.length <= head + tail + 1 ? id : `${id.slice(0, head)}…${id.slice(-tail)}`;

export const formatWholeAda = (ada: number) => `${ada.toLocaleString('en-US')} ADA`;
