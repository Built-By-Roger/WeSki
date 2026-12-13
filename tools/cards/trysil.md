# Trysil (trysil)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**188 runs (80 named, 97.8 km), 39 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 shown runs rated by guess  
  (no name), Transport
- **LOOK**: reachable from the base: 191 of 193 run pieces  
  not reachable: ['67', 'unnamed#162']
- info: 7 joins made automatically (look at the longest ones on the map)  
  None bottom ski 58 m; None top ski 39 m; 53 ski 6 m; 50 ski 77 m; 80 ski 71 m; unnamed#166 ski 390 m; L2 ski 261 m
- info: 5 run pieces hidden (not on the resort's list and not a link)  
  (no name) (775786766, 545 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (31185272, 384 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (775786765, 257 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1482947458, 77 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1555042752, 66 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: no rating: 3, stub: 2
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [12.1417, 61.2877, 12.2552, 61.3366] to [12.1263, 61.2839, 12.2627, 61.341]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Håvi 2, Rullebånd
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (trysil: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs trysil
