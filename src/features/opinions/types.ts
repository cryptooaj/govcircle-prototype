import type { Amendment } from '@/features/amendments/types';
import type { ConstitutionVersionSummary } from '@/features/constitution/types';
import type { Person } from '@/features/people/types';

export const OPINION_STATUSES = ['Live', 'Voting', 'Ratified', 'Denied', 'Closed', 'Draft'] as const;

export type OpinionStatus = (typeof OPINION_STATUSES)[number];

export type EventStatus = 'Upcoming' | 'Live' | 'Finished' | 'Canceled';
export type EventPlatform = 'x' | 'youtube' | 'discord' | 'facebook' | 'instagram';
export type EventDuty = 'Host' | 'Co-Host' | 'Speaker';

export interface EventHost {
  person: Person;
  duty: EventDuty;
}

export interface OpinionEvent {
  id: string;
  subject: string;
  description: string;
  /** ISO 8601, in UTC. */
  startsAt: string;
  duration: string;
  status: EventStatus;
  platform: EventPlatform;
  link?: string;
  hosts: EventHost[];
}

export type Reaction = 'like' | 'dislike' | 'favorite';

export interface Comment {
  id: string;
  author: Person;
  text: string;
  /** The comment this one replies to. */
  parentId: string | null;
  /** Ids of the people who reacted. */
  likedBy: string[];
  dislikedBy: string[];
  favoritedBy: string[];
}

/** What an author writes. */
export interface OpinionContent {
  intent: string;
  events: OpinionEvent[];
  amendments: Amendment[];
}

export interface Opinion extends OpinionContent {
  id: string;
  /** Whose constitution it is about. */
  communityId: string;
  author: Person;
  status: OpinionStatus;
  /** ISO 8601, in UTC. */
  createdAt: string;
  updatedAt: string;
  comments: Comment[];
}

/** What a list of opinions needs. */
export interface OpinionSummary extends Pick<
  Opinion,
  'id' | 'communityId' | 'author' | 'intent' | 'status' | 'createdAt' | 'updatedAt'
> {
  amendmentCount: number;
  commentCount: number;
}

/** What a comment can point to. */
export interface ReferenceOptions {
  people: Pick<Person, 'username' | 'handle'>[];
  versions: Pick<ConstitutionVersionSummary, 'communityId' | 'version' | 'label'>[];
}
