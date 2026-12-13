# Axamer Lizum - Muttereralm (axamer-lizum-muttereralm)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**58 runs (37 named, 35.8 km), 15 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  Golden Roof Funpark
- **LOOK**: 1 runs climb more than 12 m  
  Karleitenabfahrt 12 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (93697089, 162 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: dead end: 1, no rating: 1, run climbs: 2, steep green: 1, stub: 4
- info: the resort's outline relation/6151487 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [11.276, 47.1805, 11.3702, 47.2346] to [11.265, 47.1717, 11.3772, 47.2391]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Almbodenlift, Magic carpet, Muttereralmbahn, Nockspitzbahn, Pfriemesköpfl
- pass: reachable from the base: 59 of 59 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs axamer-lizum-muttereralm
