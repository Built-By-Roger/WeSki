# Charmey (charmey)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**7 runs (0 named, 11.5 km), 4 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (522861231, 968 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: run climbs: 1
- info: the resort's outline relation/9363438 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [7.165, 46.6159, 7.2238, 46.6419] to [7.1584, 46.6106, 7.2343, 46.6467]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 8 of 8 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (charmey: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs charmey
