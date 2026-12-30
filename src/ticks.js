// What the app's once-a-second timer does on each tick (tick() in src/main.js).

/**
 * n: ticks so far; shown: is the app in front (false: another app in front, or the screen off); navigating:
 * directions are on. While hidden, only what tracking, directions and saving need is due (#327). `chrome` is due
 * hidden too: the phone build switches background GPS there (renderChrome in src/main.js).
 */
export const ticksDue = (n, shown, navigating) => ({
  chrome: n % 5 === 0,
  friendRoute: n % 5 === 0,
  autosave: n % 20 === 0,
  saveTracks: n % 30 === 0,
  drawTracks: shown && n % 4 === 0,
  waits: shown && n % (navigating ? 90 : 180) === 0,
});
