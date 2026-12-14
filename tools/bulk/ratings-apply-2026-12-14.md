# Resort rating lists applied to 166 maps (2026-12-14, #483)

#465 brought the resort's own rating lists for 168 North American mountains to main, but their maps still showed
OpenStreetMap's ratings. `tools/bulk/apply_official.py` re-ran only `build_zones.py` and `verify_exists.py` on each built
map with a fresh OpenStreetMap extract (no terrain rebuild) and recorded every change.

Result over the 168: 114 runs made harder, 35 made easier, 63 run pieces hidden (all unnamed connector pieces except at
Whistler), 1 lift hidden (Whistler's private Kadenwood Gondola), no failures. The easier ones were looked at in the
lists' own review (#465: runs read easier than OpenStreetMap were left unrated where in doubt).

166 maps passed `tests/resorts.test.js`, `tests/connections.test.js` and `tests/cards.test.js` and were pushed to live R2
with the owner's approval. Run and lift counts did not change, so the mountain cards were not remade.

Held, live map unchanged:
- **whistler-blackcomb**: the existence check would hide named expert lines (East Ridge, Sneaky Pete, The Coffin,
  Whistler Bowl Access and Shoulder). Check them against Whistler's trail map, add the real ones under `confirm` in
  `tools/official/whistler-blackcomb.json`, then apply again.
- **banff-sunshine-village**: Delirium Dive becomes a confirmed run but its top (a hike-up gate) is not joined to the
  lifts, so `tests/resorts.test.js` fails. Needs a `links` entry (walk from the Lookout chair) and a rebuild.
