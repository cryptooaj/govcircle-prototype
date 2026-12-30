import 'server-only';

import type { Person } from '../types';

/** The people that sample opinions, comments and events are attributed to. */
export const samplePeople = {
  yuta: {
    username: 'YUTA-Cardano/CPA(DMは全て詐欺)',
    handle: '$yuta',
    avatarUrl: '/people/yuta.jpeg',
    roles: [
      { type: 'DRep', id: 'drep1y2200we9c904un36tzaearntzzl63snffuul9qsk0te4utqfkke0w' },
      { type: 'SPO', id: 'pool1vxz0deezj5c2950e7arpzfqxzq8zd9kawsullrzjw5rsq0yhxgr' },
    ],
  },
  pete: {
    username: 'Peter Bui',
    handle: '$pete',
    avatarUrl: '/people/pete.jpg',
    roles: [
      { type: 'DRep', id: 'drep1yftc8zs7gjcj4a9nxzplz4wg6cwweya0kxp8adnw59vsyrqvrysud' },
      { type: 'SPO', id: 'pool1vev8z03vh7jwx3mfrgzrt9fltt97nupaxv8ffj4r5r8mgwts5ze' },
    ],
  },
  linda: {
    username: 'Linda - Cryptofly',
    handle: '$cryptofly',
    avatarUrl: '/people/linda.jpg',
    roles: [
      { type: 'DRep', id: 'drep1yfu5d42qfu7e3euu4kkamcg3g3z2zn6sd674gkdww8ey63stlsrlt' },
      { type: 'SPO', id: 'pool18zf8txwv8lmtpq2src8wrhz0pjut5qft8h5tfxnctwc95r7jvvj' },
    ],
  },
  peyton: {
    username: 'Peyton',
    handle: '$bigpey',
    avatarUrl: '/people/peyton.jpg',
    roles: [
      { type: 'DRep', id: 'drep1y20fpc0f6qjl4edtl9cxzrvqzd8jkzr6ja7p0p2n7cxragqkurae3' },
      { type: 'SPO', id: 'pool13crd2ljx87988umk22er6ynwadfwdqupdpcq6prc6v59z62kxse' },
    ],
  },
  phil: {
    username: 'Phil',
    handle: '$plutuspioneer',
    avatarUrl: '/people/phil.jpg',
    roles: [
      { type: 'DRep', id: 'drep1yg343cyuckglj48a6gpcey7fkfcy5x5f9g65wme3ne9q2mgaedmkm' },
      { type: 'CC', id: 'keyHash-732010e59095172a0d98f7d6944724bed4920b3f5eec936ec9fc7f' },
    ],
  },
  ktorz: {
    username: 'KtorZ',
    handle: '$ktorz',
    avatarUrl: '/people/ktorz.jpg',
    roles: [
      { type: 'DRep', id: 'drep1yg343cyuckglj48a6gpcey7fkfcy5x5f9g65wme3ne9q2mgaedmkm' },
      { type: 'CC', id: 'keyHash-9f3a6d2c4b8e1a7d5f0c92e4a6b1d8f7c3e5a9b0d4f6c8a2' },
    ],
  },
  bee: {
    username: 'Bee',
    handle: '$BeatriceAnihiri',
    avatarUrl: '/people/bee.jpg',
    roles: [{ type: 'DRep', id: 'drep1yg343cyuckglj48a6gpcey7fkfcy5x5f9g65wme3ne9q2mgaedmkm' }],
  },
  hornan: {
    username: 'Mike Hornan',
    handle: '$hornan',
    avatarUrl: '/people/hornan.jpg',
    roles: [
      { type: 'SPO', id: 'pool1mt8sdg37f2h3rypyuc77k7vxrjshtvjw04zdjlae9vdzyt9uu34' },
      { type: 'CC', id: 'keyHash-9f3a6d2c4b8e1a7d5f0c92e4a6b1d8f7c3e5a9b0d4f6c8a2' },
    ],
  },
  cerny: {
    username: 'Nicolas Cerny',
    handle: '$NicolasC3rny',
    avatarUrl: '/people/cerny.jpg',
    roles: [
      { type: 'DRep', id: 'drep1yttcav7gh3xlkqd876gmgma32c7qj555ajnn3fnp9kl6l4g97vcyz' },
      { type: 'CC', id: 'keyHash-9f3a6d2c4b8e1a7d5f0c92e4a6b1d8f7c3e5a9b0d4f6c8a2' },
    ],
  },
} satisfies Record<string, Person>;
