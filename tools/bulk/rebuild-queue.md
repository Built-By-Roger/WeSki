# What waits for a rebuild from OpenStreetMap

Collected 2026-12-23 from the four hand-check branches and the older notes on `main`. **None of these maps is rebuilt.** Rebuilds wait
until the owner has decided on a permitted OpenStreetMap source. Until then the live maps show the harder sign wherever
something is unclear, so the errors in the first two parts are on the safe side.

## How to use it

- **Every row marked "ready"** has its entries written (78 mountains; the first forty are named so):
  cuts (`split_ways`) and names (`way_names`) in `tools/resorts/<id>.json`, ratings and permission to become easier (`way_ratings`, `changes`) in `tools/official/<id>.json`.
  `tools/bulk/rebuild-queue.json` holds the same plan for the checker.
- Before a rebuild: `python3 tools/bulk/check_queue.py <id>`. After it: `python3 tools/bulk/check_queue.py --built <id>`.
  The second is not optional for a cut run: a way that OpenStreetMap draws uphill would get its two ratings the wrong way
  round, and only the rebuilt map shows that.
- Then `check_easier.py push <id>`, the tests and the preview, as always.
- Row 25 (Hakuba Happo One) was taken out on 2026-12-23: its four runs keep the harder sign.
- "after the merge (ne2)" and the like: another branch has changed that mountain's files, so its entries are written once
  the branches are merged. "ready already" needs nothing more than the rebuild.
- **Extract:** every mountain needs only its own small extract, for the box in its config (`osm_bbox`), about a minute each.
  The region is given to group the downloads if a source serves whole regions.
- Order: runs shown harder than most of the run is, busiest mountain first (runs + 3 x lifts); then wrong names; then the rest.

## Watch at the rebuild: runs that are right today and would become too easy (already pinned)

| No. | Mountain | What the skier sees today | What changes | Source | Region of the extract | Still needed | State |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Les Deux Alpes (`les-deux-alpes`) | Chalmette (30483356): right today, but a rebuild would make it easier | stays black: the middle piece of a black off-piste line, 114 m of drop in 236 m; a rebuild once made it blue because it shares its name tag with the blue Accès Thuit-Crêtes | ratings file | Hautes-Alpes, France | the extract | **ready** (one of the forty) |
| 2 | La Thuile ski (`la-thuile`) | Fourclaz (47796078): right today, but a rebuild could make it easier by its number, if OpenStreetMap now has it blue | stays red: it carries number 19 (blue) in OpenStreetMap but may be 19a Fourclaz Bassa, red on the list | ratings file | Valle D'Aosta, Italy | the extract | **ready** (one of the forty) |
| 3 | La Thuile ski (`la-thuile`) | Raccordo Ponteilles (242846674): right today, but a rebuild could make it easier by its number, if OpenStreetMap now has it blue | stays red: not on the list under this name; only its OpenStreetMap number 20 would make it blue | ratings file | Valle D'Aosta, Italy | the extract | **ready** (one of the forty) |

## 1. Runs shown harder than they are

| No. | Mountain | What the skier sees today | What changes | Source | Region of the extract | Still needed | State |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 4 | Arosa Lenzerheide (`arosa-lenzerheide`) | Crapera (30421076, 3278 m) shows red all the way | cut 350 m from the top: red above, blue below. Red 21b from the top to the Scharmoin station, blue 21c below it | ratings file | Graubunden, Switzerland | the extract | **ready** (one of the forty) |
| 5 | Mammoth Mountain (`mammoth`) | Back For More, Downhill, Roller Coaster and Solitude show the sign of their upper part all the way | blue-black above, blue below (Back For More green) | resort's run list | California, USA | the places | needs the place |
| 6 | Ischgl – Samnaun (Silvretta Arena) (`silvretta-arena-ischgl-samnaun`) | 6 runs, 1a, 13, 13, 14, 14, 66: shows black | red | ratings file | Tyrol, Austria | a "changes" entry each; 64 (two levels) needs a second resort source | after the merge (ne2) |
| 7 | Ischgl – Samnaun (Silvretta Arena) (`silvretta-arena-ischgl-samnaun`) | 7a (142608374, 942 m): shows ski route | black | ratings file | Tyrol, Austria | a "changes" entry each; 64 (two levels) needs a second resort source | after the merge (ne2) |
| 8 | Ischgl – Samnaun (Silvretta Arena) (`silvretta-arena-ischgl-samnaun`) | unnamed (32320169, 513 m): shows red | blue | ratings file | Tyrol, Austria | a "changes" entry each; 64 (two levels) needs a second resort source | after the merge (ne2) |
| 9 | Ischgl – Samnaun (Silvretta Arena) (`silvretta-arena-ischgl-samnaun`) | 64 (1385893592, 176 m): shows black | blue | ratings file | Tyrol, Austria | a "changes" entry each; 64 (two levels) needs a second resort source | after the merge (ne2) |
| 10 | Wolf Creek (`wolf-creek`) | Feather Duster (1252155667, 1456 m) shows black all the way | black above, blue Lower Feather Duster below | resort map 2026 and grooming report | Colorado, USA | the place where Lower begins | needs the place |
| 11 | Panorama Mountain (`panorama-mountain`) | Heaven Can Wait and Little Dipper show the harder Lower rating all the way | Upper blue | daily snow report | British Columbia, Canada | the place; neither map marks it | needs the place |
| 12 | Mount Hotham (`mount-hotham`) | The Ridge (777215219, 471 m); Gotcha Ridge (778513089, 501 m); Valley Trail (upper part) (777215217, 775 m); One Tree Hill (777609333, 415 m): shows double black | black | the resort's typed terrain list: black | Victoria, Australia | the extract | **ready** (one of the forty) |
| 13 | Rosa Khutor (`rosa-khutor`) | Yavor (556477374, 10 m); Yavor (556477378, 23 m): shows blue | green | the resort's status page: Явор, green | Krasnodar, RU | the extract | **ready** (one of the forty) |
| 14 | Roccaraso - Rivisondoli (`roccaraso-rivisondoli`) | Paradiso (776931422, 2149 m) shows red all the way | cut 1200 m from the top: red above, blue below. The map: blue to 835 m, red to 1175 m, then blue to the foot; a way can be cut once, so the top stays red | resort map November 2026 with typed list | L'Aquila, Italy | the extract | **ready** |
| 15 | Stöten i Sälen (`stoten-i-salen`) | lower parts of Halkotrikken, Björnen, World Cup and Parallellen show the upper rating | lower parts: World Cup 623050623 red, 623050626 green; Parallellen 623050600 green; Björnen 1589747582 blue; Halkotrikken 1589784212 green | piste map and resort's list | Dalarna, Sweden | the extract | **ready** |
| 16 | Nassfeld, Mokrine (`nassfeld-mokrine`) | Bobo-Skiweg Tressdorfer Alm (31112864, 1543 m): shows red | blue | ratings file | Udine, Italy | the cut is already in the config; a "changes" entry | after the merge (ny) |
| 17 | Cannon Mountain (`cannon-mountain`) | Baron's Run (463133944, 1450 m) shows black all the way | black Upper, blue Lower | resort's run list | New Hampshire, USA | the place | needs the place |
| 18 | Ski Center Kopaonik (`center-kopaonik`) | unnamed, number 22 (100376466, 169 m); unnamed, number 22 (1036996992, 137 m): shows red | blue | the resort's list: 22 Mašinac, blue; matched by its number | Mitrovica, RS | the extract | **ready** (one of the forty) |
| 19 | Praz de Lys Sommand (`praz-de-lys-sommand`) | Brésy (318937535, 846 m) shows red all the way | the 2025 map draws the lower part blue, the live bulletin the whole run | live bulletin, 2025 map | Haute-Savoie, France | the place by the Betex lift | needs the place |
| 20 | Zao Onsen (`zao-onsen`) | unnamed (488305002, 1737 m) shows red all the way | red only on the Hyakumannin slope beside lift 28 (about 1340 to 1200 m), green above and below | resort map | Yamagata Prefecture, Japan | two cuts | after the merge (ne2) |
| 21 | Obertauern (`obertauern`) | unnamed, number 14a (1355943054, 153 m): shows red | blue | the lift company's 2026-27 map: number 14a is printed blue | Salzburg, Austria | the extract | **ready** (one of the forty) |
| 22 | La Thuile ski (`la-thuile`) | Maison Blanche (262734346, 425 m): shows ski route | black | the resort's list: 37 Maison Blanche, black; same name and number | Valle D'Aosta, Italy | the extract | **ready** (one of the forty) |
| 23 | Obergurgl-Hochgurgl (`obergurgl-hochgurgl`) | Plattach (30752570, 818 m): shows black | red | ratings file | Tyrol, Austria | the extract | after the merge (ny) |
| 24 | Engelberg Titlis (`engelberg-titlis`) | 10 Jochstock - Jochpass (29385234, 1070 m); 9b Graustock Jochpass - Trübsee (31889228, 832 m); 3b Laubersgrat - Rindertitlis (49998525, 708 m); 4b Erika Laubersgrat - Rindertitlis (106059242, 695 m): shows black | red | engelberg.ch run list and the piste map: 10 red; engelberg.ch run list and the piste map: 9b red; engelberg.ch run list and the piste map: 3b red; engelberg.ch run list and the piste map: 4b red | Nidwalden, Switzerland | the extract | **ready** (one of the forty) |
| 26 | Hintertuxer Gletscher (`hintertuxer-gletscher`) | Tuxerjoch (17) (4388466, 1808 m): shows black | blue | two resort sources: the 2026/27 plan (17, blue) and the operator's run list on zillertal.at (17 Tuxerjoch, leicht); placed the same by a blind second reader on 2026-12-22 | Tyrol, Austria | the extract | **ready** (one of the forty) |
| 27 | Hintertuxer Gletscher (`hintertuxer-gletscher`) | Tuxerjoch (17a) (107405340, 611 m): shows black | red | two resort sources: the 2026/27 plan (17a, red) and the operator's run list on zillertal.at (17a Tuxerjoch, mittelschwer); placed the same by a blind second reader on 2026-12-22 | Tyrol, Austria | the extract | **ready** (one of the forty) |
| 28 | Revelstoke Mountain (`revelstoke-mountain`) | Critical Path (373396434) shows black all the way | black to the first crossing with Greenhorn (first 29 %), blue below | winter map 2026-27 | British Columbia, Canada | a "changes" entry and the cut | after the merge (ne2) |
| 29 | Katschberg-Aineck (`katschberg-aineck`) | Karabfahrt (1577282335, 965 m): shows black | red | ratings file | Carinthia, Austria | the extract | ready already, nothing to write |
| 30 | Mont Sutton (`mont-sutton`) | lower parts of Alleghanys, Alouette, Émotion, Intrépide, Bou-bou and Attraction show the upper rating | Alleghanys 397730090 and Alouette 871717634 green; Attraction 874460837 blue; Bou-Bou 874460842 cut at 95 m, single black below; Émotion and Intrépide stay double black (the map does not show where they change) | map 2026-27 and resort's list | Quebec, Canada | the extract | **ready** |
| 31 | Riserva Bianca (`riserva-bianca`) | Gegia (44643039, 584 m) shows red all the way | cut 250 m from the top: red (7 Maneggio alta) above, blue (Maneggio bassa) below | resort map 2026-27 with typed list | Cuneo, Italy | the extract | **ready** |
| 32 | Riserva Bianca (`riserva-bianca`) | Vallone dei Pastori (401804195, 1264 m) shows black all the way | cut 400 m from the top: black (30A alta) above, red (30A bassa) below | resort map 2026-27 with typed list | Cuneo, Italy | the extract | **ready** |
| 33 | Turracher Höhe (`turracher-hohe`) | 1 - Kornock (50492661, 296 m): shows red | blue | the resort's list: 1 Kornockabfahrt, leicht (blue); same number | Carinthia, Austria | the extract | **ready** (one of the forty) |
| 34 | Mission Ridge (`mission-ridge`) | Lip Lip shows black all the way | black above, blue below | resort map | Washington, USA | the place | needs the place |
| 35 | La Bresse - Hohneck (`la-bresse-hohneck`) | Belle-Hutte (48066481, 36 m), Belle-Hutte (549921506, 50 m), Belle-Hutte (630629982, 615 m), Belle-Hutte (1043636149, 18 m): shows red | blue | ratings file | Vosges, France | the extract | ready already, nothing to write |
| 36 | Pico Mountain (`pico-mountain`) | A Slope, lower part (267910961) shows double black | blue | resort's list | Vermont, USA | two levels: a second resort source | needs a check |
| 37 | Kvitfjell (`kvitfjell`) | Skivei Varden (1120657795, 426 m): shows blue | green | ratings file | Innlandet, Norway | the extract | ready already, nothing to write |
| 38 | Mad River Glen (`mad-river-glen`) | Periwinkle, Robin, Wren and Snail show blue all the way | upper Periwinkle, upper Snail (cut 25 m above the Birdland Chair), lower Robin and lower Wren green; the rest blue | resort map 2026-27, read twice | Vermont, USA | the extract | **ready** |
| 39 | Snow Summit (`snow-summit`) | Miracle Mile (330977781, 1684 m) shows black all the way | black Upper, blue Lower | resort's run list | California, USA | the place where Lower begins | needs the place |
| 40 | Roc d'Enfer (`roc-d-enfer`) | Les Sapins (331376898, 340 m), Les Sapins (331495771, 214 m): shows blue | green | ratings file | Haute-Savoie, France | a "changes" entry | after the merge (ne2) |
| 41 | Oppdal Skisenter (`oppdal-skisenter`) | Elvekanten (313401351, 59 m): shows red | blue | ratings file | Trøndelag, Norway | the extract | ready already, nothing to write |
| 42 | Ramundberget (`ramundberget`) | Genvägen (1018893109, 757 m): shows blue | green | ratings file | Jamtland, Sweden | the extract | ready already, nothing to write |
| 43 | Ramundberget (`ramundberget`) | Gruvleden (1018893114, 218 m): shows red | blue | ratings file | Jamtland, Sweden | the extract | ready already, nothing to write |
| 44 | Skigebiet Heuberg Arena/Walmendingerhorn (`heuberg-arena-walmendingerhorn`) | Schöntal Piste (33243195, 194 m): shows red | blue | ratings file | Vorarlberg, Austria | the extract | after the merge (ne1) |
| 45 | See (`see`) | Zeiniswaldabfahrt (51850503, 142 m): shows red | blue | ratings file | Tyrol, Austria | the extract | after the merge (ne2) |
| 46 | Ski Mont Blanc (`mont-blanc`) | Chute (150215021, 217 m), Forêt Magique (1445644947, 166 m): shows double black | black | ratings file | Quebec, Canada | the extract | ready already, nothing to write |
| 47 | Coronet Peak (`coronet-peak`) | Duncan's Dance (1225421847, 354 m): shows double black | black | ratings file | Otago Region, New Zealand | the extract | after the merge (ne2) |
| 48 | Kelly Canyon (`kelly-canyon`) | a green run held at blue all the way (see its notes) | green above | resort map | Idaho, USA | the place | needs the place |
| 49 | Krvavec (`krvavec`) | INTERSPORT proga (1116078658, 372 m): shows black | red | the resort's live run list: 18a INTERSPORT proga, red | Upper Carniola, Slovenia | the extract | **ready** (one of the forty) |
| 50 | Pajarito Mountain (`pajarito-mountain`) | Lumberyard (Lower Lumberyard) (331240153, 427 m): shows black | blue | the resort's list: Lower Lumberyard, blue; its map draws the line blue below the top of the Beginner chair | New Mexico, USA | the extract | **ready** (one of the forty) |
| 51 | Pralognan-la-Vanoise (`pralognan-la-vanoise`) | Campanules (30746791, 437 m): shows blue | green | the resort's typed run list and its 2026-27 map: green | Savoie, France | the extract | **ready** (one of the forty) |
| 52 | Fulong (`resort-hebei-958659`) | A5 (832037070, 168 m): shows red | green | ratings file | Hebei, China | the extract | ready already, nothing to write |
| 53 | Bolshoy Vudyavr (`resort-murmansk`) | 19 (1339917334, 268 m): shows red | blue | the resort's printed run list: 19 is blue | Murmansk, RU | the extract | **ready** (one of the forty) |
| 54 | Tahko (`tahko`) | Lännen Kierros (49782673, 262 m): shows black | red | tahko.com run table: 21 Lännen Kierros, red | Northern Savonia, Finland | the extract | **ready** (one of the forty) |
| 55 | Hemavan (`hemavan`) | Hotellstråket (1359118925, 1686 m): shows blue | green | ratings file | Vasterbotten County, Sweden | ne1 has an entry for Viktoriafallet to blue while its ratings file says red: settle which | after the merge (ne1) |
| 56 | Hemavan (`hemavan`) | Viktoriafallet (1359398194, 893 m): shows ski route | red | ratings file | Vasterbotten County, Sweden | ne1 has an entry for Viktoriafallet to blue while its ratings file says red: settle which | after the merge (ne1) |
| 57 | Hemavan (`hemavan`) | Mortsen and Snobben show the harder colour all the way | Mortsen red above, Snobben black above, both blue below | map 2026-27 | Vasterbotten County, Sweden | the places | after the merge (ne1) |
| 58 | Kals-Matrei (`kals-matrei`) | 21 Abkürzung (1037357911, 42 m): shows red | blue | ratings file | Tyrol, Austria | a "changes" entry | after the merge (ne1) |
| 59 | Ordino-Arcalis (`ordino-arcalis`) | la Font (371470858, 1026 m): shows red | blue | ratings file | Ordino, Andorra | the extract | ready already, nothing to write |
| 60 | Canaan Valley (`canaan-valley-west-virginia-231b2f`) | Meadow 1 (651084686, 751 m) shows black all the way | blue while it runs along Canaan Spruce Run | resort map 2026 | West Virginia, USA | the place | needs the place |
| 61 | Yongpyong (`yongpyong`) | Silver Paradise (533239980, 781 m): shows black | red | ratings file | Kangwon-Do, South Korea | the extract | after the merge (ne2) |
| 62 | Madarao Kogen Mountain (`madarao-kogen-mountain`) | 12 runs, Adventure Aisle, Kamoshika Family Adventure, Crystal Bowl, River Line, Powder Theater, Powder Wave 2, NINJA, Bear Family Adventure, SAWA 2, SAWA1, SAWA 3, Rabbit Family Adventure: shows black, one level too hard | black, one level easier | ratings file | Nagano Prefecture, Japan | the extract | after the merge (ne2) |
| 63 | Brentonico (`brentonico`) | Momo (1047165602, 683 m): shows ski route | black | the resort's typed piste list: 18 Momo, black, not a ski route | Trento, Italy | the extract | **ready** (one of the forty) |
| 64 | Ratschings-Jaufen (`ratschings-jaufen`) | Enzian I (675382786, 528 m) shows red all the way | cut at 240 m: red above, blue 12b below | resort map 2026-27, read twice | Bolzano/Bozen, Italy | the extract | **ready** |
| 65 | Glencoe Mountain (`glencoe-mountain`) | 6 runs, Rankins Return, The Low Road, Plateau Run, Old Mugs Alley, Acsess Return Route, Corie Pollach Run: shows blue | green | ratings file | Highland, GB | the extract | after the merge (ny) |
| 66 | Glencoe Mountain (`glencoe-mountain`) | Etive Glades (847122055, 1076 m): shows red | blue | ratings file | Highland, GB | the extract | after the merge (ny) |
| 67 | Willamette Pass (`willamette-pass`) | RTS (130939398, 323 m): shows double black | black | ratings file | Oregon, USA | the extract | ready already, nothing to write |
| 68 | ChangBaiShan International (`changbaishan-international`) | 小帅（S1） (669443671, 1629 m): shows black | blue | ratings file | Jilin, China | the extract | ready already, nothing to write |
| 69 | Pamporovo (`pamporovo`) | Malina, 10a and Stoykite show black or red all the way | 5 and 10a red with a black stretch, 12 blue with a red one | winter 2026 interactive map | Smolyan, BG | both ends of each steep stretch | needs the place |
| 70 | Jackson Creek Summit (`jackson-creek-summit`) | Kodiak (997277249, 290 m): shows black | blue | ratings file | Michigan, USA | the extract | ready already, nothing to write |
| 71 | Mt. Baldy Family (`mt-baldy-family`) | Fenwick-Wilson's Prospect (773552683, 757 m): shows black | blue | ratings file | British Columbia, Canada | the extract | ready already, nothing to write |
| 72 | Skimore Oslo (`skimore-oslo`) | Heimdal shows black all the way | red, only the last 400 m black (from Tyr) | map 2022, status list | Oslo, Norway | the cut is already in the config | after the merge (ne2) |
| 73 | Eaglecrest (`eaglecrest`) | Otter Slide (1010412994, 143 m): shows blue | green | ratings file | Alaska, USA | the extract | after the merge (ne1) |
| 74 | Le Semnoz (`le-semnoz`) | Dahu (902151322, 605 m): shows ski route | black | ratings file | Haute-Savoie, France | the extract | ready already, nothing to write |
| 75 | Skiarena Steibis (`skiarena-steibis`) | Fluh (92403562, 481 m): shows ski route | black | ratings file | Bavaria, Germany | the extract | after the merge (ny) |
| 76 | Mount Hutt (`mount-hutt`) | Virgin Mile (996826048, 2292 m): shows black | blue | ratings file | Canterbury Region, New Zealand | the extract | ready already, nothing to write |
| 77 | Myrkdalen (`myrkdalen`) | Fessarholeløypo (323007706, 1141 m): shows red | blue | ratings file | Vestland, Norway | the extract | ready already, nothing to write |
| 78 | Myrkdalen (`myrkdalen`) | Myrkdalsløypo (323007731, 1684 m): shows black | blue | ratings file | Vestland, Norway | the extract | ready already, nothing to write |
| 79 | Myrkdalen (`myrkdalen`) | Myrkdalsløypo (200810451, 563 m): shows black | red | ratings file | Vestland, Norway | the extract | ready already, nothing to write |
| 80 | Trillevallen (`trillevallen`) | Trickrännan (786584443, 665 m): shows black | red | ratings file | Jamtland, Sweden | the extract | ready already, nothing to write |
| 81 | Bittersweet (`bittersweet`) | Poison Ivy (1252352828, 219 m): shows black | blue | ratings file | Michigan, USA | the extract | ready already, nothing to write |
| 82 | OC Bjelašnica ZOI '84 (`oc-bjelasnica-zoi-84`) | Olimpijski spust/cilj (1121650304, 283 m): shows red | blue | ratings file | Sarajevo, BA | the extract | ready already, nothing to write |
| 83 | Brandnertal – Brand/​Bürserberg (`brandnertal-brand-burserberg`) | Loischbahn Berg - Tal (122579309, 983 m): shows red | blue | ratings file | Vorarlberg, Austria | a "changes" entry (from "Loischbahn Berg - Tal": check the place) | after the merge (ny) |
| 84 | L'Audibergue (`l-audibergue`) | L'Aiglon (549563250, 587 m) shows red all the way | cut 326 m from the top: red above, blue below. Red J down to the foot of the Lavandes lift line, blue E below it | ratings file | Alpes-Maritimes, France | the extract | **ready** (one of the forty) |
| 85 | Mont Ripley (`mont-ripley`) | That Road (997586590, 148 m): shows blue | green | the resort's run list and trail map: green | Michigan, USA | the extract | **ready** (one of the forty) |
| 86 | Geilo (`geilo-viken-5acf20`) | Bjødnastigen (1536589024, 247 m): shows blue | green | the resort's run list: 50 Bjødnastigen, meget lett (green), and its trail map: green 50 | Viken, Norway | the extract | **ready** (one of the forty) |
| 87 | Lagazuoi - 5 Torri (`lagazuoi-5-torri`) | Limedes, upper part (32127095) shows red | the list says red, the map blue | resort list and map | Belluno, Italy | a source that settles it; red stays until then | needs a check |
| 88 | Marunuma Kogen (`marunuma-kogen`) | イエローBコース (1469809040, 389 m): shows red | green | the resort's 2026 course map: green, beginner; the live red was our own guess | Gunma Prefecture, Japan | the extract | **ready** (one of the forty) |
| 89 | Sunny Valley) (`solnechnaya-dolina-sunny-valley`) | Солнечная (139831520, 789 m); Солнечная (1355359817, 27 m); Известная (139831522, 779 m); Северная 1 (1355359824, 865 m); Северная 2 (1355359823, 838 m): shows red | blue | the resort's run list in words: blue | Chelyabinsk, RU | the extract | **ready** (one of the forty) |
| 90 | Sunny Valley) (`solnechnaya-dolina-sunny-valley`) | Нулевая (1355416012, 843 m): shows black | red | the resort's run list in words: red | Chelyabinsk, RU | the extract | **ready** (one of the forty) |
| 91 | Champorcher (`champorcher`) | Competizione Variante 3 (upper end of 19) (910512594, 304 m) shows black all the way | cut 198 m from the top: black above, blue below. A black link at the top, blue past the top of the moving carpet | one map with a named legend (2022) | Valle D'Aosta, Italy | a second resort source: black to blue is two levels | needs a check |
| 92 | Champorcher (`champorcher`) | Baby Laris (298433876, 383 m) shows red all the way | cut 294 m from the top: blue above, red below. Blue Campo Scuola, its last hook to the Laris chair red | ratings file | Valle D'Aosta, Italy | the extract | **ready** (one of the forty) |
| 93 | Kreischberg (`kreischberg`) | unnamed, 9 and 11 at the Rosenkranz lift (61732908, 844 m) shows black all the way | cut 298 m from the top: red above, black below. The right arm of red 9 above; below it a link the map does not draw and the end of black 11, both kept black | ratings file | Styria, Austria | the extract | **ready** (one of the forty) |
| 94 | Leysin (`leysin`) | unnamed (48740089, Chaux-de-Mont) shows red | blue | plan 2025/26, read once | Vaud, Switzerland | the plan lies on a host whose robots.txt answers 403, so no second reading: stays as on live | closed |
| 95 | Fageralm (`fageralm`) | Skiweg Jägerlift (196680329, 1629 m): shows red | blue | the resort's panorama with its typed legend: 2a Skiweg Jägerlift, blue | Salzburg, Austria | the extract | **ready** (one of the forty) |
| 96 | Filzmoos-Neuberg (`filzmoos-neuberg`) | unnamed (190800144) shows red all the way | red 4, blue 5, red 5 | map 2021 | Salzburg, Austria | two cuts | after the merge (ny) |
| 97 | Gorny Vozdukh Mountain Air (`gorny-vozdukh-mountain-air`) | Динамо (529075605, 1785 m) shows black all the way | cut 667 m from the top: black above, red below. Black while it shares the top with Армейка, red (сложная) from where the two part | ratings file | Sakhalin, RU | the extract | **ready** (one of the forty) |
| 98 | Gorny Vozdukh Mountain Air (`gorny-vozdukh-mountain-air`) | Юг (529075585, 126 m): shows black | red | the resort's own typed run list: Юг is сложная (red) | Sakhalin, RU | the extract | **ready** (one of the forty) |
| 99 | Mont Serein (`mont-serein`) | Vallon and Loubatière show the harder colour in all pieces | Vallon east of the lift (263233947) blue; Loubatière 262364793 cut at 900 m, black above, red below | resort map, read twice | Vaucluse, France | the extract | **ready** |
| 100 | Khabarskoye (`resort-nizhny-novgorod`) | 0 (476941889, 197 m); 1 (476941887, 357 m); 4 (476941890, 558 m): shows red | blue | the resort's own run map with its printed list: number 0 is blue; the resort's own run map with its printed list: number 1 is blue; the resort's own run map with its printed list: number 4 is blue | Nizhny Novgorod, RU | the extract | **ready** (one of the forty) |
| 101 | Khabarskoye (`resort-nizhny-novgorod`) | 3 (476941891, 551 m); 9 (1243584834, 652 m); 2 (link to lift БКД 2) (476941892, 276 m): shows blue | green | the resort's own run map with its printed list: number 3 is green; the resort's own run map with its printed list: number 9 is green; the resort's own run map: the link from run 2 to lift БКД 2 is drawn green, as its number | Nizhny Novgorod, RU | the extract | **ready** (one of the forty) |
| 102 | Khabarskoye (`resort-nizhny-novgorod`) | 5 (476941883, 294 m); 8 (1243584836, 123 m); 10 (1243584835, 434 m): shows black | red | the resort's own run map with its printed list: number 5 is red; the resort's own run map with its printed list: number 8 is red; the resort's own run map with its printed list: number 10 is red | Nizhny Novgorod, RU | the extract | **ready** (one of the forty) |
| 103 | Khabarskoye (`resort-nizhny-novgorod`) | 7 (1243584831, 285 m): shows ski route | black | the resort's own run map with its printed list: number 7 is black | Nizhny Novgorod, RU | the extract | **ready** (one of the forty) |
| 104 | Khabarskoye (`resort-nizhny-novgorod`) | 2 (476941888, 377 m) shows red all the way | green above, red in the lower half | resort map | Nizhny Novgorod, RU | the place: no run meets it there | needs the place |
| 105 | Vallée Bleue (`vallee-bleue`) | La Débarque (1432491554, 54 m): shows double black | black | ratings file | Quebec, Canada | a "changes" entry | after the merge (ne2) |
| 106 | Belle Neige (`belle-neige`) | Blizzard (360610273, 593 m) shows double black all the way | cut 282 m from the top: double black above, blue below. Cabosse (11, double black) down to where the line passes under the La Fenster chair, Blizzard (10, blue) below; blue on the resort's 2026 map and in its run list | ratings file | Quebec, Canada | the extract | **ready** (one of the forty) |
| 107 | Northeast Asia (Dongbeiya) (`resort-liaoning-ab0f23`) | 1 粉水晶初级道 (1354183486, 124 m): shows blue | green | the resort's 2024 trail map: beginner; the run's own name says beginner run (初级道) | Liaoning, China | the extract | **ready** (one of the forty) |
| 108 | Bugnenets-Savagnières (`bugnenets-savagnieres`) | unnamed (331593239) shows the harder colour | split off its last part; settle with an aerial photo | resort map | Neuchatel, Switzerland | aerial photo | after the merge (ne2) |
| 109 | Mount Cain Alpine Park (`mount-cain-alpine-park`) | Ridge (310113617) shows blue all the way | green (the piece begins where the colour changes) | resort map, read twice | British Columbia, Canada | the extract | **ready** |
| 110 | Porcupine Mountains Winter Sports Complex (`porcupine-mountains-winter-sports-comple`) | Cut-Over (1219076323, 388 m): shows black | blue | the resort's run list and its trail map PDF: blue, More Difficult | Michigan, USA | the extract | **ready** (one of the forty) |
| 111 | Ski Saariselkä, Laskuttelukeskus Ski & Sport Resort Saariselkä (`saariselka-laskuttelukeskus-sport-saaris`) | 6 shows red all the way; 8, 9 black | 6 blue down to where 7 turns off (cut 24 m above). 8 and 9 stay black: blue to black is two levels and the list says black. 19 is green | resort map 2025 and list, read twice | Lapland, Finland | the extract | **ready** |
| 112 | Ål skisenter (`al-skisenter`) | Svartebergløypa (267731873, 601 m); Kuleløypa (267731875, 736 m): shows ski route | black | the ski centre's typed run list: black, not a ski route | Viken, Norway | the extract | **ready** (one of the forty) |
| 113 | Mount Cheeseman (`mount-cheeseman`) | Shamus' Way (491843949, 331 m) shows black all the way | cut 43 m from the top: black above, blue below. Black from the foot of A Basin to where the blue line past Lunch Rock joins it, blue below | ratings file | Canterbury Region, New Zealand | the extract | **ready** (one of the forty) |
| 114 | ARAI SNOW RESORT (`arai-snow`) | レジェンダリー (226631706, 1328 m); エキサイター (1531338344, 1218 m): shows black, one level too hard | black, one level easier | the resort's course map and table: Legendary, advanced, a single black diamond; the resort's course map and table: Exciter, advanced, a single black diamond | Niigata Prefecture, Japan | the extract | **ready** (one of the forty) |
| 115 | ARAI SNOW RESORT (`arai-snow`) | ベアバレー (Bear Valley, 934895755, 1139 m) shows black all the way | intermediate, only about the middle third black | resort map 2026 | Niigata Prefecture, Japan | both ends of the black stretch: no run meets it there | needs the place |
| 116 | Martinské Hole (`martinske-hole-zilina-065bb4`) | Nový Floch, lower part (557089292) shows red | blue | leaflet 2023, read twice | Zilina, Slovakia | the extract | **ready** |
| 117 | Didveli (`didveli`) | Slalom (1253645539, 508 m): shows black | red | the operator's run list: Slalom, Advanced (red) | Samtskhe-Javakheti, GE | the extract | **ready** (one of the forty) |
| 118 | Didveli (`didveli`) | Panorama 1 (1476597708, 659 m): shows black, one level too hard | black, one level easier | the operator's run list and map: Panorama 1, black | Samtskhe-Javakheti, GE | the extract | **ready** (one of the forty) |
| 119 | Galsterberg (`galsterberg`) | Tellerlift (400303481, 237 m): shows red | blue | ratings file | Styria, Austria | the extract | ready already, nothing to write |
| 120 | WinSport (Canada Olympic Park) (`winsport-canada-olympic-park`) | Alpine Pitch (222949670) shows black all the way | black above, blue below | resort map | Alberta, Canada | the place: no run meets it there | needs the place |
| 121 | Cari (`cari`) | Lago (Rosso) (620653344, 337 m): shows black | red | ratings file | Ticino, Switzerland | the extract | ready already, nothing to write |
| 122 | Iso-Syote (`iso-syote`) | unnamed (32563028) shows black all the way | cut at link 32563039 | resort map | Northern Ostrobothnia, Finland | the cut | after the merge (ne2) |
| 123 | Kolašin 1600 (`kolasin-1600`) | 3 (1132602191, 452 m): shows red | blue | the operator's typed piste list: 3 is plava (blue) | Kolasin, ME | the extract | **ready** (one of the forty) |
| 124 | Las Araucarias (Formerly Llaima) (`las-araucarias-formerly-llaima`) | Gran Bajada (366140815, 1700 m): shows blue | green | ratings file | De La Araucania, Chile | the extract | ready already, nothing to write |
| 125 | Anilio-Metsovo (`anilio-metsovo`) | P3 (343728030, 208 m): shows ski route | black | resort map 2026, read twice | Epirus, GR | the extract | **ready** |
| 126 | Anilio-Metsovo (`anilio-metsovo`) | P1 (343728034, 237 m), P2 (759325398, 197 m), P6 (759311459, 259 m): shows black | P1 and P6 red; P2 (759325398) matches no line on the map and stays black, pinned | resort map 2026, read twice | Epirus, GR | the extract | **ready** |
| 127 | Anilio-Metsovo (`anilio-metsovo`) | P5 (759318387, 686 m): shows blue | green | resort map 2026, read twice | Epirus, GR | the extract | **ready** |
| 128 | Anilio-Metsovo (`anilio-metsovo`) | P3 (190758916, 205 m), P4 (343728033, 298 m): shows red | blue | resort map 2026, read twice | Epirus, GR | the extract | **ready** |
| 129 | Asarigawa Onsen (`asarigawa-onsen`) | Purple (506717450, 985 m): shows black | red | ratings file | Hokkaido Prefecture, Japan | a "changes" entry | after the merge (ne2) |
| 130 | Minakami Kogen (`minakami-kogen`) | unnamed (503238153, 503238151) shows red | 503238153 cut at 925 m: green 8 Kamoshika below, black above; 503238151 black (the two readings differ at the top, so the harder) | course map and resort's course page | Gunma Prefecture, Japan | the extract; live shows the top part one step easier than this | **ready** |
| 131 | Bílá, Bila (`bila-bila`) | Jižní I. (309933288, 399 m); Lyžařská škola (668870077, 87 m): shows red | blue | the resort's run list: every run on the south side is lehká (blue); the live red was our own guess; the resort's run list: every run in the children's park is lehká (blue); the live red was our own guess | Moravian-Silesian, Czechia | the extract | **ready** (one of the forty) |
| 132 | 3-5 Pigadia (`3-5-3-5-pigadia`) | unnamed (Φίλιππος 2) (136634118, 522 m): shows red | blue | the resort's list calls Φίλιππος 2 easy and its map paints it blue; both readers placed it here | Central Macedonia, GR | the extract | **ready** (one of the forty) |
| 133 | Brunni-Haggenegg (`brunni-haggenegg`) | MR-Verbindungspiste (723894019, 887 m) shows red all the way | cut 289 m from the top: blue above, red below. Blue from the Nätschberg tow to where the Gummenpiste turns off, red from there towards the cable car | ratings file | Schwyz, Switzerland | the extract | **ready** (one of the forty) |
| 134 | Harpefossen skisenter (`harpefossen-skisenter`) | unnamed (1119393843) shows red all the way | cut where 12 joins | resort map | Vestland, Norway | the cut | after the merge (ne2) |
| 135 | San Bernadino - Pian Cales (`san-bernadino-pian-cales`) | San Bernardino (646495468, 936 m): shows red | blue | ratings file | Graubunden, Switzerland | the extract | ready already, nothing to write |
| 136 | Sjusjøen Skisenter (`sjusjen-skisenter`) | unnamed (395387016, 480 m) shows red | blue for the first 159 m or so | resort map | Innlandet, Norway | low priority: the place, read twice | needs the place |
| 137 | Ski centar "Ravna Planina" (`centar-ravna-planina-pale-center-ravna-p`) | unnamed (753408120) shows red all the way | red above the hairpin, blue below | resort map | Republic of Srpska, BA | the cut | after the merge (ne1) |
| 138 | Chateraise Ski Valley Koumi (`chateraise-valley-koumi`) | unnamed (454070890) is B and C in one | cut at the top of the 4th lift | resort map | Nagano Prefecture, Japan | the cut and names | after the merge (ne2) |
| 139 | Harghita Ski (`harghita`) | Miklós (901088597, 294 m): shows black | red | ratings file | Harghita, RO | a "changes" entry; the resort prints two colours | after the merge (ne2) |
| 140 | Itoigawa Seaside Valley (`itoigawa-seaside-valley`) | unnamed (455172548) shows the harder colour | its ridge link to the 3rd slope is green | resort map | Niigata Prefecture, Japan | the cut | after the merge (ne2) |
| 141 | Hachimantai Resort Panorama Ski Are (`hachimantai-panorama-are`) | unnamed (871518225) shows red all the way | red for the first 160 m, green below, cut where Panorama B turns off | resort map | Iwate Prefecture, Japan | the cut | after the merge (ne2) |
| 142 | Charmant Hiuchi Snow (`charmant-hiuchi-snow`) | メール (455177724, 809 m) shows black all the way | cut 648 m from the top: black above, red below. Black 上級 above, red 中級 below the lower crossing of the green traverse ヴォレー | ratings file | Niigata Prefecture, Japan | the extract | **ready** (one of the forty) |
| 143 | Amden Arvenbüel (`amden-arvenbuel`) | unnamed (422718879, 644 m) at the Arven lift shows red | blue | tourist office's panorama, read twice | Saint Gallen, Switzerland | the extract | **ready** |
| 144 | Station de ski du Mont-Bellevue (`de-du-mont-bellevue`) | 2 (355931431) and 4 (355931428, 355931424) show blue all the way | 2: blue to where 1A joins, green below; 4: green where it shares the arm of 3 | resort map 2024 | Quebec, Canada | two cuts | after the merge (ne2) |
| 145 | Fukui Izumi (`fukui-izumi`) | unnamed (452684370) shows black all the way | the lower end carries no other level | resort map | Fukui Prefecture, Japan | a look; black stays without a source | after the merge (ne2) |

## 2. Wrong or missing names

| No. | Mountain | What the skier sees today | What changes | Source | Region of the extract | Still needed | State |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 146 | Mount Hotham (`mount-hotham`) | "Inititation" (76537011) | "Initiation" | the resort's own map or list | Victoria, Australia | the extract | **ready** (one of the forty) |
| 147 | Lost Trail (`lost-trail`) | "Bill's Run" (473192008) | "Bill's Bluff" | the resort's own map or list | Idaho, USA | the extract | **ready** (one of the forty) |
| 148 | Catamount (`catamount`) | the config renames a run to "Fisher's Flume" (895351678) | take the rename out | the resort's own map or list | Massachusetts / New York, USA | the extract | **ready** |
| 149 | Giants Ridge (`giants-ridge`) | "Insbruck" (1013345203, 1013345204) | "Innsbruck" | the resort's own map or list | Minnesota, USA | the extract; the name in ne2's ratings file must change with it | after the merge (ne2) |
| 150 | Rauland skisenter (`rauland-skisenter-2`) | Fjelløypa (678213442) | lower part of Familieløypa | the resort's own map or list | Vestfold og Telemark, Norway | a check: black stays until then | after the merge (ne2) |
| 151 | Sörenberg (`sorenberg`) | most runs have no name | the numbers of the plan | the resort's own map or list | Obwalden, Switzerland | the way numbers | after the merge (ne2) |
| 152 | Coronet Peak (`coronet-peak`) | Launch Rocks, Million Dollars, Expressway | Lunch Rocks, Million Dollar, Express Way | the resort's own map or list | Otago Region, New Zealand | the extract | after the merge (ne2) |
| 153 | Kelly Canyon (`kelly-canyon`) | "Boundary" (13882627) and the top piece of "Traverse" (13880370) | "Broadway" and "Figure 8", all green | the resort's own map or list | Idaho, USA | the extract | **ready** |
| 154 | Snow King Mountain (`snow-king-mountain`) | "Belly Roll" (353516280) | "Wolverine", both double black | the resort's own map or list | Wyoming, USA | the extract | **ready** |
| 155 | Pralognan-la-Vanoise (`pralognan-la-vanoise`) | an unlisted green link | probably Derotchu, green too | the resort's own map or list | Savoie, France | no readable map we may open (robots.txt refuses its PDFs); stays as it is | closed |
| 156 | Bolshoy Vudyavr (`resort-murmansk`) | unnamed (396356615, 1217 m) | 17 (named in the config); blue already | resort map 2026-27, read twice | Murmansk, RU | the extract | **ready** |
| 157 | Muju Deogyusan Resort (`muju-deogyusan-muju-deogyusan`) | "카텐챠" (975335051), "Spieß Lowest" (975335056) | "카덴자", "스피츠 하단" (Spitch Lowest) | the resort's own map or list | Jeollabuk-Do, South Korea | the extract | **ready** |
| 158 | Sasquatch Mountain (`sasquatch-mountain`) | "Happy Hooker" (374403552) until live | Coagi's | the resort's own map or list | British Columbia, Canada | the extract | done: live shows Coagi's; ne2 has the entry |
| 159 | Gubaha (`gubaha`) | Гигант (30181038) | last part of Скоростной спуск, black | the resort's own map or list | Perm, RU | the extract | after the merge (ne2) |
| 160 | Cima Piazzi – San Colombano (`cima-piazzi-san-colombano`) | La Casina and its neighbour may be swapped | settle by place; the harder colour stays | the resort's own map or list | Sondrio, Italy | the place | after the merge (ny) |
| 161 | Belle Neige (`belle-neige`) | Dynamite | Dynamique (5) | the resort's own map or list | Quebec, Canada | the way number | after the merge (ne2) |
| 162 | Bald Mountain (`bald-mountain`) | "Clidd's Trail" (923545052) | "Cliff's Trail" | the resort's own map or list | Idaho, USA | the extract | **ready** (one of the forty) |
| 163 | Fendels (`fendels`) | no names | the names of the list | the resort's own map or list | Tyrol, Austria | the way numbers | after the merge (ne2) |
| 164 | Bánkút síklub (`bankut-siklub`) | no numbers | the numbers of the map | the resort's own map or list | Borsod-Abauj Zemplen, HU | the way numbers | after the merge (ne2) |
| 165 | Cieńków (`cienkow`) | no numbers | the numbers of the map | the resort's own map or list | Silesian Voivodeship, Poland | the way numbers | after the merge (ne2) |
| 166 | Chateraise Ski Valley Koumi (`chateraise-valley-koumi`) | no names | the names of the map | the resort's own map or list | Nagano Prefecture, Japan | the way numbers | after the merge (ne2) |
| 167 | Rotarun (`rotarun`) | Logan's Run stands one line too far west | the name moves to the two lines beside the lift (1213963134, 1213963129); the lower one goes from green to blue, because it begins in the blue part; the old line stays black without a name | resort map 2026, read twice | Idaho, USA | the extract | **ready** |
| 168 | Buron (`buron`) | no names | 1 Buron east, 2 Reutele, 3 Schanzbach west; Reutele then blue | the resort's own map or list | Bavaria, Germany | the way numbers | after the merge (ne2) |

## 3. The rest: hidden, missing or to be looked at

| No. | Mountain | What the skier sees today | What changes | Source | Region of the extract | Still needed | State |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 169 | Wolf Creek (`wolf-creek`) | four runs start 145 to 164 m from the lifts and are left out of directions | add the walk up in "links", then they move into "runs" | ratings file | Colorado, USA | the extract | open |
| 170 | La Parva (`la-parva`) | Manantiales (696792154) has the harder of two levels | no list names it | ratings file | Metropolitana, Chile | a resort source | needs a check |
| 171 | Hakuba Happo One (`hakuba-happo-one`) | unnamed (454576793, 1192 m) is not on the map | settle | ratings file | Nagano Prefecture, Japan | a second resort source | after the merge (ne2) |
| 172 | Arizona Snowbowl (`arizona-snowbowl`) | Old Hart Prairie Liftline is shown | hidden with the rebuild; Upper White Lightning and Lower Northstar missing | ratings file | Arizona, USA | the extract | after the merge (ne2) |
| 173 | Las Leñas (`las-lenas`) | listed runs are missing | trace them | ratings file | Mendoza, Argentina | the extract | after the merge (ne1) |
| 174 | Bergbahnen Disentis (`bergbahnen-disentis`) | Cungieri is shown | stays shown until the Valtgeva and Strem lifts are on the map: blue 53 hangs on it | ratings file | Graubunden, Switzerland | the two lifts | needs a check |
| 175 | Pamporovo (`pamporovo`) | the start of black 2 | as decided earlier | ratings file | Smolyan, BG | the controller | needs a check |
| 176 | Bluewood (`bluewood`) | "Proposed Lift Line" (1254508477) is shown as a run | take off all but its last 80 m, the way out of Vinter Bowl | ratings file | Washington, USA | the extract | after the merge (ne2) |
| 177 | Ovronnaz (`ovronnaz`) | 10 Itinéraire Creuses is missing | draw it if mapped | ratings file | Valais, Switzerland | the extract | open |
| 178 | Kreischberg (`kreischberg`) | red 10 (61732909): the top 290 m may lie on black 11 | settle; red stays | ratings file | Styria, Austria | an aerial photo or the extract | needs a check |
| 179 | Leysin (`leysin`) | 30286609 and 30286619 (1.8 km) are shown blue | the plan has only a walking path there | ratings file | Vaud, Switzerland | a second resort source | needs a check |
| 180 | Snow Trails (`snow-trails`) | Tubing Park is shown as a run | a tubing hill: take it off | ratings file | Ohio, USA | a second resort source | needs a check |
| 181 | Großeck-Speiereck (`groeck-speiereck`) | links above 1,619 m towards Mauterndorf (1.9 km) are blue | may be part of red 1b Direttissima | ratings file | Salzburg, Austria | a reading | needs a check |
| 182 | Ofterschwang/​Gunzesried (`ofterschwang-gunzesried`) | Gaisrücken (1480403658) has the harder of two levels | no list names it | ratings file | Bavaria, Germany | a resort source | needs a check |
| 183 | Síaréna Vibe Park (`siarena-vibe-park`) | 4-es (148462042) has the harder of two levels | no list names it | ratings file | Veszprém, HU | a resort source | needs a check |
| 184 | La Féclaz (`la-feclaz`) | some runs are not on the map | look whether they are still open | ratings file | Savoie, France | a source | needs a check |
| 185 | Les Paccots (`les-paccots`) | the blue way to Borbuintze and the beginners' runs are missing | draw them if mapped | ratings file | Fribourg, Switzerland | the extract | after the merge (ne2) |
| 186 | Golm (`golm`) | blue 1 (30246910): the last 40 m or so are drawn red, the shared foot of 3 | stays blue: the resort sends blue 1 down it; 1 blue and 3 red noted | ratings file | Vorarlberg, Austria | nothing | decided, nothing to do |
| 187 | Belle Neige (`belle-neige`) | Sapinière, Yahoo!, Parc à neige, Ridercross are missing | draw them if mapped | ratings file | Quebec, Canada | the extract | after the merge (ne2) |
| 188 | Galtür (`galtur`) | ski routes 1 to 4 are only partly shown | show 1243556472, 1161400261, 1161400264, 1243556470, 1161400253 with their names | ratings file | Tyrol, Austria | the extract | after the merge (ne2) |
| 189 | Didveli (`didveli`) | Half Pipe 1 (1079519899) is green | its lower part may be the blue Half Pipe 2 | ratings file | Samtskhe-Javakheti, GE | a reading | needs a check |
| 190 | WinSport (Canada Olympic Park) (`winsport-canada-olympic-park`) | East Main (971527600) is blue, but steep at the top (38 % in the first quarter) | stays blue, the resort's rating for the name; compare with the short black diamond line drawn beside the lift there | ratings file | Alberta, Canada | the extract | open |
| 191 | WinSport (Canada Olympic Park) (`winsport-canada-olympic-park`) | World Cup Mogul Pitch | stays shown | ratings file | Alberta, Canada | nothing | decided, nothing to do |
| 192 | Brunnalm / St. Jakob (`brunnalm-st-jakob`) | T (red) beside 16 is missing | draw it if mapped | ratings file | Tyrol, Austria | the extract | open |
| 193 | Loup Loup Ski Bowl (`loup-loup-bowl`) | Terrain Park (12, blue) is missing | draw it if mapped | ratings file | Washington, USA | the extract | open |
| 194 | Hakuba 47 (`47-hakuba-47`) | Route 4 (red) is missing | draw it if mapped | ratings file | Nagano Prefecture, Japan | the extract | open |
| 195 | Kampenwand (`kampenwand`) | the blue 2 from the Kaltwasser lift is missing | draw it if mapped | ratings file | Bavaria, Germany | the extract | after the merge (ne2) |
| 196 | Kandersteg (`kandersteg`) | a red line below the Wittenen lift (4229324, 532074405) | not on the list | ratings file | Bern, Switzerland | a second resort source | after the merge (ne2) |
| 197 | Graukogel (`graukogel`) | B6 Steindobel (black) is missing | draw it if mapped | ratings file | Salzburg, Austria | the extract | after the merge (ne2) |
| 198 | Mont Rigaud (`mont-rigaud`) | Siffleux (black) and Pic Bois (blue) are missing | draw them if mapped; 360405923 is 8 or 10 | ratings file | Quebec, Canada | the extract | after the merge (ne2) |
| 199 | Monte Popolo - Eben im Pongau (`monte-popolo-eben-im-pongau`) | the gondola Popolo I is missing | replaces a double chair | ratings file | Salzburg, Austria | the extract | after the merge (ne2) |
| 200 | Aeschiallmend (`aeschiallmend`) | two black pieces (1013515647, 1013515648) are shown, the legend has no black run | hide; the blue run beside the red one on the upper lift is missing | ratings file | Bern, Switzerland | a second resort source | needs a check |
| 201 | Jeunesse Kurikoma (`jeunesse-kurikoma`) | the 4th quad lift and its slope are shown | closed on the 2025-26 map | ratings file | Akita Prefecture, Japan | a second resort source | after the merge (ne2) |
| 202 | Elatohori (`elatohori`) | Κλειώ, upper part (136179567) | the ski centre's site refuses us | ratings file | Central Macedonia, GR | a resort source | needs a check |
| 203 | Aizukogen Nango (`aizukogen-nango`) | 1546557352: its last 130 m fall 25 to 27 degrees | look whether the line leaves the road; さゆりA to D and 日向A and B missing | ratings file | Fukushima Prefecture, Japan | the extract | open |
| 204 | Ski areál Přemyslov (`areal-premyslov`) | 48817586, 48817587 and 48817588 (677 m) are shown, no longer on the list | hide | ratings file | Olomouc, Czechia | a second resort source | needs a check |
| 205 | Buron (`buron`) | the Blässe lift and its black run are shown | the 2026 list has only the valley lift and the rope tow | ratings file | Bavaria, Germany | a second resort source | after the merge (ne2) |

## 4. Lines drawn twice and joins (ne2's join review, places 151 to 450)

Look at the joins of every line left out, and at the known-problems file in `tests/fixtures/connections/`, at the rebuild.

| No. | Mountain | What the skier sees today | What changes | Source | Region of the extract | Still needed | State |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 206 | Anzère (`anzere`) | 133 m of Les Masques supérieur are drawn twice, black and, without a name, red; directions for a red skier use the red copy | leave out 1027640246 | resort's report: black | Valais, Switzerland | the extract; entry comes with ne2's files | **ready** after the merge (ne2) |
| 207 | Borovets (`borovets`) | an unnamed line (guess) lies on Markudjik 1 and 677997278 | leave out 105646083 | the lines themselves | Sofia, Bulgaria | the extract; entry comes with ne2's files | **ready** after the merge (ne2) |
| 208 | Canaan Valley (`canaan-valley-west-virginia-231b2f`) | Meadow 2 is shown twice, once as Meadows 2 | leave out 1237430302 | ratings file | West Virginia, USA | the extract; entry comes with ne2's files | **ready** after the merge (ne2) |
| 209 | Andermatt-Sedrun (`skiarena-andermatt-sedrun`) | the pass road is drawn twice | leave out 554703558 | the lines themselves | Uri, Switzerland | the extract; entry comes with ne2's files | **ready** after the merge (ne2) |
| 210 | Wildkogel (`wildkogel`) | run 5 (Autobahn) is drawn twice | leave out 1104058286; the first 250 m lie on 1479807782 | resort's list | Salzburg, Austria | the extract; entry comes with ne2's files | **ready** after the merge (ne2) |
| 211 | Levi (`levin-hiihtokeskus-levi`) | a black line and a flat link are each drawn twice | leave out 1378406764 and 33514504 | the lines themselves | Lapland, Finland | the extract | **ready** |
| 212 | Melchsee-Frutt (`melchsee-frutt`) | an unnamed 652 m line lies on Bonistock - Melchsee-Frutt | leave out 1493264630; the short 1052661069 stays, a lift ends on it | the lines themselves | Obwalden, Switzerland | the extract | **ready** |
| 213 | Saint-Luc / Chandolin (`saint-luc-chandolin`) | the last part of Prilet is called Prilett | name 28092561 Prilet | resort's list | Valais, Switzerland | the extract | **ready** |
| 214 | Disentis (`bergbahnen-disentis`) | one of the La Nera lines is spelled Plauca | name 1350018314 Plaunca Lai Alv: La Nera | the other lines of the run | Grisons, Switzerland | the extract; which of the two La Nera lines is right needs a source | **ready** (the name) |
| 215 | Hafjell (`hafjell`) | Bøygen has an 89 m gap, so directions leave it out | show the joining piece 93306390 (`keep_ways`) | the lines themselves | Innlandet, Norway | an entry in the official file | after the merge (ne2) |
| 216 | Anzère (`anzere`) | Route des Foués (blue) runs on Les Luys (red) for 80 m | `shared_runs` | the lines themselves | Valais, Switzerland | a look at the rebuild | after the merge (ne2) |
| 217 | Saint-Luc / Chandolin (`saint-luc-chandolin`) | directions know no way back up from Saint-Luc | add the funicular Saint-Luc - Tignousa | resort's report | Valais, Switzerland | the extract, for its track | open |
| 218 | Auron (`auron`) | Le Puy ends in the village with no way on (the Riou lift is 474 m away) | join it to the street beside it | the lines themselves | Alpes-Maritimes, France | the extract, for the street | open |
| 219 | Belvedere / Col Rodella (`belvedere-col-rodella-passo-pordoi`) | Canazei and Mortic end in the village with no way on (the Pecol gondola is 435 m away) | a walk to the gondola | piste map 2026-27 | Trento, Italy | the extract, for the street | open |
| 220 | Savognin (`savognin`) | Tigia has a 387 m gap | draw the missing piece | the lines themselves | Grisons, Switzerland | the extract or a source | open |
| 221 | Brigels (`brigels-waltensburg-andiast-brigels-walt`) | two runs end under the Alp Dado chair at Canischauna | `lift_boarding` on 22920536 if skiers may board there | the lines themselves | Grisons, Switzerland | a resort source | needs a check |
| 222 | Schönried / Zweisimmen (`schonried-saanenmoser-zweisimmen-st-step`) | the former piste Parwengesattel - Lengebrand is shown | hide | OpenStreetMap's own name | Bern, Switzerland | a second resort source | needs a check |
| 223 | Bormio (`bormio`) | an unnamed red line lies on the blue Variante Praimont 1 | leave out the red line | resort's list | Lombardy, Italy | the resort's map: the line to go is the harder one | needs a check |
| 224 | Sansicario (`sansicario`) | 25, Canale Colò and 27 alta stop on the open slope | widen the map | resort's list | Piedmont, Italy | the extract | open |
| 225 | Artesina (`artesina`) | 14 Gavo ends 1.1 km past its last junction | hide or join | not on the resort's list | Piedmont, Italy | a second resort source | needs a check |
| 226 | Wildkogel (`wildkogel`) | Stockenbaum, Neuhaus and 1A / 6B stop short of the valley or the lift | draw the rest | resort's list | Salzburg, Austria | a source for the lines | needs a check |
| 227 | Métabief (`metabief-mont-d-or`) | Liaison ends at 974 m, 820 m from the next lift | join it | resort's list | Doubs, France | the resort's map | needs a check |
| 228 | Ishiuchi Maruyama (`ishiuchi-maruyama`) | メルヘンコース is drawn twice in part, and 1364262559 (a guess) lies along it | leave out the overlap | the lines themselves | Niigata Prefecture, Japan | a look at the upper part | needs a check |
| 229 | Disentis (`bergbahnen-disentis`) | Globi-Rennpiste is blue; the list has a red Rennpiste | perhaps red | resort's list | Grisons, Switzerland | the resort's map | needs a check |
| 230 | Sipapu (`sipapu-and-summer`) | Uno (blue) is drawn about 12 m from No Whiners (black) for most of its 394 m | put the misplaced line right | the lines themselves | New Mexico, USA | the extract | open |

## 5. Lines drawn twice and joins (ne1's join review, the 150 busiest)

Not here on purpose: the 53 long made-up joins the build draws by itself or that a planned code change settles (`tools/bulk/join-review.md` on ne1's
branch). The one at Palisades Tahoe is listed because its entry is written.

| No. | Mountain | What the skier sees today | What changes | Source | Region of the extract | Still needed | State |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 231 | Whistler Blackcomb (`whistler-blackcomb`) | Cafe Chute, The Bite, Playland and Bad Attitude stop 89 to 130 m short of the run below, so directions end there | join them to Tree Fall, Jersey Cream, Glacier Road and Ruby Bowl | terrain of the live map | British Columbia, Canada | the extract; entry comes with ne1's files | **ready** after the merge (ne1) |
| 232 | Whistler Blackcomb (`whistler-blackcomb`) | Zudrell's and Wolverine Trees (black) are each drawn a second time, one level easier, on a guess | leave out 1314954226 and 1314954228 (100 % and 98 % on the black line) | the lines themselves | British Columbia, Canada | the extract; two `drop_ways` entries, not written yet: ne1 has changed the config | **ready** after the merge (ne1) |
| 233 | Mount Washington Alpine (`mount-washington-alpine`) | Billabong stops 125 m short of Boomerang, so directions end there | join it to Boomerang | terrain of the live map | British Columbia, Canada | the extract; entry comes with ne1's files | **ready** after the merge (ne1) |
| 234 | Palisades Tahoe (`palisades-tahoe`) | directions "ski" 394 m from the Alpine Bowl chair to D7, with 33 m of climb | show it as a walk | terrain of the live map | California, USA | the extract; entry comes with ne1's files | **ready** after the merge (ne1) |
| 235 | Planai & Hochwurzen (`planai-hochwurzen`) | an unnamed line lies on Skiweg zur Jagerabfahrt. Black like the run on the live map today; ne1 saw it green in the build that waits | leave out 172672379 (100 % on 1583795215) | the lines themselves | Styria, Austria | the extract; one `drop_ways` entry, not written yet: ne1 has changed the config | **ready** after the merge (ne1) |
| 236 | Telluride (`telluride`) | Lower Galloping Goose, Marmot and Bridges lead nowhere: the join to Meadows is in the config but not on the live map | the rebuild adds it | config | Colorado, USA | the extract | **ready already** |
| 237 | Whistler Blackcomb (`whistler-blackcomb`) | Coyote Trees is drawn a second time, one level easier, on a guess | leave out 1319372385? Only 75 % of it lies on the black line | the lines themselves | British Columbia, Canada | a look at its lower end, which runs up to 46 m away | needs a check |
| 238 | Le Grand Domaine (`le-grand-domaine`) | an unlisted blue piece, Pierrafort (1463898332), lies partly on the red Combe du Mottet | leave out? Only 65 % of it lies on the red line, and its ends are 10 m from the top of the Pierrafort lift and 7 m from Roches Blanches | the lines themselves | Savoie, France | a look: it may be the blue way between the lifts | needs a check |
| 239 | Adelboden - Lenk (`adelboden-lenk`) | an unlisted blue line lies on the red run Chatzenhubel - Bergläger | leave out or rename | the lines themselves | Bern, Switzerland | the resort's map | needs a check |
| 240 | Keystone (`keystone`) | nine listed bowl runs (Independence Bowl and the Outback bowls) have no way out and no warning | draw the way out | the lines themselves | Colorado, USA | the resort's map | needs a check |
| 241 | Kronplatz (`kronplatz-plan-de-corones-kronplatz-plan`) | 2d Weiden, 0 Lumen and 0 end at 1,480 m with no lift | draw the way out | the lines themselves | South Tyrol, Italy | the resort's map | needs a check |
| 242 | Serfaus-Fiss-Ladis (`serfaus-fiss-ladis`) | Südabfahrt (green) stops 610 to 930 m from the village lifts | join it | the lines themselves | Tyrol, Austria | the resort's map | needs a check |
| 243 | Peyragudes (`peyragudes`) | Vallée Blanche and Petite Vallée (blue) end 195 m below the nearest lift base | join them, or say there is no lift | the lines themselves | Hautes-Pyrénées, France | a resort source | needs a check |
| 244 | Bad Kleinkirchheim; Beaver Creek; Alta - Snowbird; Mount Bohemia; Mount Washington Alpine; Whistler Blackcomb (six maps) | FIS K70; McCoy's Skiway; Greeley Hill; Wild Bill; a green cat track above Copper Glades; Sapphire Chutes: no way on | join each, or leave it | the lines themselves | Carinthia; Colorado; Utah; Michigan; British Columbia | the resort's map for each | needs a check |
| 245 | Park City; Snowbasin (two maps) | Lite's Out runs on 76 m and Middle Bowl Cirque 103 m past the last junction | cut the end off | the lines themselves | Utah, USA | the resort's map | needs a check |

## 6. Lines drawn twice and joins (places 451 to the end)

From `join-review-aerial.md`. Six more runs that stop on the slope (Kittelfjäll, Himos, Ceillac, Feuerkogel, Szczyrk, Passo Stelvio) are only listed there: each needs the resort's map.

| No. | Mountain | What the skier sees today | What changes | Source | Region of the extract | Still needed | State |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 246 | Ancelle (`ancelle`) | Goulet and Sapet (red) are each drawn a second time without a name | leave out 229596718 and 251498001 | the lines themselves | Hautes-Alpes, France | the extract | **ready** |
| 247 | La Fouly (`la-fouly`) | La Route and the top of Le Chemin du Loup (blue) are each drawn twice | leave out 267085694 and 267085679 | the lines themselves | Valais, Switzerland | the extract; look at how 267085675 joins La Route | **ready** |
| 248 | Mount Hermon ski resort (`mount-hermon-centro-de-esqui-monte-hermo`) | 533 m of a red run are drawn twice | leave out 161222658 | the lines themselves | Northern, IL | the extract | **ready** |
| 249 | Platak (`platak`) | the lower part of an easy run is drawn twice | leave out 1349813326 | the lines themselves | Primorsko-goranska, HR | the extract | **ready** |
| 250 | Skilift Altenberg (`skilift-altenberg`) | one slope is drawn twice | leave out 470848538 | the lines themselves | Saxony, Germany | the extract; entry comes with ne2's files | **ready** after the merge (ne2) |
| 251 | Lélex (`lelex`) | Rhodos is drawn twice, once as Rodhos | name 1579893415 Rhodos | resort's bulletin | Ain, France | the extract; leaving one line out needs a look | **ready** (the name) |
| 252 | Leukerbad (Torrent) (`leukerbad-torrent`) | Feuillerette (black) ends 145 m from a path that leads to the lifts | join its foot to the path | terrain of the live map | Valais, Switzerland | the extract, for the path | open |
| 253 | Monte Pora (`monte-pora`) | Raccordo Cima Pora - Vareno (blue) ends 123 m from a path that leads on | join its foot to the path | terrain of the live map | Bergamo, Italy | the extract, for the path | open |
| 254 | Galtür (`galtur`) | Ballunspitze (ski route) ends 232 m from a path that leads to the lift | join its foot to the path | terrain of the live map | Tyrol, Austria | the extract, for the path | open |
| 255 | Estació d'esquí i muntanya Vallter 2000 (`estacio-d-esqui-i-muntanya-vallter-2000`) | El Xalet ends 157 m from a path back to the lifts | a walk from its foot | terrain of the live map | Girona, Spain | the extract, for the path | open |
| 256 | Dundret / Gallivare (`dundret-gallivare`) | Soldalen ends 400 m from Stugbacken with no way on | draw the missing piece | the lines themselves | Norrbotten, Sweden | the resort's map | needs a check |
| 257 | Scopello / Alpe di Mera (`scopello-alpe-di-mera`) | Rientro Capricorno (green) ends 377 m from the next run with no way on | draw the missing piece | the lines themselves | Vercelli, Italy | the resort's map | needs a check |
| 258 | Chamonix: Balme – Le Tour – Vallorcine (`balme-vallorcine`) | Caisets and Les Caisets (red) look like one run | leave one out? | both are in the ratings file | Haute-Savoie, France | the resort's map | needs a check |
| 259 | Kubínská hola (`kubinska-hola`) | Turistická lies along 3a (blue), perhaps a way up on foot | leave out? | the lines themselves | Zilina, Slovakia | the resort's map | needs a check |
| 260 | Javorový Vrch (`javorovy-vrch`) | 288 m of an easy run are drawn twice | leave out 1047221776? The base of LV300 sits on it | the lines themselves | Moravian-Silesian, Czechia | a look at the rebuild | needs a check |
