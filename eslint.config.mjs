import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTypeScript from 'eslint-config-next/typescript';

const FEATURES = './src/features';

/** Dependencies point one way: app → features → components, lib and config. See docs/ARCHITECTURE.md. */
const layerZones = [
  {
    target: ['./src/components', './src/lib', './src/config'],
    from: ['./src/features', './src/app'],
    message: 'Shared code must not know about features or routes.',
  },
  { target: './src/features', from: './src/app', message: 'Features must not import routes.' },
  {
    target: `${FEATURES}/view-mode`,
    from: [
      'people',
      'communities',
      'constitution',
      'amendments',
      'opinions',
      'wallet',
      'profile',
      'governance',
      'voting',
      'delegation',
      'actors',
    ].map((name) => `${FEATURES}/${name}`),
  },
  {
    target: `${FEATURES}/sign-in`,
    from: [
      'people',
      'communities',
      'constitution',
      'amendments',
      'opinions',
      'wallet',
      'profile',
      'governance',
      'voting',
      'delegation',
      'actors',
      'view-mode',
    ].map((name) => `${FEATURES}/${name}`),
  },
  {
    target: [`${FEATURES}/people`, `${FEATURES}/communities`],
    from: [
      'constitution',
      'amendments',
      'opinions',
      'wallet',
      'profile',
      'governance',
      'voting',
      'delegation',
      'actors',
    ].map((name) => `${FEATURES}/${name}`),
  },
  {
    target: [`${FEATURES}/constitution`, `${FEATURES}/governance`],
    from: ['amendments', 'opinions', 'wallet', 'profile', 'voting', 'delegation', 'actors'].map(
      (name) => `${FEATURES}/${name}`,
    ),
  },
  {
    target: `${FEATURES}/wallet`,
    from: ['constitution', 'amendments', 'opinions', 'profile', 'voting', 'delegation', 'actors'].map(
      (name) => `${FEATURES}/${name}`,
    ),
  },
  {
    target: `${FEATURES}/profile`,
    from: ['constitution', 'amendments', 'opinions', 'voting', 'actors'].map((name) => `${FEATURES}/${name}`),
  },
  {
    target: `${FEATURES}/amendments`,
    from: ['opinions', 'wallet', 'profile', 'voting', 'delegation', 'actors'].map(
      (name) => `${FEATURES}/${name}`,
    ),
  },
  {
    target: `${FEATURES}/voting`,
    from: ['constitution', 'amendments', 'opinions', 'profile', 'actors'].map(
      (name) => `${FEATURES}/${name}`,
    ),
  },
  {
    target: `${FEATURES}/delegation`,
    from: ['constitution', 'amendments', 'opinions', 'profile', 'voting', 'actors'].map(
      (name) => `${FEATURES}/${name}`,
    ),
  },
  {
    target: `${FEATURES}/actors`,
    from: ['constitution', 'amendments', 'opinions', 'profile'].map((name) => `${FEATURES}/${name}`),
  },
  {
    target: `${FEATURES}/opinions`,
    from: ['voting', 'delegation', 'actors'].map((name) => `${FEATURES}/${name}`),
  },
];

export default defineConfig([
  ...nextVitals,
  ...nextTypeScript,
  {
    rules: {
      'import/no-restricted-paths': ['error', { zones: layerZones }],
      'import/order': [
        'error',
        {
          groups: ['builtin', 'external', 'internal', 'parent', ['sibling', 'index']],
          pathGroups: [{ pattern: '@/**', group: 'internal' }],
          'newlines-between': 'always',
          alphabetize: { order: 'asc', caseInsensitive: true },
        },
      ],
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { ignoreRestSiblings: true }],
      'no-console': ['error', { allow: ['warn', 'error'] }],
    },
  },
  globalIgnores(['.next/**', 'next-env.d.ts', 'playwright-report/**', 'test-results/**']),
]);
