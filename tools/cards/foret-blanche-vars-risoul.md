# Forêt Blanche : Vars/Risoul (foret-blanche-vars-risoul)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**210 runs (102 named, 130.8 km), 38 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: 5 joins made automatically (look at the longest ones on the map)  
  None top ski 69 m; None top walk 170 m; Pelinche top ski 41 m; Caribou bottom walk 164 m; Les Plans top ski 41 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1529353891, 32 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: no rating: 4, stub: 4
- info: the resort's outline relation/17247901 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: reachable from the base: 211 of 211 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs foret-blanche-vars-risoul
