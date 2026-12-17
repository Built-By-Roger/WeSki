// Lets Node load the Worker's modules the way Vite does, where a .json file is imported without `with { type: 'json' }`
// (worker/digest.js). Use: node --import ./tools/dev/json-loader.mjs <script>
import { register } from 'node:module';

register('data:text/javascript,' + encodeURIComponent(`
export async function load(url, context, next) {
  if (url.endsWith('.json')) return next(url, { ...context, importAttributes: { ...context.importAttributes, type: 'json' } });
  return next(url, context);
}`));
