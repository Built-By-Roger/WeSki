# Ratings shard France-2 (2026-12-15)

**Live check, 2026-12-19.** 22 of 46 maps in France-2 have a published ratings source matching the
resort file in `tools/official`. The other 24 remain unchecked. Earlier upload notes below are historical.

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

## Finishing pass (2026-12-17, branch claude/ratings-france-finish)

galibier-thabor, la-clusaz, le-lioran and puy-saint-vincent are on main. The rest below were done with
`tools/bulk/lumiplan_notes.py <id> <station> [--sector ...] [--alias ...]` (Lumiplan bulletin) or
`--from <file>` (a typed list taken from the resort's own piste status page), then `ratings_finish.py --colour` and
`apply_official.py`. A run listed easier than our map stays at the map's rating; where one map name covers an upper and
a lower part of different colours the harder one counts. Tests (resorts, connections, cards) pass for all.

| Mountain | Source | Result |
| --- | --- | --- |
| grandvalira | Lumiplan `grandvalira` | 12 harder (Tamarro (El Tarter), Oreneta, Teixo, Isard, Obagot I and II, Corb, Pardal, Cami de Pessons, Pista Port, Pala Nova, Fis); Serra de les Solanelles, Serrat de la Posa listed easier, kept; 5 unnamed pieces hidden |
| valberg | Lumiplan `valberg` | 1 harder (Géants: listed as a black and a red, both pieces black); Alouettes listed easier, kept |
| praz-de-lys-sommand | Lumiplan `praz-lys-sommand` | no change; Brésy, Les Chamois, Les Mottes, Planey, Buchilles 2, Farquet 2, Le Haut Fleury listed easier, kept |
| la-rosiere | larosiere.ski/fr/ouvertures (French side) | 3 harder (Ecudets black, Fontaine Froide, Bouquetin); 4 unnamed pieces hidden |
| le-sauze-1400-le-super-sauze-1700 | Lumiplan `sauze` | 2 harder (La Ticky, Liaison La Rente); 10 unnamed pieces hidden |
| les-7-laux | infomontagne.les7laux.com/infos-pistes.php | 4 harder (Chanterelle, Girolle, Pouta, Plan du Pra: upper and lower parts, harder taken); Oursière, Souchette listed easier, kept; 1 unnamed piece hidden |
| les-angles-els-angles | Lumiplan `les-angles` | 1 harder (Esquirol); 2 unnamed pieces hidden |
| metabief-mont-d-or | Lumiplan `metabief` | no change; 1 unnamed piece hidden |
| valfrejus | Lumiplan `valfrejus` | no change; Crête listed easier, kept |
| montagnes-de-lans | Lumiplan `lans-en-vercors` | 1 harder (Gentianes); 2 unnamed pieces hidden |
| estacio-d-esqui-port-del-comte | portdelcomte.net/pistes | 1 harder (la Querol); 2 unnamed pieces hidden |
| ordino-arcalis | ordinoarcalis.com/es/estacion/estado-pistas | no change; la Font, la Portella d'Arcalis listed easier, kept |
| sainte-foy-tarentaise | Lumiplan `sainte-foy-tarentaise` | no change; 1 unnamed piece hidden |
| formigueres | Lumiplan `formigueres` | no change; La Panoramique listed easier, kept; 1 unnamed piece hidden |
| queyras-haut-guil-abries | Lumiplan `queyras`, sector Abriès | no change; Ponsole listed easier, kept |
| val-d-allos-le-seignus | Lumiplan `seignus` | no change |
| mijoux-la-faucille | Lumiplan `monts-jura`, sectors La Faucille and Mijoux | no change; Les Egravines listed easier, kept |
| abondance | Lumiplan `abondance` | no change; 1 unnamed piece hidden |

### Waiting for the owner's approval to go live
On the preview (`node tools/preview/maps.mjs`), not pushed to live R2: grandvalira valberg praz-de-lys-sommand
la-rosiere le-sauze-1400-le-super-sauze-1700 les-7-laux les-angles-els-angles metabief-mont-d-or valfrejus
montagnes-de-lans estacio-d-esqui-port-del-comte ordino-arcalis sainte-foy-tarentaise formigueres
queyras-haut-guil-abries val-d-allos-le-seignus mijoux-la-faucille abondance.
After approval: `node tools/preview/maps.mjs fetch <ids>` then `node tools/maps_r2.mjs push <ids>`. Push them before the
next release, because `public/data/index.json` already marks them as checked.
The four on main from the first pass (galibier-thabor, la-clusaz, le-lioran, puy-saint-vincent) were not touched here;
whether their maps are live was not checked.

### Held
- le-grand-domaine: the Lumiplan bulletin `saint-francois-longchamp` covers only that third of the map (30 of 108 named runs); Valmorel's list is a Skiplan module that refuses us. Not marked as checked on a third.
- lus-la-jarjatte, la-poya-chamonix: our map's runs have no names.

### Not done (no typed list reached; each needs a trail-map read)
- estacio-d-esqui-baqueira-beret: baqueira.es refuses automated clients.
- pra-loup-1600, super-besse, thollon-les-memises: a Lumiplan bulletin exists (`praloup`, `super-besse`, `thollon`) but lists no pistes now; try again in season.
- estacio-d-esqui-i-muntanya-vallter-2000, estacio-de-muntanya-vall-de-nuria: pirineu365.cat loads the list by script.
- chamrousse-isere-13e89a, l-alpe-du-grand-serre, hirmentaz-les-haberes, espace-cambre-d-aze, aillon-margeriaz, le-semnoz, mijanes-donezan, ascou, sainte-anne-la-condamine, le-revard, saint-hilaire-du-touvet, goulier-neige, mont-saxonnex, la-quillane, col-de-marcieu: no typed list found on the resort's site.
