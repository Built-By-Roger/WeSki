# See (see)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**88 runs (34 named, 38.5 km), 10 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  None top ski 73 m
- info: 5 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1243563688, 1357 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (362845551, 470 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (994918452, 406 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1243563689, 15 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (977858457, 9 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: stub: 2
- info: the resort's outline relation/4017822 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [10.4599, 47.0542, 10.5235, 47.0851] to [10.4381, 47.0496, 10.5306, 47.0896]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 93 of 93 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (see: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs see
