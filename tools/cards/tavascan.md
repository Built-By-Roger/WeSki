# Tavascan (tavascan)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**6 runs (5 named, 2.4 km), 3 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Tubo Negre bottom walk 168 m; Telesquí walk 114 m
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  (no name) (375788949, 270 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (189323022, 232 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: the resort's outline relation/5596421 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Telecadira La Pleta del Prat, Telesquí Mascarida
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 8 of 8 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (tavascan: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs tavascan
