// The one place a built resort.json (map plus routing graph) is split into the two files the app downloads, and put
// back together. Used by the app build (vite.config.js), tools/maps_r2.mjs and tools/preview/{deploy,maps}.mjs.
//
// The two files are linked only by position numbers (a graph edge's `r` is a position in resort.trails or
// resort.lifts), so both carry the same `build` stamp: a hash of the whole map as built. The app compares the stamps
// and never combines a map with directions data from another build (issue #204). The stamp depends only on the map's
// content, so every tool that splits the same map gives the same stamp.
import { createHash } from 'node:crypto';

const unstamped = (o) => { const c = { ...o }; delete c.build; return c; };

/** The build stamp of a whole resort.json (graph included, wherever it sits in the file; any old stamp left out). */
export function buildStamp(R) {
  const rest = unstamped(R), graph = rest.graph && typeof rest.graph === 'object' ? unstamped(rest.graph) : rest.graph ?? null;
  delete rest.graph;
  return createHash('sha1').update(JSON.stringify(rest)).update('\n').update(JSON.stringify(graph)).digest('hex').slice(0, 12);
}

/** Split a whole resort.json into { resort, graph }, both stamped. A map without a graph gives graph null. */
export function splitGraph(R) {
  const build = buildStamp(R);
  const resort = unstamped(R), graph = resort.graph ? { ...unstamped(resort.graph), build } : null;
  delete resort.graph;
  resort.build = build;
  return { resort, graph };
}

/** Put a downloaded resort.json and graph.json back into one file, as the build tools write it (stamps removed). */
export function joinGraph(resort, graph) {
  const R = unstamped(resort);
  if (graph) R.graph = unstamped(graph);
  return R;
}
