# Canada ratings (lane B): where it stands

Branch `claude/ratings-ca-1`. Ratings read from each resort's own trail map (method: `docs/ADDING_MOUNTAINS.md`).

Done:
- Whistler Blackcomb: official file only (205 runs). Map not rebuilt here: lane C rebuilds it on `claude/glade-duplicates`. Differences from OpenStreetMap: Surprise (resort black, OSM double), Big Easy (resort blue, OSM green). Not readable, keep OSM: Flute Bowl, North Flute Bowl, Showcase Bowl, School Yard.
- Big White: 94 runs, no differences. Map rebuilt, on the preview.
- Banff Sunshine Village: official file only (128 runs; Lookout, Standish, Goat's Eye maps). A rebuild from fresh OpenStreetMap gave new connection problems (Lower Canyon, B-Line unreachable, Delirium Dive), so the live map was kept; the ratings apply at its next rebuild. One difference: Upper Canyon (resort blue, OSM green). Ecstasy has two parts on the map (black above, blue below); kept black, the harder.
- Lake Louise: official file only (166 runs; 2025 Front Side and Backside maps, low resolution, read at 3x). No rebuild. Differences: Couloir (resort double, OSM black), Saddleback Bowl (resort blue; the map has green, and the resort's green "Saddleback" is the easy way down, so check the name match at the next rebuild). North Cornice read double (agrees with OSM). Spellings for the next rebuild (`map_read.py names lake-louise --write`): Eagles Flight, Lookout, Lower Meadowlark, Maitenance Gully.
- Sun Peaks: official file only (126 runs, 11 connector/ski-out lines put under not_runs; 2026-27 map). No rebuild. Differences: Main Face (resort single black, looked at closely; map and OSM have double), The Spine (resort blue, map black; check at the next rebuild). Printed spellings differ from the map for Chikamichi/Chicamichi, Freddy's/Freddy's Nightmare, Skunk/Skunk Glades, Chute Upper/Lower/Chute (`map_read.py names sun-peaks --write` on rebuild).
- Mount Washington Alpine: official file only (72 runs; skimap's newest map is 2024-25). No rebuild. Differences: Riptide (resort black, looked at closely; OSM and map blue), Access Trail (resort blue; map green; not checked closely). Left out: West Bull (printed blue; the map has Upper/Lower West Bull, not told apart), Wedel's Way and Lower Retirement (no symbol), Terrain Park. Sheet names not printed on the map: Upper/Lower Exhibition, Tyee, Rick's Ride, Schum's Delight, Easy Acres, Sun Road.

Next, biggest first (Canadian mountains still without official files, by run count): Marmot Basin, Mont-Sainte-Anne, Kimberley, Le Massif, Mont Blanc (QC), Marble Mountain, Mt Baldy Family, Hudson Bay Mountain, Powder King, then the rest. List: Canadian entries of `public/data/index.json` without `tools/official/<id>.json`, sorted by `trails`.

Notes: read the map's own spelling before renaming (a reader turned "Boutry's Bowl" into "Bounty's"); remove stray held maps from `public/data` before `npm test` (a leftover les-portes-du-soleil made the route speed test fail).
