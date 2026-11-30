// Map colours, zones and small helpers the app's screens share with the 3D map (src/map.js). Kept apart from the map
// itself so the start screen and lists can use them without loading the map code and three.js.
import { t } from './i18n.js';

export const COLORS = {
  diff: ['#1fa750', '#2b7de9', '#16181d', '#a3122f'],
  slow: '#4fe08a',
  park: '#ff8a00',
  track: '#ff2d92',
  lift: '#e03131',
  route: '#00d5ff',
  walk: '#ffb52e',      // the parts of a route done on foot
  closed: '#8d949e',
  me: '#0a84ff',
};
// Zones painted on the snow: tint, symbol, label colour, and what the zone means.
export const ZONES = {
  slow: { rgb: [255, 232, 120], sym: '▽', ink: '#8a6a00', name: 'Slow zone', text: 'Designated slow skiing and riding area.' },
  family: { rgb: [120, 190, 255], sym: '☺', ink: '#1d5fa8', name: 'Family zone', text: 'Family skiing area: gentle terrain, keep speeds down.' },
  learn: { rgb: [150, 232, 178], sym: '◍', ink: '#0b6c34', name: 'Beginner / kids’ area', text: 'Learning area or children’s snow garden.' },
  park: { rgb: [255, 168, 70], sym: '⬣', ink: '#b85a00', name: 'Terrain park', text: 'Jumps, rails, pipes, boardercross and fun slopes.' },
  race: { rgb: [205, 170, 245], sym: '⚑', ink: '#6a2fb5', name: 'Race course', text: 'Race or timed training course; may be closed to the public.' },
  sled: { rgb: [140, 215, 228], sym: '≋', ink: '#0d6c80', name: 'Sledding run', text: 'Toboggan or sledding run. Not a ski run.' },
  extreme: { rgb: [250, 150, 150], sym: '✕', ink: '#a3122f', name: 'Extreme terrain', text: 'Extreme or hike-to terrain, red check pattern. Experts only.' },
  free: { rgb: [168, 178, 190], sym: '≈', ink: '#4a5563', name: 'Freeride / ungroomed', text: 'Ungroomed freeride route or backcountry-style terrain, grey check pattern.' },
};

/** Smooth edges (antialiasing) are on by default on every screen (owner, 2026-11-23: jagged edges looked
 *  unprofessional on the iPhone). They can still be switched off under Appearance & advanced. */
export const DEFAULT_ANTIALIAS = true;

export function fmtAge(s) {
  if (s == null) return t('no location');
  if (s < 10) return t('just now');
  if (s < 90) return t('{0}s ago', Math.round(s / 10) * 10);
  if (s < 5400) return t('{0}m ago', Math.round(s / 60));
  return t('{0}h ago', Math.round(s / 3600));
}
