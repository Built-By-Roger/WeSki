# Obersaxen (obersaxen)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**208 runs (49 named, 91.5 km), 19 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: 8 joins made automatically (look at the longest ones on the map)  
  Piz Sezner-Vella bottom ski 50 m; None bottom ski 247 m; Wali - Miraniga (Waldweg) bottom ski 50 m; Wali - Miraniga (Waldweg) top ski 50 m; Piz Sezner - Vella top ski 50 m; Tegia Dado - Valata bottom ski 42 m; Plitschès - Cuolm Sura ski 46 m; Surcuolm - Valata ski 329 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1308492546, 512 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: dead end: 1, no rating: 2, run missing: 5, stub: 1
- info: the resort's outline relation/9050227 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [9.0962, 46.7063, 9.1733, 46.7642] to [9.0772, 46.6775, 9.2088, 46.7738]
- pass: reachable from the base: 209 of 209 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (obersaxen: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs obersaxen
