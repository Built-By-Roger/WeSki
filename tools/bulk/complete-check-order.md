# Complete check with aerial photos: which mountain next

Started 2026-12-27 (#837). New here is only the photo step (`tools/align_trails.py`, step 9 of `hand-check-method.md`): do the runs lie on their cuts, are the lifts in their place, is there a run with no cut at all. The mountains are those in the USA, Switzerland, France, Austria and Japan whose aerial check is not recorded as done, in the order of `hand-check-priority.md` (its first 120, then runs + 3 x lifts). "Shift only": the record shows a test of the whole map's offset, but no run looked at.

**Photo hosts, robots.txt read 2026-12-27** (`node tools/dev/robots.mjs <host>`):

| Country | Host | Answer |
| --- | --- | --- |
| USA | imagery.nationalmap.gov | **stop:** 403 |
| Switzerland | wms.geo.admin.ch | **stop:** a web page instead of robots.txt |
| France | data.geopf.fr | none (404): open |
| Austria | mapsneu.wien.gv.at | none (404): open |
| Japan | cyberjapandata.gsi.go.jp | none (404): open |

No photo is asked for from a closed host. US and Swiss mountains wait until the owner has decided about those two hosts' terms of use.

| Country | Aerial check recorded | Still open |
| --- | --- | --- |
| USA | 114 | 213 |
| Switzerland | 8 | 83 |
| France | 27 | 76 |
| Austria | 105: 103 by eye, 2 partly by eye | 6 |
| Japan | 66, and 2 "edges only" | 63 |

"Edges only": Madarao (`madarao-kogen-mountain`), **edges only, photo older than the runs** (`aerial-check-japan-1.md`). It is not counted as done: the middle waits for a newer photo. Pippu (`pippu-slopes-pippu-sukijo`), **edges only, photo older than the runs** (`aerial-check-japan-3.md`): the photo of its east half is older than the 6th lift and its runs.

**Austria, "done" since 2026-12-27:** every run with forest beside it was looked at by eye. The mountains that only the program had compared have all been looked at since (`aerial-check-austria-5.md`, `aerial-check-austria-6.md`). Group 7, also nothing moved: Hauser Kaibling, Gargellen, Goldeck, Raurisertal, Hochzeiger, Lermoos-Grubigstein (`aerial-check-austria-7.md`). Group 8, also nothing moved: Shuttleberg, Brandnertal, Hochficht, Kappl, Niederau, Spieljoch, Ehrwalder Alm (`aerial-check-austria-8.md`). Group 9, also nothing moved: Buchensteinwand, Riesneralm, Weinebene, Bergeralm, Golm, Feuerkogel, Bergbahnen Werfenweng (`aerial-check-austria-9.md`). Group 10, also nothing moved: Brunnalm / St. Jakob, Großeck-Speiereck, Fageralm, Galtür, Rifflsee, Filzmoos-Neuberg, Radstadt - Altenmarkt (`aerial-check-austria-10.md`). Group 11, also nothing moved: Lackenhof am Ötscher, Fanningberg, Glungezer, Hochkössen, Patscherkofel, Galsterberg, Sillian (`aerial-check-austria-11.md`). Group 12: Biberwier-Marienberg, Fendels (one line moved), Schetteregg, Niederalpl, Tannheim-Neunerköpfle, Rieseralm, Weißsee Gletscherwelt, and one piece of a line at Glungezer from group 11 (`aerial-check-austria-12.md`). Unterberg is left out while the owner decides whether it comes off the list (row 1114); it still counts as open here. Group 13: Gerlosstein, Rangger Köpfl, Füssener Jöchle, Ifen (one line moved), Pitztaler Gletscher, Ankogel, Hoch-Imst, and two forest road runs of group 11 measured again and moved, at Hochkössen and Sillian (`aerial-check-austria-13.md`). Group 14: Reith im Alpbachtal, Serlesbahnen, Zöblen (two lines moved), Monte Popolo, Postalm, Emberger Alm, Mönichkirchen (one line moved) (`aerial-check-austria-14.md`). Graukogel comes at the end of the Austrian list, because it does not run this winter. Group 15: Hochlitten, Sonntag-Stein, Zinkenlifte, Kristberg, Vent, Hahnenkamm (one line led round a pond), Raggal (`aerial-check-austria-15.md`). Counted from the records on 2026-12-28: 111 Austrian mountains are live, 105 are recorded, **6 are still open:** Grollerkopf / Übersaxen (`grollerkopf-ubersaxen`), Hagenberg (`hagenberg`), Schuttannen (`schuttannen`), then Heutal (`heutal`) and Graukogel (`graukogel`) at the very end, because neither runs this winter, and Unterberg (`unterberg`), which waits for the owner. The open number was 7 too low until then, because the first count of 27 December covered only 104 Austrian mountains. **Partly by eye:** Ischgl (its Swiss side has no photo we may use); Steinplatte-Winklmoosalm (German side: needs the Bavarian photos).

Japan, looked at by eye afterwards (2026-12-27): Niseko, Zao and Nozawa are among the 51, but their records showed only what the program had measured. Every run there has now been looked at (`aerial-check-japan-look.md`). Gala, Iwatake and Kamui, first seen mostly on overview squares, have been looked at run by run (`aerial-check-japan-2.md`). Group 6 so far: Katashina Kogen and Kawaba, and Geto again, whose whole map was moved (`aerial-check-japan-7.md`); Itoigawa and Kashimayari, and Yabuhara again (`aerial-check-japan-8.md`); Oze Tokura, Yuzawa Park and Takasu (`aerial-check-japan-9.md`); 2in1 Shirakaba, Hakuba 47, IOX-AROSA and Muikamachi Hakkaisan (`aerial-check-japan-10.md`); Palcall, Chateraise Koumi, Edelweiss and Hakusan Seymour (`aerial-check-japan-11.md`).

The counts were read by a program from the checklist, the priority table and the freshness records; read a mountain's own row before you start on it. Left out: Tignes - Val d'Isère (another session has it) and 22 mountains from M to Z with no ratings file on main yet (another session is on them).

## France: "program only", to be looked at (2026-12-27)

The records of these 24 mountains show only what the program measured on 15 and 22 December, or just a date; no record says that somebody looked at the runs. They count as done only after that look. **A mountain is done when every run with forest beside it was looked at by eye.** Not counted as looked at: runs on open ground, which a photo mostly cannot confirm, and pieces shorter than 50 m; their number stands in each record.

| Order | Mountain | Now |
| --- | --- | --- |
| 1 | Tignes – Val d'Isère (`tignes-val-disere`) | done 2026-12-27, two lines moved (Triffollet and one unnamed link) (`aerial-check-france-10.md`) |
| 2 | Chamonix: Brévent-Flégère (`brevent-flegere-chamonix`) | done 2026-12-27, nothing moved (`aerial-check-france-10.md`) |
| 3 | Chamonix: Grands Montets (`les-grands-montets`) | done 2026-12-27, nothing moved (`aerial-check-france-10.md`) |
| 4 | Les Deux Alpes (`les-deux-alpes`) | done 2026-12-27, nothing moved (`aerial-check-france-10.md`) |
| 5 | La Clusaz (`la-clusaz`) | done 2026-12-27, nothing moved (`aerial-check-france-10.md`) |
| 6 | Val Cenis (`val-cenis`) | done 2026-12-27, nothing moved (`aerial-check-france-10.md`) |
| 7 | Montgenèvre (`montgenevre`) | done 2026-12-27, nothing moved (`aerial-check-france-10.md`) |
| 8 | La Rosière (`la-rosiere`) | done 2026-12-27, nothing moved (`aerial-check-france-10.md`) |
| 9 | Arêches Beaufort (`areches-beaufort`) | done 2026-12-27, nothing moved (`aerial-check-france-11.md`) |
| 10 | Auron (`auron`) | done 2026-12-27, nothing moved (`aerial-check-france-11.md`) |
| 11 | Bonneval-sur-Arc (`bonneval-sur-arc`) | done 2026-12-27, nothing moved (`aerial-check-france-11.md`) |
| 12 | Font-Romeu Pyrénées 2000, Font-Romeu (`font-romeu-pyrenees-2000-font-romeu`) | done 2026-12-27, nothing moved (`aerial-check-france-11.md`) |
| 13 | Forêt Blanche : Vars/Risoul (`foret-blanche-vars-risoul`) | done 2026-12-27, nothing moved (`aerial-check-france-11.md`) |
| 14 | Galibier-Thabor (`galibier-thabor`) | done 2026-12-27, nothing moved (`aerial-check-france-11.md`) |
| 15 | Hirmentaz - Les Habères (`hirmentaz-les-haberes`) | done 2026-12-27, nothing moved (`aerial-check-france-11.md`) |
| 16 | Isola 2000 (`isola-2000`) | done 2026-12-27, nothing moved (`aerial-check-france-11.md`) |
| 17 | Le Sauze 1400 / Le Super-Sauze 1700 (`le-sauze-1400-le-super-sauze-1700`) | done 2026-12-27, nothing moved (`aerial-check-france-12.md`) |
| 18 | Les Angles, Els Angles (`les-angles-els-angles`) | done 2026-12-27, nothing moved (`aerial-check-france-12.md`) |
| 19 | Les Orres (`les-orres`) | done 2026-12-27, nothing moved (`aerial-check-france-12.md`) |
| 20 | Orcières Merlette (`orcieres-merlette`) | done 2026-12-27, nothing moved (`aerial-check-france-12.md`) |
| 21 | Peyragudes (`peyragudes`) | done 2026-12-27, nothing moved (`aerial-check-france-12.md`) |
| 22 | Pra-Loup 1600 (`pra-loup-1600`) | done 2026-12-27, nothing moved (`aerial-check-france-12.md`) |
| 23 | Praz de Lys Sommand (`praz-de-lys-sommand`) | done 2026-12-27, nothing moved (`aerial-check-france-12.md`) |
| 24 | Super Besse (`super-besse`) | done 2026-12-27, nothing moved (`aerial-check-france-12.md`) |

After them, also done on 2026-12-27 with nothing moved: the runs of Courchevel - Méribel and Val Thorens that had not been looked at (`aerial-check-1.md`), the 92 runs beside the strip on open ground in France groups 1 to 9 (`aerial-check-france-10.md`), and the 670 on their strip there with 297 more that are partly in trees (`aerial-check-france-strip.md`). Still not looked at on these maps: runs on open ground and pieces under 50 m, counted in each record.

## The order (first 60 still open)

| # | Mountain | Country | So far | Now |
| --- | --- | --- | --- | --- |
| 20 | Zermatt – Cervinia (`zermatt`) | Switzerland | not done | waits: photo host closed to us |
| 21 | Courchevel – Méribel (`courchevel-meribel`) | France | not done | done 2026-12-27, looked at in full, nothing moved (`aerial-check-1.md`) |
| 22 | Val Thorens (`val-thorens`) | France | not done | done 2026-12-27, looked at in full, nothing moved (`aerial-check-1.md`) |
| 28 | Kitzbühel (KitzSki) (`kitzski`) | Austria | not done | done 2026-12-27, nothing moved (`aerial-check-austria-4.md`) |
| 55 | Kirkwood Mountain (`kirkwood-mountain`) | USA | not done | waits: photo host closed to us |
| 56 | Sugar Bowl (`sugar-bowl`) | USA | shift only | waits: photo host closed to us |
| 61 | Aspen Mountain (`aspen-mountain`) | USA | not done | waits: photo host closed to us |
| 62 | Aspen Highlands (`aspen-highlands`) | USA | not done | waits: photo host closed to us |
| 63 | Saalbach Hinterglemm (`saalbach`) | Austria | shift only | done 2026-12-27, nothing moved (`aerial-check-austria-4.md`) |
| 64 | SkiWelt (`skiwelt`) | Austria | shift only | done 2026-12-27, nothing moved (`aerial-check-austria-4.md`) |
| 65 | La Plagne (`la-plagne`) | France | shift only | done 2026-12-27, nothing moved (`aerial-check-france-1.md`) |
| 66 | Les Arcs (`les-arcs`) | France | shift only | done 2026-12-27, nothing moved (`aerial-check-france-1.md`) |
| 67 | Alpe d'Huez (`alpe-d-huez-grand-domaine`) | France | shift only | done 2026-12-27, nothing moved (`aerial-check-france-1.md`) |
| 70 | Sölden (`solden`) | Austria | shift only | done 2026-12-27, nothing moved (`aerial-check-austria-4.md`) |
| 71 | Mt. Hood Meadows (`mt-hood-meadows`) | USA | shift only | waits: photo host closed to us |
| 72 | Whitefish Mountain (`whitefish-mountain`) | USA | shift only | waits: photo host closed to us |
| 73 | Powder Mountain (`powder-mountain`) | USA | shift only | waits: photo host closed to us |
| 79 | Espace Diamant (`espace-diamant`) | France | shift only | done 2026-12-27, nothing moved (`aerial-check-france-1.md`) |
| 81 | Les Sybelles (`les-sybelles`) | France | shift only | done 2026-12-27, nothing moved (`aerial-check-france-1.md`) |
| 82 | Le Grand Massif (`le-grand-massif`) | France | shift only | done 2026-12-27, nothing moved (`aerial-check-france-1.md`) |
| 83 | Serre-Chevalier (`serre-chevalier`) | France | shift only | done 2026-12-27, nothing moved (`aerial-check-france-1.md`) |
| 84 | Arosa Lenzerheide (`arosa-lenzerheide`) | Switzerland | shift only | waits: photo host closed to us |
| 85 | Le Grand Domaine (`le-grand-domaine`) | France | shift only | done 2026-12-27, nothing moved (`aerial-check-france-1.md`) |
| 122 | Wolf Creek (`wolf-creek`) | USA | not done | waits: photo host closed to us |
| 130 | Domaine skiable Valberg (`valberg`) | France | not done | done 2026-12-27, nothing moved (`aerial-check-france-2.md`) |
| 132 | Nassfeld, Mokrine (`nassfeld-mokrine`) | Austria | not done | done 2026-12-27, one line moved (`aerial-check-austria-3.md`) |
| 135 | Bad Kleinkirchheim (`bad-kleinkirchheim`) | Austria | not done | done 2026-12-27, nothing moved (`aerial-check-austria-1.md`) |
| 143 | Le Grand-Bornand (`le-grand-bornand`) | France | not done | done 2026-12-27, nothing moved (`aerial-check-france-2.md`) |
| 163 | Chamrousse (`chamrousse-isere-13e89a`) | France | shift only | done 2026-12-27, nothing moved (`aerial-check-france-2.md`) |
| 167 | Les 7 Laux (`les-7-laux`) | France | shift only | done 2026-12-27, nothing moved (`aerial-check-france-2.md`) |
| 168 | Skiregion Dachstein West (`skiregion-dachstein-west`) | Austria | not done | done 2026-12-27, nothing moved (`aerial-check-austria-1.md`) |
| 184 | Le Lioran (`le-lioran`) | France | not done | done 2026-12-27, nothing moved (`aerial-check-france-2.md`) |
| 216 | Hintertuxer Gletscher (`hintertuxer-gletscher`) | Austria | not done | done 2026-12-27, nothing moved (`aerial-check-austria-1.md`) |
| 220 | Lost Trail (`lost-trail`) | USA | not done | waits: photo host closed to us |
| 222 | Boyne Mountain (`boyne-mountain`) | USA | shift only | waits: photo host closed to us |
| 224 | Saint-Luc - Chandolin (`saint-luc-chandolin`) | Switzerland | not done | waits: photo host closed to us |
| 225 | White Pass (`white-pass`) | USA | not done | waits: photo host closed to us |
| 226 | Eldora (`eldora`) | USA | not done | waits: photo host closed to us |
| 227 | Hakuba Happo One (`hakuba-happo-one`) | Japan | not done | done 2026-12-27, one run moved (`aerial-check-japan-1.md`) |
| 228 | Katschberg-Aineck (`katschberg-aineck`) | Austria | not done | done 2026-12-27, nothing moved (`aerial-check-austria-1.md`) |
| 231 | Seven Springs Mountain (`seven-springs-mountain`) | USA | not done | waits: photo host closed to us |
| 235 | Engelberg Titlis (`engelberg-titlis`) | Switzerland | not done | waits: photo host closed to us |
| 241 | Timberline Lodge (`timberline-lodge`) | USA | not done | waits: photo host closed to us |
| 257 | Mürren/Schilthorn (`murren-schilthorn`) | Switzerland | not done | waits: photo host closed to us |
| 262 | Blue Mountain (`blue-mountain-pennsylvania`) | USA | shift only | waits: photo host closed to us |
| 265 | Pizol (`pizol`) | Switzerland | not done | waits: photo host closed to us |
| 267 | Schönried - Saanenmöser - Zweisimmen - St. Stephan (`schonried-saanenmoser-zweisimmen-st-step`) | Switzerland | not done | waits: photo host closed to us |
| 269 | Cascade Mountain (`cascade-mountain`) | USA | not done | waits: photo host closed to us |
| 270 | Granite Peak (`granite-peak`) | USA | not done | waits: photo host closed to us |
| 272 | Mission Ridge (`mission-ridge`) | USA | not done | waits: photo host closed to us |
| 274 | Anzère (`anzere`) | Switzerland | not done | waits: photo host closed to us |
| 277 | Montana Snowbowl (`montana-snowbowl`) | USA | not done | waits: photo host closed to us |
| 279 | Red Lodge Mountain (`red-lodge-mountain`) | USA | not done | waits: photo host closed to us |
| 280 | Turracher Höhe (`turracher-hohe`) | Austria | not done | done 2026-12-27, nothing moved (`aerial-check-austria-2.md`) |
| 281 | Welch Village (`welch-village`) | USA | not done | waits: photo host closed to us |
| 283 | Ski Cooper (`cooper`) | USA | not done | waits: photo host closed to us |
| 284 | Skigebiet Hinterstoder (`hinterstoder`) | Austria | not done | done 2026-12-27, nothing moved (`aerial-check-austria-2.md`) |
| 286 | La Bresse - Hohneck (`la-bresse-hohneck`) | France | not done | done 2026-12-27, nothing moved (`aerial-check-france-2.md`) |
| 287 | Sandia Peak (`sandia-peak`) | USA | not done | waits: photo host closed to us |
| 288 | Superbagnères (`superbagneres`) | France | not done | done 2026-12-27, nothing moved (`aerial-check-france-2.md`) |
