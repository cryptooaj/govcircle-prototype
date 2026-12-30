import 'server-only';

import type { ConstitutionVersion, ConstitutionVersionSummary } from '../types';

import { sampleVersions } from './sample-versions';

/**
 * The only way the app reads constitution versions. The functions are async because the backend API
 * will replace the sample data here, and nothing that calls them should have to change.
 */
const newestFirst = sampleVersions.toSorted((a, b) => b.enactedEpoch - a.enactedEpoch);

const toSummary = ({ preamble, parts, rules, ...summary }: ConstitutionVersion): ConstitutionVersionSummary =>
  summary;

export async function getVersionSummaries(): Promise<ConstitutionVersionSummary[]> {
  return newestFirst.map(toSummary);
}

/** Every version with its full text, newest first. */
export async function getVersions(): Promise<ConstitutionVersion[]> {
  return newestFirst;
}

export async function getLatestVersion(): Promise<ConstitutionVersion> {
  return newestFirst[0]!;
}

export async function getVersion(version: string): Promise<ConstitutionVersion | null> {
  return newestFirst.find((candidate) => String(candidate.version) === version) ?? null;
}
