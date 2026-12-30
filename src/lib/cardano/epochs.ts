/** Mainnet epochs have had the same length since Shelley, so one known start gives all the others. */
const KNOWN_EPOCH = { number: 592, startsAt: 1_761_947_091 };
const EPOCH_SECONDS = 432_000;

/** When a mainnet epoch starts, as ISO 8601. Correct from epoch 208 on. */
export const epochStart = (epoch: number): string =>
  new Date((KNOWN_EPOCH.startsAt + (epoch - KNOWN_EPOCH.number) * EPOCH_SECONDS) * 1000).toISOString();
