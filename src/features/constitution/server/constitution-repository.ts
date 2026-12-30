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

/** Every version with its full text, newest first. */
export async function getVersions(communityId: string): Promise<ConstitutionVersion[]> {
  return newestFirst.filter((version) => version.communityId === communityId);
}

export async function getVersionSummaries(communityId: string): Promise<ConstitutionVersionSummary[]> {
  return (await getVersions(communityId)).map(toSummary);
}

export async function getLatestVersion(communityId: string): Promise<ConstitutionVersion | null> {
  return (await getVersions(communityId))[0] ?? null;
}

export async function getVersion(communityId: string, version: string): Promise<ConstitutionVersion | null> {
  return (await getVersions(communityId)).find((candidate) => String(candidate.version) === version) ?? null;
}
