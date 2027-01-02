// Resorts listed on the start-screen globe that do not have a built 3D map yet. Resorts with a
// map come from /data/index.json (written by tools/build_index.py) and are not listed here: remove an entry
// here once its mountain is built (the map's id can differ, e.g. Tremblant and Whistler), or it shows twice.
// main.js also leaves out any entry within 15 km of a built mountain, and tests/resorts-list.test.js checks it.
export const COMING_SOON = [
];

// Mountains taken out of the app because they have closed (docs/CLOSED_THIS_WINTER.md). They are in no list, search,
// globe or forecast, but a day saved there, a download or a group still finds its name and its map here, so their files
// stay in the map storage (their ids stay in public/data/r2.json) and their country stays in src/emergency.json.
export const GONE = [
  { id: 'nasfjallet', name: 'Näsfjället', region: 'Dalarna, Sweden', tz: 'Europe/Stockholm', lat: 61.37431, lon: 12.92613, baseLat: 61.38006, baseLon: 12.93573, top: 824, base: 652, trails: 12, lifts: 1, zones: true, bytes: 203165, checked: true, coarse: true, ext: [1946, 1890], available: true },
  { id: 'unterberg', name: 'Unterberg', region: 'Lower Austria, Austria', tz: 'Europe/Vienna', lat: 47.9384, lon: 15.81931, baseLat: 47.93334, baseLon: 15.83484, top: 1334, base: 921, trails: 11, lifts: 5, zones: true, bytes: 425825, checked: false, coarse: true, ext: [3780, 2352], available: true },
];
