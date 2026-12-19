# Ски центар Копаоник, Ski Center Kopaonik (center-kopaonik)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**141 runs (45 named, 63.4 km), 27 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 6 shown runs rated by guess  
  (no name), Везна стаза Бела река - Кнежевске баре
- info: audit: flat black: 1, no rating: 8, run missing: 1, stub: 4
- info: the resort's outline relation/10372357 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [20.7928, 43.2669, 20.8444, 43.3239] to [20.7861, 43.2622, 20.8862, 43.3309]
- pass: reachable from the base: 141 of 141 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs center-kopaonik
