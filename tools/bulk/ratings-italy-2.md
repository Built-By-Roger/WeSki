# Ratings shard Italy-2 (from 2026-12-15)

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
