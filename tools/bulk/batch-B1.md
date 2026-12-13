| Resort | Region | Time (s) | Lifts (ours / OpenSkiMap) | Runs shown / named (OpenSkiMap runs) | Run pieces reachable | Ratings | Terrain | Gate | Why held / notes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Mt. Baldy (`mt-baldy`) | California, USA | 82 | 4 / 4 | 33 / 27 (29) | 33 / 33 | OpenStreetMap, not checked | 1 m | publish | ratings not checked against the resort |
| The Mountain Top at Grand Geneva Resort & Spa (`the-mountain-top-at-grand-geneva-spa`) | Wisconsin, USA | 49 | 6 / 6 | 19 / 19 (18) | 19 / 19 | OpenStreetMap, not checked | 1 m | publish | ratings not checked against the resort |
| Ski Cooper (`cooper`) | Colorado, USA | 55 | 5 / 5 | 63 / 62 (63) | 63 / 63 | OpenStreetMap, not checked | 1 m | publish | ratings not checked against the resort |
| Alpine Valley (`alpine-valley-wisconsin`) | Wisconsin, USA | 71 | 15 / 15 | 21 / 21 (23) | 22 / 22 | OpenStreetMap, not checked | 1 m | publish | ratings not checked against the resort |
| White Pass (`white-pass`) | Washington, USA | 57 | 8 / 8 | 72 / 68 (64) | 72 / 72 | OpenStreetMap, not checked | 1 m | publish | ratings not checked against the resort |
| Diamond Peak (`diamond-peak`) | Nevada, USA | 68 | 6 / 6 | 29 / 29 (31) | 29 / 29 | OpenStreetMap, not checked | 1 m | publish | ratings not checked against the resort |
| Nordic Valley (Wolf Mountain) (`nordic-valley-wolf-mountain`) | Utah, USA | 45 | 6 / 6 | 42 / 39 (41) | 42 / 42 | OpenStreetMap, not checked | 1 m | publish | ratings not checked against the resort; 1 runs raised by the steepness check |
| Soda Springs (`soda-springs`) | California, USA | 38 | 6 / 6 | 18 / 18 (18) | 18 / 18 | OpenStreetMap, not checked | 1 m | publish | isolated by rule: Surface lift; ratings not checked against the resort |
| Devil's Head (`devil-s-head`) | Wisconsin, USA | 36 | 8 / 8 | 25 / 19 (28) | 26 / 28 | OpenStreetMap, not checked | 1 m | publish | ratings not checked against the resort |
| Sky Tavern (`sky-tavern`) | Nevada, USA | 40 | 4 / 4 | 22 / 22 (22) | 22 / 22 | OpenStreetMap, not checked | 1 m | publish | ratings not checked against the resort |

## Notes (lane B, batch 1)

- Built, gated and tested: 10 of 10 publish, none held. Ratings come from OpenStreetMap ("not yet checked").
- `tools/build_forecast_catalog.py` was rerun (OpenSkiMap data of 2026-12-12, `--no-dem`) because
  `tests/forecast-catalog.test.js` needs every built id in the catalog. 130 renumbered catalog ids got an
  `id_aliases` entry (a new row within 3 km); 17 old ids with no match were dropped (`--allow-id-loss`).
  Other lanes will touch the same files: take main's catalog, then rerun the builder.

## Questions for the owner

None.
