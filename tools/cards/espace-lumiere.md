# Espace Lumière (espace-lumiere)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**441 runs (218 named, 193.6 km), 39 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 shown runs rated by guess  
  (no name)
- **LOOK**: 4 runs climb more than 12 m  
  3 Évêchés - Passage supérieur 17 m; Pouret Hors Piste 18 m; Grande Rouge Hors Piste 17 m; Roller Coaster 18 m
- info: 8 joins made automatically (look at the longest ones on the map)  
  Pouret Hors Piste bottom ski 41 m; TSD6 Bergeries Hors Piste top ski 54 m; Bois Hors Piste bottom ski 72 m; None top ski 53 m; Retour Clos Sorel Hors Piste bottom ski 188 m; Vallon du Pouret - Secteur Freeride walk 57 m; Grande Rouge - Freeride walk 117 m; Lac Hors Piste ski 92 m
- info: 9 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1424223409, 340 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1418316117, 329 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1417939782, 127 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1422921169, 86 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1422921168, 80 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1417613060, 76 m): OpenStreetMap: backcountry, no name (
- info: audit: flat black: 4, no rating: 3, run climbs: 5, run missing: 1, steep green: 1, stub: 1
- info: the resort's outline relation/19325191 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: reachable from the base: 450 of 450 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs espace-lumiere
