# Ratings shard Nordic-1 (from 2026-12-15)

Instructions: "Instructions for every shard" in `tools/bulk/ratings-shards.md`. Issue #498.
Colour scheme everywhere (green, blue, red, black, ski route). Sources: the resort's own piste list first.

| Mountain | Source | Result |
| --- | --- | --- |
| klappen | klappen.se piste status list (number, name, colour) and the piste map PDF's printed list (ski routes SR1, SR2) | 5 harder: Älgstråket and Familjebacken pieces (green to red), Lostupet piece (green to black), Vargtjutet and Varglyan (black to ski route, "off pist" on the map). Grävlingsgrytet read green, map has a blue piece: kept. OSM spelling Ålgstråket renamed. Parks and Trollslope left unrated |
| idre-himmelfjall | idrehimmelfjall.se piste status list (number, name, colour) | Torsfallet piece harder (green to red: listed red and green, harder taken), Långstigen blue (listed green and blue). Vajbranten, Baldersbacken, Skogsstråket read easier, kept. 3 OSM spellings renamed |

Map pushes: the live push (`node tools/maps_r2.mjs push`) was refused by the session's permission check on 2026-12-15;
the maps above are checked and tested but not yet live (see the end of this file).
