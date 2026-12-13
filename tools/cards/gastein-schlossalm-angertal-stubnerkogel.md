# Ski Gastein - Schlossalm/Angertal/Stubnerkogel (gastein-schlossalm-angertal-stubnerkogel)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**141 runs (37 named, 100.6 km), 27 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 140 of 142 run pieces  
  not reachable: ['unnamed#0', 'unnamed#1']
- info: 2 joins made automatically (look at the longest ones on the map)  
  None top ski 70 m; Buchebenabfahrt walk 12 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1108980384, 156 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: overlap: 1, run climbs: 1, steep green: 1, stub: 5
- info: the resort's outline relation/14367673 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [13.0411, 47.1025, 13.1359, 47.1705] to [13.0331, 47.0979, 13.1792, 47.1786]
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs gastein-schlossalm-angertal-stubnerkogel
