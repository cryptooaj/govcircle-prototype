import { expect, it } from 'vitest';

import type { Comment } from '../types';

import { toggleReaction } from './comments';

const comment = (id: string): Comment => ({
  id,
  author: { username: 'Ada', handle: '$ada', avatarUrl: '', roles: [] },
  text: 'Hello',
  parentId: null,
  likedBy: ['other'],
  dislikedBy: [],
  favoritedBy: [],
});

it('adds a reaction and takes it back', () => {
  const liked = toggleReaction([comment('1'), comment('2')], '1', 'like', 'me');
  expect(liked.map(({ likedBy }) => likedBy)).toEqual([['other', 'me'], ['other']]);
  expect(toggleReaction(liked, '1', 'like', 'me')[0]?.likedBy).toEqual(['other']);
});

it('replaces a like with a dislike and leaves favorites alone', () => {
  let comments = toggleReaction([comment('1')], '1', 'like', 'me');
  comments = toggleReaction(comments, '1', 'favorite', 'me');
  comments = toggleReaction(comments, '1', 'dislike', 'me');
  expect(comments[0]).toMatchObject({ likedBy: ['other'], dislikedBy: ['me'], favoritedBy: ['me'] });
});
