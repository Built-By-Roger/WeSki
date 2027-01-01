import js from '@eslint/js';
import globals from 'globals';
import escape from './tools/escape_rule.mjs';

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
  // Values put into HTML must be escaped (#323). The names are imported things that are our own text, numbers or finished HTML.
  { files: ['src/**/*.js'], plugins: { weski: { rules: { escape } } }, rules: { 'weski/escape': ['error', { trusted: [
    // src/rating.js, src/mapstyle.js, src/routing.js, src/routesteps.js, src/look.js and other fixed lists and labels
    'runCss', 'runSym', 'runColor', 'levelName', 'scheme', 'classesUsed', 'stepColor', 'ZONES', 'COLORS', 'GRADE_NAMES', 'TOLERANCE', 'fmtAge',
    'CHARACTERS', 'SKIN', 'HAIR_COLORS', 'LENS', 'HAT_COLORS', 'PANTS', 'GEAR', 'HEADS', 'HAIRS', 'LANGS', 'PASSES', 'FEEDBACK_TAGS', 'FEEDBACK_LABELS', 'COLOUR_CLASSES', 'US_LEVELS',
    // numbers, dates and links built from digits
    'cellColour', 'telHref', 'fmtCoords', 'fmtDayNumber', 'fmtShortDate', 'fmtWeekday', 'fmtLongDate', 'fmtHour', 'roundHalfUp', 'bandOf', 'describeCode', 'ageText',
    // finished HTML, checked in the file that makes it
    'LANDSCAPE_GLSL',   // graphics chip code, not HTML
    'radarCard', 'avatarSvg', 'ctx.back', 'ctx.offlineBanner', 'ctx.pinTags', 'pin.matchHtml',
  ] }] } },
  // the mountains' public pages: texts and colours of src/rating.js
  { files: ['worker/mountainpage.js'], plugins: { weski: { rules: { escape } } }, rules: { 'weski/escape': ['error', { trusted: ['scheme'] }] } },
  // VERSION is never read: the build writes a content hash into it so that every release changes sw.js and the phone updates.
  { files: ['public/sw.js'], languageOptions: { globals: globals.serviceworker }, rules: { 'no-unused-vars': ['warn', { varsIgnorePattern: '^VERSION$' }] } },
  { files: ['worker/**/*.js', 'tools/preview/worker.js', 'tools/preview/testsite.js'], languageOptions: { globals: { ...globals.serviceworker, ...globals.node, WebSocketPair: 'readonly' } } },
  {
    files: ['tools/**/*.mjs', 'tests/**/*.{js,mjs}', 'vite.config.js', 'eslint.config.js'],
    languageOptions: { globals: globals.node },
  },
  // asked from Node, answered inside the app's page
  { files: ['ios-beta/plugin_test.mjs'], languageOptions: { globals: { ...globals.node, ...globals.browser } } },
  { files: ['tests/acceptance/*.mjs', 'tests/smoke/start.mjs', 'tests/smoke/sheet.mjs', 'tests/smoke/a11y.mjs'], languageOptions: { globals: { ...globals.node, ...globals.browser } } },
];
