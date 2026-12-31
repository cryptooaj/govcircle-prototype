'use client';

import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useProfile } from '@/features/profile/components/profile-provider';
import { useWallet } from '@/features/wallet/components/wallet-provider';

import { toggleReaction } from '../lib/comments';
import type { Comment, Opinion, Reaction, ReferenceOptions } from '../types';

import { CommentEditor } from './comment-editor';
import { CommentThread } from './comment-thread';
import { useOpinionSession } from './opinion-session-provider';

interface CommentsSectionProps {
  opinion: Pick<Opinion, 'id' | 'comments'>;
  amendmentCount: number;
  references: ReferenceOptions;
}

export function CommentsSection({ opinion, amendmentCount, references }: CommentsSectionProps) {
  const { openWalletDialog } = useWallet();
  const { viewer } = useProfile();
  const { changedComments, saveComments } = useOpinionSession();
  const [addedId, setAddedId] = useState<string | null>(null);
  const comments = changedComments[opinion.id] ?? opinion.comments;

  const addComment = (text: string, parentId: string | null) => {
    if (!viewer) return;
    const { id, ...author } = viewer;
    const comment: Comment = {
      id: crypto.randomUUID(),
      author,
      text,
      parentId,
      likedBy: [],
      dislikedBy: [],
      favoritedBy: [],
    };
    saveComments(opinion.id, [comment, ...comments]);
    setAddedId(comment.id);
  };

  const handleReaction = (commentId: string, reaction: Reaction) => {
    if (viewer) saveComments(opinion.id, toggleReaction(comments, commentId, reaction, viewer.id));
  };

  return (
    <Card>
      <h2 className="mb-5 text-xl font-bold">Comments ({comments.length})</h2>
      {viewer ? (
        <CommentEditor
          label="Write a comment"
          references={references}
          amendmentCount={amendmentCount}
          onSubmit={(text) => addComment(text, null)}
        />
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-xl bg-surface-muted p-6 text-center text-muted">
          <p>Connect your wallet to join the discussion.</p>
          <Button onClick={openWalletDialog}>Connect wallet</Button>
        </div>
      )}
      <div className="mt-8 space-y-6">
        {comments.length === 0 && (
          <p className="py-4 text-center text-muted">No comments yet. Start the discussion.</p>
        )}
        {comments
          .filter((comment) => comment.parentId === null)
          .map((comment) => (
            <CommentThread
              key={comment.id}
              comment={comment}
              comments={comments}
              viewerId={viewer?.id ?? null}
              addedId={addedId}
              references={references}
              amendmentCount={amendmentCount}
              onReply={addComment}
              onReact={handleReaction}
              onConnect={openWalletDialog}
            />
          ))}
      </div>
    </Card>
  );
}
