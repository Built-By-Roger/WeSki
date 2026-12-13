# Le Grand Massif (le-grand-massif)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**348 runs (136 named, 175.7 km), 69 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 3 shown runs rated by guess  
  (no name)
- **LOOK**: 2 runs climb more than 12 m  
  Sarbotte 15 m; Cascades 28 m
- info: 7 joins made automatically (look at the longest ones on the map)  
  Sarbotte bottom ski 41 m; Sarbotte top ski 41 m; None bottom ski 49 m; None bottom ski 41 m; None top walk 53 m; Labérieu bottom walk 244 m; None bottom ski 69 m
- info: 3 run pieces hidden (not on the resort's list and not a link)  
  Stade de pimprenelle (1223430141, 672 m): OpenStreetMap: private; (no name) (1353052960, 294 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1353052959, 93 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: lift missing: 1, no rating: 10, run climbs: 4, run missing: 4, stub: 8
- info: the resort's outline relation/5994258 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Balme, Cascades, Feulatiere, Fontaines, Magic carpet
- pass: reachable from the base: 351 of 351 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (le-grand-massif: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs le-grand-massif
