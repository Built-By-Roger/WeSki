// A mountain's map (resort.json) and its directions data (graph.json) are linked only by position numbers, so they
// must come from the same build. Both carry the build's stamp (tools/graph_split.mjs); files made before the stamp
// existed carry none and are trusted as before, until the maps are next uploaded (#204).

/** Do this map and this directions data belong together? True when either has no stamp. */
export const sameBuild = (resort, graph) => !resort?.build || !graph?.build || resort.build === graph.build;

/** Did the map's height grid change between two copies of resort.json (then its terrain files changed too)? */
export const gridChanged = (a, b) => JSON.stringify([a?.grid, a?.surround]) !== JSON.stringify([b?.grid, b?.surround]);

// Closures shared in a group are run numbers, so they only mean something on the build they were marked on (#326).
/** This phone's closures as GroupClient.setClosures takes them: the list and the stamp of the map it belongs to. */
export const sharedClosures = (closures, resort) => [[...closures], resort.build];

/** Take the group's closures over this phone's? Only from the same build and when they differ; on joining (first), a
 *  group without any does not clear the ones marked here. st: the group's state. */
export const takeClosures = (resort, st, mine, first) => sameBuild(resort, { build: st.closuresBuild })
  && st.closures.join() !== [...mine].sort().join() && !(first && mine.size && !st.closures.length);
