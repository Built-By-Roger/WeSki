# Tetnuldi, Тетнулди (tetnuldi)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**16 runs (5 named, 14.6 km), 5 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 3 shown runs rated by guess  
  (no name)
- info: 3 run pieces hidden (not on the resort's list and not a link)  
  (no name) (395765921, 2108 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (395765936, 497 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (878781524, 345 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: no rating: 3
- info: the resort's outline relation/6940661 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: reachable from the base: 19 of 19 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs tetnuldi
