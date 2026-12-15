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

## The held maps, followed up (2026-12-15, #485)

- **whistler-blackcomb**: the resort's 2026-27 map (skimap 49838, page 2) hatches the whole Whistler Bowl below Peak
  Lookout red and labels it "Closed for 2027"; OpenStreetMap marks the same runs "(CLOSED FOR 2027)". East Ridge, Sneaky
  Pete, The Coffin, Whistler Bowl Access and Whistler Bowl Shoulder are not named on the resort's map, so they stay hidden
  (now by hand in `hide`, not only by OpenStreetMap's access tag), with the private Kadenwood Gondola. Whistler Bowl and
  West Cirque, which the map names inside the closed area, are hidden for this season too, so directions never lead
  there; show them again from the 2027-28 map. Encore Ridge (newly confirmed) was not joined to any lift either: a walk
  from the top of the Symphony Express, the map's way into Flute Bowl, now joins it.
- **banff-sunshine-village**: a walk link from the top of the Great Divide (Lookout) chair to the top of Delirium Dive.
- **wolf-creek**: no better source. The resort's own site serves the same 2025-26 map as skimap 45863
  (`wolfcreekski.com/wp-content/uploads/2026/03/WolfCreekTrailMap_2026_small.pdf`), and the 2019 (21209) and 2023 (26969)
  maps draw the chutes the same way: names along Knife Ridge, in the Waterfall Area, Numbered Chutes and the like carry no
  symbol of their own, only the area's "EX" (extreme) mark. The grooming report (`wolfcreekski.com/grooming-report-2/`)
  rates only the groomed runs. Left without an official list. The way forward, if wanted, is the rule in
  `docs/TRAIL_RATINGS.md` ("Runs inside a named experts-only bowl or canyon with no symbol of their own take the area's
  rating"): give each chute its area's EX rating, which never makes a run easier.
