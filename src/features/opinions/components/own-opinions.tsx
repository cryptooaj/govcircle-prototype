'use client';

import Link from 'next/link';

import { ButtonLink } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { communityRoutes, HOME_ROUTE } from '@/config/routes';
import { useProfile } from '@/features/profile/components/profile-provider';

import { useOpinionSession } from './opinion-session-provider';
import { OpinionStatusBadge } from './opinion-status-badge';

/** What the visitor has published. */
export function OwnOpinions() {
  const { viewer } = useProfile();
  const opinions = useOpinionSession().ownOpinions.filter(({ ownerId }) => ownerId === viewer?.id);

  return (
    <Card>
      <h2 className="mb-3 text-xl font-bold">Your opinions</h2>
      {opinions.length === 0 ? (
        <p className="text-muted">You have not published an opinion yet.</p>
      ) : (
        <ul>
          {opinions.map((opinion) => (
            <li key={opinion.id} className="border-t border-border first:border-0">
              <Link
                href={communityRoutes(opinion.communityId).opinion(opinion.id)}
                className="flex min-h-12 items-center gap-3 py-2 hover:text-primary"
              >
                <span className="flex-1 truncate">{opinion.intent}</span>
                <OpinionStatusBadge status={opinion.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
      <ButtonLink href={HOME_ROUTE} className="mt-4">
        Choose a constitution to write about
      </ButtonLink>
    </Card>
  );
}
