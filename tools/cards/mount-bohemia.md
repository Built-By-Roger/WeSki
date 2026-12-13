# Mount Bohemia (mount-bohemia)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS MI_FEMA_2019_C19 (gaps filled from 10 m national elevation model (1/3 arc-second)).

**148 runs (127 named, 39.0 km), 2 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  Shooting Star 15 m
- info: 13 joins made automatically (look at the longest ones on the map)  
  Asteroid bottom ski 86 m; Mordor bottom ski 95 m; Gollum bottom ski 93 m; Tiny Bear bottom ski 54 m; Meteor bottom walk 96 m; Wandering Grizzly ski 165 m; Hungry Vulture ski 61 m; Lonesome Wolf ski 59 m; Howling Coyote ski 39 m; Asteroid ski 105 m; White Dwarf ski 86 m; Gollum ski 102 m; Mordor ski 96 m
- info: 3 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1450796261, 327 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (564158173, 286 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1305152621, 142 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: flat black: 4, run climbs: 2, run uphill: 1
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 151 of 151 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs mount-bohemia
