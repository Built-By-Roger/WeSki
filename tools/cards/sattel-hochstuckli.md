# Sattel-Hochstuckli (sattel-hochstuckli)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**17 runs (6 named, 9.2 km), 6 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 15 of 21 run pieces  
  not reachable: ['Bärenfang', 'Hochstuckli', 'unnamed#18', 'unnamed#19', 'unnamed#2']
- info: 5 joins made automatically (look at the longest ones on the map)  
  None top walk 236 m; Verbindungspiste Engelstock-Herrenboden top ski 74 m; Verbindungspiste Engelstock-Herrenboden bottom ski 74 m; Bärenfang top ski 126 m; unnamed#3 walk 85 m
- info: 4 run pieces hidden (not on the resort's list and not a link)  
  (no name) (100494951, 1437 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (100494942, 222 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (100494935, 120 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (100494955, 86 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: lift missing: 3
- info: the resort's outline relation/9080780 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [8.6305, 47.0616, 8.6599, 47.0812] to [8.6239, 47.051, 8.6793, 47.0863]
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (sattel-hochstuckli: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs sattel-hochstuckli
