'use client';

import { createContext, type ReactNode, useContext, useMemo, useState } from 'react';

import type { Viewer } from '@/features/profile/types';

import { createLocalOpinionId } from '../lib/local-opinion-id';
import type { Comment, Opinion, OpinionContent } from '../types';

export interface OwnOpinion extends Opinion {
  /** The viewer who wrote it. */
  ownerId: string;
}

const EMPTY_DRAFT: OpinionContent = { intent: '', events: [], amendments: [] };

interface OpinionSession {
  /** Newest first. */
  ownOpinions: OwnOpinion[];
  publish: (communityId: string, content: OpinionContent, author: Viewer) => void;
  draft: OpinionContent;
  saveDraft: (draft: OpinionContent) => void;
  /** Comments of opinions that the visitor has reacted to, by opinion id. */
  changedComments: Partial<Record<string, Comment[]>>;
  saveComments: (opinionId: string, comments: Comment[]) => void;
}

const OpinionSessionContext = createContext<OpinionSession | null>(null);

export function useOpinionSession(): OpinionSession {
  const context = useContext(OpinionSessionContext);
  if (!context) throw new Error('useOpinionSession must be used inside an OpinionSessionProvider');
  return context;
}

/**
 * Keeps what the visitor writes until the tab is closed or reloaded. This is the part that calls to
 * the backend API will replace.
 */
export function OpinionSessionProvider({ children }: { children: ReactNode }) {
  const [ownOpinions, setOwnOpinions] = useState<OwnOpinion[]>([]);
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [changedComments, setChangedComments] = useState<OpinionSession['changedComments']>({});

  const session = useMemo<OpinionSession>(
    () => ({
      ownOpinions,
      publish: (communityId, content, { id: ownerId, ...author }) => {
        const now = new Date().toISOString();
        const opinion: OwnOpinion = {
          ...content,
          id: createLocalOpinionId(),
          communityId,
          ownerId,
          author,
          status: 'Live',
          createdAt: now,
          updatedAt: now,
          comments: [],
        };
        setOwnOpinions((current) => [opinion, ...current]);
        setDraft(EMPTY_DRAFT);
      },
      draft,
      saveDraft: setDraft,
      changedComments,
      saveComments: (opinionId, comments) =>
        setChangedComments((current) => ({ ...current, [opinionId]: comments })),
    }),
    [ownOpinions, draft, changedComments],
  );

  return <OpinionSessionContext value={session}>{children}</OpinionSessionContext>;
}
