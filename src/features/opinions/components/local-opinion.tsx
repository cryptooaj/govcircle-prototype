'use client';

import { ButtonLink } from '@/components/ui/button';
import { communityRoutes } from '@/config/routes';

import type { ReferenceOptions } from '../types';

import { OpinionDetail } from './opinion-detail';
import { useOpinionSession } from './opinion-session-provider';

interface LocalOpinionProps {
  communityId: string;
  opinionId: string;
  references: ReferenceOptions;
}

/** An opinion that the visitor published in this tab. The server does not know it. */
export function LocalOpinion({ communityId, opinionId, references }: LocalOpinionProps) {
  const opinion = useOpinionSession().ownOpinions.find(({ id }) => id === opinionId);

  if (!opinion) {
    return (
      <div className="mx-auto max-w-lg py-16 text-center">
        <h1 className="text-3xl font-extrabold tracking-tight">This opinion is gone</h1>
        <p className="mt-3 mb-6 text-muted">
          GovCircle cannot save opinions yet. They stay in the tab where they were written until it is closed
          or reloaded.
        </p>
        <ButtonLink href={communityRoutes(communityId).opinions}>See all opinions</ButtonLink>
      </div>
    );
  }
  return <OpinionDetail opinion={opinion} references={references} />;
}
