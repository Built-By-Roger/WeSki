# Mount Bohemia (mount-bohemia)

Built 2026-12-14 by tools/pipeline.py. Terrain: reused from the work folder.

**147 runs (127 named, 38.9 km), 2 lifts. 3 things to look at.**

- **LOOK**: 24 runs on the resort's list are not on the map  
  Big Dipper, Bony Skeleton, Cobweb, Crypt, Dundee, Fireball, Ghoul, Gobi Bear, Goblin, Grim Reaper, Gummy Bear, Hades, Kangaroo, Macaw, Martian, Orion, Phantom, Spaceman, Three Little Bears, Tombstone, Toucan, Vega, Widow Maker, Witch's Brew (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 1 runs climb more than 12 m  
  Shooting Star 15 m
- info: 13 joins made automatically (look at the longest ones on the map)  
  Asteroid bottom ski 86 m; Mordor bottom ski 95 m; Gollum bottom ski 93 m; Tiny Bear bottom ski 54 m; Meteor bottom walk 96 m; Wandering Grizzly ski 165 m; Hungry Vulture ski 61 m; Lonesome Wolf ski 59 m; Howling Coyote ski 39 m; Asteroid ski 105 m; White Dwarf ski 86 m; Gollum ski 102 m; Mordor ski 96 m
- info: 3 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1450796261, 327 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (564158173, 216 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1305152621, 142 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: flat black: 3, run climbs: 2, run uphill: 1
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  139 on the list, 199 matched, 0 corrected from OpenStreetMap
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 150 of 150 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
