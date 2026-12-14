# Canada ratings (lane B): where it stands

Branch `claude/ratings-ca-1`. Ratings read from each resort's own trail map (method: `docs/ADDING_MOUNTAINS.md`).

Done:
- Whistler Blackcomb: official file only (205 runs). Map not rebuilt here: lane C rebuilds it on `claude/glade-duplicates`. Differences from OpenStreetMap: Surprise (resort black, OSM double), Big Easy (resort blue, OSM green). Not readable, keep OSM: Flute Bowl, North Flute Bowl, Showcase Bowl, School Yard.
- Big White: 94 runs, no differences. Map rebuilt, on the preview.
- Banff Sunshine Village: official file only (128 runs; Lookout, Standish, Goat's Eye maps). A rebuild from fresh OpenStreetMap gave new connection problems (Lower Canyon, B-Line unreachable, Delirium Dive), so the live map was kept; the ratings apply at its next rebuild. One difference: Upper Canyon (resort blue, OSM green). Ecstasy has two parts on the map (black above, blue below); kept black, the harder.

Next, biggest first: Lake Louise (skimap area 22, 2025 front and back maps), Sun Peaks, Revelstoke, Fernie, Kicking Horse, Red Mountain, Panorama, Cypress, Grouse, then the rest of the Canadian list without `tools/official/<id>.json`.

Notes: read the map's own spelling before renaming (a reader turned "Boutry's Bowl" into "Bounty's"); remove stray held maps from `public/data` before `npm test` (a leftover les-portes-du-soleil made the route speed test fail).
