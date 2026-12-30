import { versionHistoryData } from '../data/versionHistory';

/** Every constitution version, newest first. */
export const versionsByEpoch = [...versionHistoryData].sort(
  (a, b) => Number(b.meta.enactedEpoch) - Number(a.meta.enactedEpoch),
);

export const latestVersion = versionsByEpoch[0];

/** Titles repeat "Cardano Blockchain Ecosystem Constitution — "; lists only need what differs. */
export const shortTitle = (title: string) => title.split('—').at(-1)!.trim();
