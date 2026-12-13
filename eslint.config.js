import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['dist/', 'public/data/', 'design/', 'node_modules/', 'worker/static/', 'tools/dev/', 'tools/preview/.build/'] },
  js.configs.recommended,
  {
    rules: {
      'no-unused-vars': ['warn', { args: 'none', caughtErrors: 'none', ignoreRestSiblings: true }],
      'no-control-regex': 'off',
    },
  },
  { files: ['src/**/*.js', 'public/**/*.js', 'ios-beta/native.js'], languageOptions: { globals: globals.browser } },
  // VERSION is never read: the build writes a content hash into it so that every release changes sw.js and the phone updates.
  { files: ['public/sw.js'], languageOptions: { globals: globals.serviceworker }, rules: { 'no-unused-vars': ['warn', { varsIgnorePattern: '^VERSION$' }] } },
  { files: ['worker/**/*.js', 'tools/preview/worker.js', 'tools/preview/testsite.js'], languageOptions: { globals: { ...globals.serviceworker, ...globals.node, WebSocketPair: 'readonly' } } },
  {
    files: ['tools/**/*.mjs', 'tests/**/*.{js,mjs}', 'vite.config.js', 'eslint.config.js'],
    languageOptions: { globals: globals.node },
  },
  { files: ['tests/acceptance/*.mjs', 'tests/smoke/start.mjs', 'tests/smoke/sheet.mjs', 'tests/smoke/a11y.mjs'], languageOptions: { globals: { ...globals.node, ...globals.browser } } },
];
