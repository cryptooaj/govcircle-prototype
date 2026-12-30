import 'server-only';

import type { Person } from '../types';

/**
 * Made-up people that sample opinions, comments and events are attributed to. Their ids are well-formed, but
 * nobody holds the keys. The photos are placeholders and still need to be replaced.
 */
export const samplePeople = {
  haruto: {
    username: 'Haruto Arai',
    handle: '$haruto_demo',
    avatarUrl: '/people/haruto.jpeg',
    roles: [
      { type: 'DRep', id: 'drep1ygqszqgpqyqszqgpqyqszqgpqyqszqgpqyqszqgpqyqszqgweajrn' },
      { type: 'SPO', id: 'pool1qyqszqgpqyqszqgpqyqszqgpqyqszqgpqyqszqgpqyqszp9s8mq' },
    ],
  },
  marcus: {
    username: 'Marcus Vale',
    handle: '$marcus_demo',
    avatarUrl: '/people/marcus.jpg',
    roles: [
      { type: 'DRep', id: 'drep1ygpqyqszqgpqyqszqgpqyqszqgpqyqszqgpqyqszqgpqyqsahpxyl' },
      { type: 'SPO', id: 'pool1qgpqyqszqgpqyqszqgpqyqszqgpqyqszqgpqyqszqgpqyurt4w8' },
    ],
  },
  elena: {
    username: 'Elena Costa',
    handle: '$elena_demo',
    avatarUrl: '/people/elena.jpg',
    roles: [
      { type: 'DRep', id: 'drep1ygpsxqcrqvpsxqcrqvpsxqcrqvpsxqcrqvpsxqcrqvpsxqcdzrvzl' },
      { type: 'SPO', id: 'pool1qvpsxqcrqvpsxqcrqvpsxqcrqvpsxqcrqvpsxqcrqvpsx6m90l2' },
    ],
  },
  jordan: {
    username: 'Jordan Reyes',
    handle: '$jordan_demo',
    avatarUrl: '/people/jordan.jpg',
    roles: [
      { type: 'DRep', id: 'drep1ygzqgpqyqszqgpqyqszqgpqyqszqgpqyqszqgpqyqszqgpqjfupaf' },
      { type: 'SPO', id: 'pool1qszqgpqyqszqgpqyqszqgpqyqszqgpqyqszqgpqyqszqghguhvd' },
    ],
  },
  oliver: {
    username: 'Oliver Grant',
    handle: '$oliver_demo',
    avatarUrl: '/people/oliver.jpg',
    roles: [
      { type: 'DRep', id: 'drep1ygzs2pg9q5zs2pg9q5zs2pg9q5zs2pg9q5zs2pg9q5zs2pgzu7tmf' },
      { type: 'CC', id: 'cc_hot1qgzs2pg9q5zs2pg9q5zs2pg9q5zs2pg9q5zs2pg9q5zs2pgsgvpgy' },
    ],
  },
  lucien: {
    username: 'Lucien Moreau',
    handle: '$lucien_demo',
    avatarUrl: '/people/lucien.jpg',
    roles: [
      { type: 'DRep', id: 'drep1ygrqvpsxqcrqvpsxqcrqvpsxqcrqvpsxqcrqvpsxqcrqvps3jzlu9' },
      { type: 'CC', id: 'cc_hot1qgrqvpsxqcrqvpsxqcrqvpsxqcrqvpsxqcrqvpsxqcrqvpsrxs40g' },
    ],
  },
  amara: {
    username: 'Amara Obi',
    handle: '$amara_demo',
    avatarUrl: '/people/amara.jpg',
    roles: [{ type: 'DRep', id: 'drep1ygrswpc8qurswpc8qurswpc8qurswpc8qurswpc8qurswpcp8q469' }],
  },
  simon: {
    username: 'Simon Tremblay',
    handle: '$simon_demo',
    avatarUrl: '/people/simon.jpg',
    roles: [
      { type: 'SPO', id: 'pool1pqyqszqgpqyqszqgpqyqszqgpqyqszqgpqyqszqgpqyqsyxqrtp' },
      { type: 'CC', id: 'cc_hot1qgyqszqgpqyqszqgpqyqszqgpqyqszqgpqyqszqgpqyqszqge5x8f' },
    ],
  },
  viktor: {
    username: 'Viktor Novak',
    handle: '$viktor_demo',
    avatarUrl: '/people/viktor.jpg',
    roles: [
      { type: 'DRep', id: 'drep1ygysjzgfpyysjzgfpyysjzgfpyysjzgfpyysjzgfpyysjzg2cyxjy' },
      { type: 'CC', id: 'cc_hot1qgysjzgfpyysjzgfpyysjzgfpyysjzgfpyysjzgfpyysjzgcvkvpf' },
    ],
  },
} satisfies Record<string, Person>;
