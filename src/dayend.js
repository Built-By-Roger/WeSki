/** Wrap up the ski day when leaving a mountain: end() files it, discard() drops it. Saving the day restarts the "where
 *  I've skied" recorder on this mountain's coordinates, so it is dropped last and the next mountain starts its own (it
 *  would otherwise draw this one's trail far off the map and save it there, #222). */
export async function closeDay(S, save, { end, discard }) {
  if (S.session) await (save ? end() : discard());
  S.crumbRec = null;
  S.historyLoaded = false;
}
