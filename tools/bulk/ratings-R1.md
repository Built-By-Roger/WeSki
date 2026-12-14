# Ratings batch R1: unchecked North American mountains, biggest first (from 2026-12-14)

Method: `tools/skimap.py maps/get` -> `map_read.py tiles` + `sheet` -> one reader per map (smaller model) -> notes ->
every run read EASIER than the current map is turned into `?` (kept at the map's rating) -> `map_read.py notes` ->
`official_ratings.py check` -> `tools/bulk/apply_official.py` (build_zones + verify_exists, before/after summary) ->
tests/resorts, connections, cards -> live R2 push (owner's standing approval, 2026-12-14) -> index.

| Mountain | skimap map | Result |
| --- | --- | --- |
| lookout-pass | 37853 | live: 3 harder; Buffalo Gulch kept double (low-res map) |
| hoodoo | 32787 | live: 3 harder; Blue Valley, Chuck's Backside read easier, kept |
| bluewood | 40831 | live: no change in ratings, 2 unnamed spurs hidden |
| antelope-butte | 45575 | live: 3 harder; Boomerang, Wild Bill read easier, kept |
| beaver-mountain | 32608 | live: 2 harder (colour-only map); Canyon View, Sour Grapes kept |
| buttermilk | 49177 | live: 3 harder (label-colour map); Teaser kept |
| apache | 30554 | live: 1 harder (low-res map) |
| sipapu-and-summer | 49284 | live: 12 harder; Wormwood kept |
| powderhorn | 27918 | live: no change |
| nordic-valley-wolf-mountain | 44193 | live: 2 harder |
| cherry-peak | 47640 | live: no change; Chimney left unrated (reader unsure, would have eased Upper Chimney); Upper Chimney, Yard Sale kept |
| kelly-canyon | 39235 | live: no change; Stoney Mountain Ridge read easier, kept |

Held:
- wolf-creek (45863): painted map, 55 of ~185 names without a readable symbol.
- whitecap-mountain (23071): reader used the overview only; read the tiles again.
- No winter map on skimap for the last two years: snowbasin, mont-sainte-anne (resort PDFs: North side over 10 MB),
  deer-mountain-village, eaglecrest; teton-pass only 2010. Try the resort's own site.
- whistler-blackcomb, banff-sunshine-village: see ratings-apply-2026-12-14.md.

Next in R1: mont-blanc (skimap area 98), then the 20-40 run list in ratings order (teton-pass .. down).
