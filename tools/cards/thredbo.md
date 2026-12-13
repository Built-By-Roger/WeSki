# Thredbo (thredbo)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**104 runs (75 named, 58.0 km), 15 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: 4 joins made automatically (look at the longest ones on the map)  
  Golf Course Exit Run top ski 214 m; Golf Course Bowl Entry (Upper) bottom ski 186 m; Golf Course Bowl Entry (Lower) bottom walk 101 m; Golf Course Bowl ski 279 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (822605030, 250 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: flat black: 1, lift missing: 1, no rating: 1, run missing: 10
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [148.2743, -36.5083, 148.316, -36.4784] to [148.264, -36.5123, 148.3216, -36.4727]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Easy Rider T-Bar
- pass: reachable from the base: 105 of 105 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (thredbo: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs thredbo
