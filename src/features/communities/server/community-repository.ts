import 'server-only';

import type { Community } from '../types';

import { listedCommunities } from './listed-communities';

/** The only way the app reads communities. Async, because the backend API will replace the list here. */
export async function getCommunities(): Promise<Community[]> {
  return listedCommunities;
}

/** A community whose constitution can be used here, or null. */
export async function getOpenCommunity(id: string): Promise<Community | null> {
  return listedCommunities.find((community) => community.id === id && community.isOpen) ?? null;
}
