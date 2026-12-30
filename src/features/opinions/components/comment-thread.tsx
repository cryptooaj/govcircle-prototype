'use client';

import { type LucideIcon, MessageSquare, Star, ThumbsDown, ThumbsUp } from 'lucide-react';
import { useState } from 'react';

import { Avatar } from '@/components/ui/avatar';
import { RoleBadges } from '@/features/people/components/role-badges';

import { commentAnchor } from '../lib/comment-anchor';
import type { Comment, Reaction, ReferenceOptions } from '../types';

import { CommentEditor } from './comment-editor';
import { CommentText } from './comment-text';

interface CommentThreadProps {
  comment: Comment;
  /** Every comment of the opinion. The replies are found in it. */
  comments: Comment[];
  /** Null while no wallet is connected. */
  viewerId: string | null;
  references: ReferenceOptions;
  amendmentCount: number;
  onReply: (text: string, parentId: string) => void;
  onReact: (commentId: string, reaction: Reaction) => void;
}

/** A comment and, below it, the replies to it. */
export function CommentThread(props: CommentThreadProps) {
  const { comment, comments, viewerId, references, amendmentCount, onReply, onReact } = props;
  const { author } = comment;
  const [isReplying, setIsReplying] = useState(false);
  const replies = comments.filter((other) => other.parentId === comment.id);

  const reactions = [
    { type: 'like', label: 'Like', icon: ThumbsUp, by: comment.likedBy, active: 'text-success' },
    { type: 'dislike', label: 'Dislike', icon: ThumbsDown, by: comment.dislikedBy, active: 'text-error' },
    { type: 'favorite', label: 'Favorite', icon: Star, by: comment.favoritedBy, active: 'text-warning' },
  ] as const;

  return (
    <div>
      <article id={commentAnchor(comment.id)} className="flex gap-3 rounded-lg target:bg-primary/5">
        <Avatar src={author.avatarUrl} />
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <span className="font-bold">{author.username}</span>
            <span className="text-sm text-muted">{author.handle}</span>
            <RoleBadges roles={author.roles} />
          </div>
          <CommentText text={comment.text} versions={references.versions} />
          <div className="flex items-center gap-2">
            {reactions.map(({ type, label, icon, by, active }) => (
              <ReactionButton
                key={type}
                label={label}
                icon={icon}
                count={by.length}
                isActive={viewerId !== null && by.includes(viewerId)}
                activeClassName={active}
                disabled={viewerId === null}
                onClick={() => onReact(comment.id, type)}
              />
            ))}
            {viewerId !== null && (
              <button
                type="button"
                aria-expanded={isReplying}
                onClick={() => setIsReplying(!isReplying)}
                className="flex min-h-11 items-center gap-1.5 px-1 text-sm font-semibold text-muted hover:text-primary aria-expanded:text-primary"
              >
                <MessageSquare size={15} aria-hidden="true" />
                Reply
              </button>
            )}
          </div>
          {isReplying && viewerId !== null && (
            <CommentEditor
              label={`Reply to ${author.username}`}
              references={references}
              amendmentCount={amendmentCount}
              onCancel={() => setIsReplying(false)}
              onSubmit={(text) => {
                onReply(text, comment.id);
                setIsReplying(false);
              }}
            />
          )}
        </div>
      </article>

      {replies.length > 0 && (
        <div className="mt-3 ml-4 space-y-4 border-l-2 border-border/60 pl-4 md:pl-6">
          {replies.map((reply) => (
            <CommentThread key={reply.id} {...props} comment={reply} />
          ))}
        </div>
      )}
    </div>
  );
}

interface ReactionButtonProps {
  label: string;
  icon: LucideIcon;
  count: number;
  isActive: boolean;
  activeClassName: string;
  disabled: boolean;
  onClick: () => void;
}

function ReactionButton({
  label,
  icon: Icon,
  count,
  isActive,
  activeClassName,
  disabled,
  onClick,
}: ReactionButtonProps) {
  return (
    <button
      type="button"
      aria-label={`${label}, ${count}`}
      aria-pressed={isActive}
      disabled={disabled}
      onClick={onClick}
      className={`flex min-h-11 min-w-11 items-center gap-1.5 px-1 text-sm transition-colors enabled:hover:text-foreground ${
        isActive ? activeClassName : 'text-muted'
      }`}
    >
      <Icon size={15} className={isActive ? 'fill-current' : ''} aria-hidden="true" />
      {count}
    </button>
  );
}
