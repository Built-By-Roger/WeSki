# Ratings shard Italy-2 (from 2026-12-15)

**Live check, 2026-12-19.** 14 of 51 maps in Italy-2 have a published ratings source matching the
resort file in `tools/official`. The other 37 remain unchecked. Earlier upload notes below are historical.

Instructions: `tools/bulk/ratings-shards.md` ("Instructions for every shard"). Issue #499. Colour scheme throughout
(blue, red, black; ski routes as routes). "Ready" means the rated map passed the tests; the upload to R2 (`maps_r2.mjs push`) was refused by the session's
permission check, so the ready maps are pushed together once the owner allows it.
Runs read easier than the map are kept at the map's rating and put under `confirm` (they are on the resort's list;
without it they turned faded and left out of directions, which cut Kronplatz's Ried base off).

| Mountain | Source | Result |
| --- | --- | --- |
| la-thuile | resort piste report, lathuile.it `/get-impianti?sector=<n>` (Facile blue, Media red, Difficile black) | 2 harder (Leyse, Nouva: blue to red); Maison Blanche, Fourclaz, San Bernardo, Canalino, Argillien read easier, kept; 1 unnamed piece hidden; ready |
| kronplatz-plan-de-corones-kronplatz-plan | Intermaps data behind kronplatz.com's map (`winter.intermaps.com/kronplatz/data`) | 1 harder (Arndt); Ried, Pre da Peres 32 read easier, kept; Sonne and Rara (two pistes each under one name) left alone; 1 unnamed piece hidden; ready |
| latemar-dolomites | latemar.it/impianti-e-piste (colour class per piste) | 1 harder (Naturale Allenamento: red to black); Variante Bosco read easier, kept; 11 unnamed pieces hidden; ready |
| carezza | skimap 47443 (map prints run numbers; matched by number) | 8 harder; 5 multi-colour runs kept at the harder colour, easier reads kept; ready |
| brixen-plose-plose-di-bressanone-brixen | skimap 47296 | Rossalm harder (3 pieces); Plose 2, Trainingspiste - CAI read easier, kept; ready |
| spiazzi-di-gromo | skimap 47527 | no change (6 reads easier or unclear, kept); ready |
| schwemmalm | skimap 49887 | no change; ready |
| folgaria-sciistica-folgaria, center-lavarone | skimap 49857 (legend lists every run with a colour) | 1 harder (Folgaria); Collegamento Mora-Ortesino read easier, kept; ready |
| kayseri-erciyes | skimap 47738 (no legend; colour from the number discs) | 2 harder; run 3 read easier, kept; ready |
| kaunertaler-gletscher | skimap 45972 | 1 harder; Nörder Ost/West read easier, kept; bare 3 and 7 left unrated (clash with Fendels); ready |
| alpe-lusia | skimap 47428 | no change; Aquile Funslope (fun slope colour) left unrated; 4 unnamed pieces hidden; ready |
| skiarea-san-domenico | skimap 49659 | 8 runs rated, no change (Bondolero 2 (muro): OpenStreetMap's "extreme" now black, the map's top level); ready |
| tarvisio-tarvis | skimap 30605 | 5 harder; Skiweg "B" read easier, kept; carpet lift Evoland hidden (OpenStreetMap: private); 9 unnamed pieces hidden; ready |

Held (not applied):
- folgarida-marilleva (valley overview map, no run names), arabba (summer bike map), san-martino-di-castrozza-passo-rolle (summer walking map), rittner-horn-corno-del-renon and rosskopf (summer hiking maps), forni-di-sopra (map of Sauris), vigo-di-fassa-ciampedie (overview, no names), center-kopaonik (summer bike map).
- macugnaga-moro (letters only, no legend), center-stara-planina (names are lift or place names), muntele-mic (every run drawn red, not a difficulty), val-d-aveto (tiny map, lettered runs), platak (no legend, colours by convention only), ratschings-jaufen (numbers only, 4 of 20 matched).
- Runs all unnamed on our map: pontechianale, rhemes-notre-dame, center-brezovica, sciistica-ventasso-laghi; earlier held: artesina, ponte-di-legno-passo-tonale, piani-di-bobbio-valtorta-skiarea, krvavec, macugnaga-belvedere, alpe-devero, antagnod.
- No usable resort map found on skimap.org (no source from the resort's own site reachable): schnalstal, kolasin-1600, oc-bjelasnica-zoi-84, sureanu, scopello-alpe-di-mera, lagorai, arena-platos, chamois, harghita, kaimaktsalan, elatohori, tottis-vigla.
