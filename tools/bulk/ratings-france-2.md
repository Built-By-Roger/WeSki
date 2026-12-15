# Ratings shard France-2 (2026-12-15)

Source: the resort's own piste bulletin from Lumiplan (`bulletinv3.lumiplan.pro/bulletin.php?station=<code>&lang=fr`),
which lists every piste with its colour (image type DOWNHILL_SKIING_GREEN/BLUE/RED/BLACK). The map's spelling was used
for each name (matching that ignores accents, case and "Le/La/Les"). A piste the list rates easier than every piece on
our map is left at the map's rating (`?` in the notes).

| Mountain | Source (station code) | Result |
| --- | --- | --- |
| galibier-thabor | galibier-thabor | rated, tests pass: 1 harder (Les Airelles); Primevère, Moraine read easier, kept; 10 unnamed pieces hidden |
| la-clusaz | la-clusaz + manigod | rated, tests pass: 2 harder (Eterlou, L'Aiguille); 5 unnamed pieces hidden |
| le-lioran | le-lioran | rated, tests pass: no change; Retour read easier, kept; 2 unnamed pieces hidden |
| puy-saint-vincent | puy-saint-vincent | rated, tests pass: no change; La Balme read easier, kept; 1 unnamed piece hidden |

Not yet pushed to live R2: the live upload of galibier-thabor was refused by the session's permission check, and the
controller then paused the shard. Push these four with `node tools/maps_r2.mjs push <id>` after re-applying
(`tools/bulk/apply_official.py`), since the local maps are not in git.

Held:
- la-poya-chamonix: our map's runs have no names, and the Chamonix bulletin lists only its lifts for La Poya.

Paused before review (bulletin codes found): sainte-foy-tarentaise, formigueres, queyras-haut-guil-abries (queyras,
sector Abriès), val-d-allos-le-seignus (seignus), abondance, le-sauze-1400-le-super-sauze-1700 (sauze),
les-angles-els-angles (les-angles), metabief-mont-d-or (metabief), valfrejus, montagnes-de-lans (lans-en-vercors),
le-grand-domaine (saint-francois-longchamp; Valmorel still to find), grandvalira.
