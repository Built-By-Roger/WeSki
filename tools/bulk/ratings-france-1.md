# Ratings France-1 and Americas-Oceania-1 (2026-12-15)

Method: winter map from skimap.org, one reader agent per few maps, `ratings_finish.py`, `apply_official.py`, tests.
Runs read easier than the map were left alone ("?"). Rebuilt maps are local only (not pushed to R2).

## Ready to upload (44, official json on this branch, tests pass)
France-1: espace-diamant le-grand-bornand la-bresse-hohneck le-collet-d-allevard bonneval-sur-arc (Lumiplan lists, earlier),
le-grand-massif serre-chevalier val-cenis montgenevre peyragudes isola-2000 les-orres font-romeu-pyrenees-2000-font-romeu
la-norma queyras-molines-saint-veran guzet-neige les-karellis pralognan-la-vanoise estacio-d-esqui-de-port-aine du-col-de-rousset
pelvoux-vallouise queyras-ceillac font-d-urle-chaud-clapier saint-leger-les-melezes queyras-arvieux mont-serein
la-bresse-lispach serre-eyraud le-granier.
Americas-Oceania-1: mount-buller whakapapa cerro-catedral nevis-range las-lenas cerro-bayo charlotte-pass tahoe-donner-downhill
estacion-esqui-antillanca fox-peak hilltop badger-pass los-puquios ausblick-hill echo-valley-washington.

Notes: in les-karellis, montgenevre, pralognan-la-vanoise and serre-chevalier the existence check hid unnamed pieces that cut
lift connections (tests failed); they were shown again by hand in the rebuilt resort.json (a rebuild would hide them again).
Montgenèvre: "99 bis bassa" and "99 tris" taken off the list (unreachable top, Italian side). Cerro Catedral, Las Leñas,
Cerro Bayo, Los Puquios: runs read easier than the stored rating were dropped from the list (kept at the map's rating).
Weak readings kept: Saint-Léger Montée du Libouze, Queyras-Ceillac Pré Girardin, Guzet shared lift-line runs.

## Runs made harder
le-grand-massif 9 (Chamois, Labérieu, Combe de Véret, Stade, Cascades), espace-diamant 4, queyras-molines 3, val-cenis 3 (Les Cupules),
montgenevre (Chauvet), les-orres (Perdrix), mont-serein 2 (La Loubatière, Vallon), pralognan 2 (Isertan, Bochor), les-karellis (Mottes),
du-col-de-rousset 2 (Econdus, Marcel Algoud), font-d-urle (Dolomie), serre-chevalier (Cibouit), mount-buller (St Christopher's),
whakapapa (Dreamer), tahoe-donner 2 (Vista, Donner Face), antillanca 2 (El Lobo, La Güiña), badger-pass (Beaver), fox-peak (Meadow),
hilltop (Caribou); catedral/las-lenas/cerro-bayo: kept entries are equal or harder than the map.

## Held
- les-deux-alpes, foret-blanche-vars-risoul: already done on claude/ratings-r2 (left to that branch).
- sierra nevada (estacion-de-esqui-y-montana-de-sierra-ne): maps are activity maps without difficulty colours.
- aramon-cerler: only a ski-touring map, no legend, part of the area.
- la-molina, pal-arinsal, lelex: map not built / not in R2.
- roc-d-enfer: Portes du Soleil map, runs unnamed; aussois: map is a hiking map; la-feclaz, gerardmer, reallon: nordic maps only.
- le-chazelet, l-audibergue, chaillol-chalhol, laye, les-entremonts: map shows lifts or lettered/numbered runs only (our runs unnamed).
- glencoe-mountain, mount-cheeseman, loup-loup-bowl: summer or bike maps; roundhill-field: slope-angle map; saint-bruno: numbered runs only.
- las-araucarias-formerly-llaima: 3 readings all easier than the map, unclear matches; portillo: no legend, uncertain colours.
- porcupine-mountains-winter-sports-comple, woodward, hyland-hills (nordic/summer map only), tiffindell, de-du-mont-bellevue (only 1980 maps), lecht-2090 (2015 KMZ only): no usable map found.
