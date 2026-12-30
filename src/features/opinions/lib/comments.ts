import type { Comment, Reaction } from '../types';

const without = (ids: string[], id: string) => ids.filter((other) => other !== id);

const toggle = (ids: string[], id: string) => (ids.includes(id) ? without(ids, id) : [...ids, id]);

function react(comment: Comment, reaction: Reaction, personId: string): Comment {
  switch (reaction) {
    case 'favorite':
      return { ...comment, favoritedBy: toggle(comment.favoritedBy, personId) };
    case 'like':
      return {
        ...comment,
        likedBy: toggle(comment.likedBy, personId),
        dislikedBy: without(comment.dislikedBy, personId),
      };
    case 'dislike':
      return {
        ...comment,
        dislikedBy: toggle(comment.dislikedBy, personId),
        likedBy: without(comment.likedBy, personId),
      };
  }
}

/** Adds or takes back a reaction. Liking and disliking exclude each other. */
export const toggleReaction = (
  comments: Comment[],
  commentId: string,
  reaction: Reaction,
  personId: string,
) => comments.map((comment) => (comment.id === commentId ? react(comment, reaction, personId) : comment));
