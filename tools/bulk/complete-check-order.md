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
| USA | 117 | 216 |
| Switzerland | 7 | 86 |
| France | 27 | 76 |
| Austria | 110: 108 by eye, 2 partly by eye | 1 |
| Japan | 71, and 2 "edges only" | 64 |

"Edges only": Madarao (`madarao-kogen-mountain`), **edges only, photo older than the runs** (`aerial-check-japan-1.md`). It is not counted as done: the middle waits for a newer photo. Pippu (`pippu-slopes-pippu-sukijo`), **edges only, photo older than the runs** (`aerial-check-japan-3.md`): the photo of its east half is older than the 6th lift and its runs.

**Austria, "done" since 2026-12-27:** every run with forest beside it was looked at by eye. The mountains that only the program had compared have all been looked at since (`aerial-check-austria-5.md`, `aerial-check-austria-6.md`). Group 7, also nothing moved: Hauser Kaibling, Gargellen, Goldeck, Raurisertal, Hochzeiger, Lermoos-Grubigstein (`aerial-check-austria-7.md`). Group 8, also nothing moved: Shuttleberg, Brandnertal, Hochficht, Kappl, Niederau, Spieljoch, Ehrwalder Alm (`aerial-check-austria-8.md`). Group 9, also nothing moved: Buchensteinwand, Riesneralm, Weinebene, Bergeralm, Golm, Feuerkogel, Bergbahnen Werfenweng (`aerial-check-austria-9.md`). Group 10, also nothing moved: Brunnalm / St. Jakob, Großeck-Speiereck, Fageralm, Galtür, Rifflsee, Filzmoos-Neuberg, Radstadt - Altenmarkt (`aerial-check-austria-10.md`). Group 11, also nothing moved: Lackenhof am Ötscher, Fanningberg, Glungezer, Hochkössen, Patscherkofel, Galsterberg, Sillian (`aerial-check-austria-11.md`). Group 12: Biberwier-Marienberg, Fendels (one line moved), Schetteregg, Niederalpl, Tannheim-Neunerköpfle, Rieseralm, Weißsee Gletscherwelt, and one piece of a line at Glungezer from group 11 (`aerial-check-austria-12.md`). Unterberg is left out while the owner decides whether it comes off the list (row 1114); it still counts as open here. Group 13: Gerlosstein, Rangger Köpfl, Füssener Jöchle, Ifen (one line moved), Pitztaler Gletscher, Ankogel, Hoch-Imst, and two forest road runs of group 11 measured again and moved, at Hochkössen and Sillian (`aerial-check-austria-13.md`). Group 14: Reith im Alpbachtal, Serlesbahnen, Zöblen (two lines moved), Monte Popolo, Postalm, Emberger Alm, Mönichkirchen (one line moved) (`aerial-check-austria-14.md`). Graukogel comes at the end of the Austrian list, because it does not run this winter. Group 15: Hochlitten, Sonntag-Stein, Zinkenlifte, Kristberg, Vent, Hahnenkamm (one line led round a pond), Raggal (`aerial-check-austria-15.md`). Group 16, the last: Grollerkopf / Übersaxen, Hagenberg (one line moved), Schuttannen, Heutal, Graukogel (two lines moved) (`aerial-check-austria-16.md`). Counted from the records on 2026-12-28: 111 Austrian mountains are live, 110 are recorded, **1 is still open:** Unterberg (`unterberg`), which is closed and waits for the owner. **Partly by eye:** Ischgl (its Swiss side has no photo we may use); Steinplatte-Winklmoosalm (German side: needs the Bavarian photos).

Japan, looked at by eye afterwards (2026-12-27): Niseko, Zao and Nozawa are among the 51, but their records showed only what the program had measured. Every run there has now been looked at (`aerial-check-japan-look.md`). Gala, Iwatake and Kamui, first seen mostly on overview squares, have been looked at run by run (`aerial-check-japan-2.md`). Group 6 so far: Katashina Kogen and Kawaba, and Geto again, whose whole map was moved (`aerial-check-japan-7.md`); Itoigawa and Kashimayari, and Yabuhara again (`aerial-check-japan-8.md`); Oze Tokura, Yuzawa Park and Takasu (`aerial-check-japan-9.md`); 2in1 Shirakaba, Hakuba 47, IOX-AROSA and Muikamachi Hakkaisan (`aerial-check-japan-10.md`); Palcall, Chateraise Koumi, Edelweiss and Hakusan Seymour (`aerial-check-japan-11.md`); Hida Nagareha, Yamaboku, Aizu Kogen Takahata, Hakuba Sanosaka and Togari Onsen (`aerial-check-japan-12.md`).

**USA, Switzerland and Japan counted again on 2026-12-28**, from the 333, 93 and 137 mountains in `public/data/index.json`; the first count had missed some. Every open id stands at the end of this file. Recorded means: the freshness record has an aerial date, or the mountain's row says what the photo showed for its runs. A test of the whole map's offset alone is not enough (Saas-Fee, Boyne Mountain, Okemo, Butternut and Wildcat are open for that reason, among others). The American and Swiss records are older than the rule "every run with forest beside it by eye", so they are not "done" in that sense. Nine American ones (Attitash, Bolton Valley, Bretton Woods, Cannon, Hunter, Loon, Mohawk, Ragged, Whitecap) were made while the whole map stood beside its runs (`us-map-shifts.md`): look at those again first when photos are allowed.

The other counts were read by a program from the checklist, the priority table and the freshness records; read a mountain's own row before you start on it. Left out: Tignes - Val d'Isère (another session has it) and 22 mountains from M to Z with no ratings file on main yet (another session is on them).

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
| 231 | Seven Springs Mountain (`seven-springs-mountain`) | USA | runs compared by the program | recorded in the checklist; not looked at run by run |
| 235 | Engelberg Titlis (`engelberg-titlis`) | Switzerland | not done | waits: photo host closed to us |
| 241 | Timberline Lodge (`timberline-lodge`) | USA | not done | waits: photo host closed to us |
| 257 | Mürren/Schilthorn (`murren-schilthorn`) | Switzerland | not done | waits: photo host closed to us |
| 262 | Blue Mountain (`blue-mountain-pennsylvania`) | USA | runs compared by the program | recorded in the checklist; not looked at run by run |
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

## Every mountain still open (counted 2026-12-28)

In the order runs + 3 x lifts, with the numbers of the index.

### Japan: 64

| Order | Mountain | Runs | Lifts |
| --- | --- | --- | --- |
| 1 | Kurumayama Kogen SKYPARK (`skypark-kurumayama-kogen-skypark`) | 7 | 5 |
| 2 | Mount Racey (`mount-racey`) | 15 | 2 |
| 3 | Asarigawa Onsen (`asarigawa-onsen`) | 9 | 4 |
| 4 | Minakami Kogen (`minakami-kogen`) | 9 | 4 |
| 5 | Miyagi Zao Shiroishi (`miyagi-zao-shiroishi`) | 9 | 4 |
| 6 | Kitashiga Komaruyama Ski Resort (`kitashiga-komaruyama-kitashiga-komaruyam`) | 6 | 5 |
| 7 | Okutadami Maruyama (`okutadami-maruyama`) | 6 | 5 |
| 8 | Washigatake (`washigatake`) | 6 | 5 |
| 9 | Jiigatake Snow (`jiigatake-snow`) | 5 | 5 |
| 10 | NASPA Ski Garden (`naspa-garden-nasupa-suki-gaden`) | 2 | 6 |
| 11 | Jeunesse Kurikoma (`jeunesse-kurikoma`) | 10 | 3 |
| 12 | Megahiraonsen Megahira (`megahiraonsen-megahira`) | 10 | 3 |
| 13 | Kuzuryu (`kuzuryu`) | 7 | 4 |
| 14 | Norn Minakami (`norn-minakami`) | 7 | 4 |
| 15 | SAM Hakusan Ichirino (`sam-hakusan-ichirino`) | 7 | 4 |
| 16 | Takamine Mountain Park (`takamine-mountain-park`) | 7 | 4 |
| 17 | Hachimantai Resort Shimokura Ski area (`hachimantai-shimokura`) | 9 | 3 |
| 18 | Hachimantai Resort Panorama Ski Are (`hachimantai-panorama-are`) | 6 | 4 |
| 19 | Miyagi Zao Shichikashuku (`miyagi-zao-shichikashuku`) | 6 | 4 |
| 20 | Ojiro (`ojiro`) | 6 | 4 |
| 21 | Tambara Ski Park (`tambara-park`) | 0 | 6 |
| 22 | Tateyama Sanroku (`tateyama-sanroku`) | 0 | 6 |
| 23 | Hakodate Nanae Snowpark (`hakodate-nanae-snowpark`) | 8 | 3 |
| 24 | Hirugano Kogen (`hirugano-kogen`) | 8 | 3 |
| 25 | Miyagi Zao Sumikawasu Snow Park (`miyagi-zao-sumikawasu-snow-park`) | 8 | 3 |
| 26 | Sanlaiva (`sanlaiva`) | 8 | 3 |
| 27 | Ani (Mt. Moriyoshi) (`ani-mt-moriyoshi`) | 5 | 4 |
| 28 | Shiga Kogen Ichinose Family (`shiga-kogen-ichinose-family`) | 5 | 4 |
| 29 | Tengendai Kogen (`tengendai-kogen`) | 5 | 4 |
| 30 | Mt. T (`mt-t`) | 2 | 5 |
| 31 | IIZUNA HIGASHI KOGEN RESORT (`iizuna-higashi-kogen`) | 7 | 3 |
| 32 | Nayoro Piyashiri (`nayoro-piyashiri`) | 7 | 3 |
| 33 | Kyowa Snow Park (`kyowa-snow-park`) | 9 | 2 |
| 34 | Minenohara Kogen (`minenohara-kogen`) | 9 | 2 |
| 35 | Aizukogen Nango (`aizukogen-nango`) | 6 | 3 |
| 36 | Fu's snow area (`fu-s-snow`) | 6 | 3 |
| 37 | Koide (`koide`) | 6 | 3 |
| 38 | Amihari Onsen (`amihari-onsen`) | 0 | 5 |
| 39 | Mizuho Highland (`mizuho-highland`) | 0 | 5 |
| 40 | Okunakayamakogen (`okunakayamakogen`) | 0 | 5 |
| 41 | Wakasa Hyonosen Ski Resort (`wakasa-hyonosen-wakasa-hyonosen-suki-ba`) | 0 | 5 |
| 42 | Charmant Hiuchi Snow (`charmant-hiuchi-snow`) | 8 | 2 |
| 43 | Adatara Kogen (`adatara-kogen`) | 5 | 3 |
| 44 | Osa (`osa`) | 5 | 3 |
| 45 | Shirakaba Kogen Kokusai Ski (`shirakaba-kogen-kokusai`) | 2 | 4 |
| 46 | Shiga Kogen Nishidateyama (`shiga-kogen-nishidateyama`) | 4 | 3 |
| 47 | Greenpia Onuma (`greenpia-onuma`) | 6 | 2 |
| 48 | Minowa (`minowa`) | 6 | 2 |
| 49 | Snowcruse ONZE (`snowcruse-onze`) | 6 | 2 |
| 50 | Yawata Highland 191 (`191-yawata-highland-191`) | 0 | 4 |
| 51 | Katashina Ogna Hotaka Snow (`katashina-ogna-hotaka-snow`) | 0 | 4 |
| 52 | Shinshu-Matsumoto Nomugitoge (`shinshu-matsumoto-nomugitoge`) | 0 | 4 |
| 53 | Fukui Izumi (`fukui-izumi`) | 5 | 2 |
| 54 | Minami Furano (`minami-furano`) | 5 | 2 |
| 55 | New Greenpia Tsunan (`new-greenpia-tsunan`) | 5 | 2 |
| 56 | Shiga Kogen Terakoya (`shiga-kogen-terakoya`) | 4 | 2 |
| 57 | Imajo 365 (`365-imajo-365`) | 3 | 2 |
| 58 | Owani Onsen Ski Resort International Area (`owani-onsen-international`) | 0 | 3 |
| 59 | Shirakabako Royal Hill (`shirakabako-royal-hill`) | 0 | 3 |
| 60 | WINGHILLS Shiratori (`winghills-shiratori`) | 0 | 3 |

Left out for now, at the very end (closed; the owner decides whether they stay in the app):

| Order | Mountain | Runs | Lifts |
| --- | --- | --- | --- |
| 61 | Grand Sunpia Inawashiro (`grand-sunpia-inawashiro`) | 10 | 4 |
| 62 | Geihoku Kokusai (`geihoku-kokusai`) | 0 | 6 |
| 63 | Hida Funayama Snow Resort Arkopia (`hida-funayama-snow-arkopia`) | 0 | 4 |
| 64 | Echo Valley (`echo-valley-nagano-prefecture`) | 0 | 7 |

### USA: 216

All wait: photo host closed to us.

`wolf-creek`, `okemo`, `powder-mountain`, `mt-hood-meadows`, `whitefish-mountain`, `northstar-at-tahoe`, `aspen-mountain`, `sugar-bowl`, `aspen-highlands`, `kirkwood-mountain`, `lost-trail`, `boyne-mountain`, `white-pass`, `eldora`, `timberline-lodge`, `cascade-mountain`, `granite-peak`, `mission-ridge`, `crystal-mountain-michigan`, `montana-snowbowl`, `red-lodge-mountain`, `welch-village`, `cooper`, `sandia-peak`, `boyne-highlands`, `nub-s-nob`, `snow-summit`, `arizona-snowbowl`, `china-peak-mountain`, `big-powderhorn-mountain`, `apache`, `mountain-high`, `pats-peak`, `wisp`, `catamount`, `mount-ashland`, `alpine-valley-wisconsin`, `mt-baker`, `beaver-mountain`, `tenney-mountain`, `powderhorn`, `kelly-canyon`, `wildcat-mountain`, `wilmot-mountain`, `berkshire-east`, `pajarito-mountain`, `pebble-creek`, `schuss-mountain`, `deer-mountain-village`, `giants-ridge`, `mt-holly-snowboard`, `bear-mountain`, `hoodoo`, `sipapu-and-summer`, `snow-king-mountain`, `snow-valley-mountain`, `mt-brighton`, `canaan-valley-west-virginia-231b2f`, `peek-n-peak`, `shawnee-mountain`, `winterplace`, `trollhaugen`, `cherry-peak`, `nashoba-valley`, `buck-hill`, `elk-mountain`, `hidden-valley-pennsylvania`, `wintergreen`, `brule`, `jackson-creek-summit`, `june-mountain`, `nordic-valley-wolf-mountain`, `snowy-range`, `swain-snowboard`, `antelope-butte`, `pine-knob-snowboard`, `timber-ridge`, `alpental`, `bluewood`, `eaglecrest`, `massanutten`, `willamette-pass`, `bittersweet`, `boreal-mountain`, `butternut`, `diamond-peak`, `mad-river-mountain`, `snow-ridge`, `teton-pass`, `mount-kato`, `pine-mountain-hill`, `showdown`, `whaleback-mountain`, `whitetail`, `blue-knob`, `wild-mountain`, `chestnut-mountain`, `devil-s-head`, `liberty-mountain`, `roundtop-mountain`, `bradford`, `christie-mountain`, `jack-frost-mountain`, `pomerelle-mountain`, `sugar-mountain`, `caberfae-peaks`, `mont-ripley`, `crotched-mountain-ride`, `montage-mountain`, `alpine-valley-michigan`, `mt-baldy`, `bear-creek-mountain-slopes`, `labrador-mountain`, `sunburst`, `sundown-mountain`, `hidden-valley-missouri`, `spirit-mountain`, `sun-valley-dollar-mountain`, `the-mountain-top-at-grand-geneva-spa`, `brandywine`, `buena-vista`, `holiday-mountain-new-york`, `hyland-hills`, `nordic-mountain`, `snow-trails`, `song-mountain`, `timberline-mountain`, `big-bear`, `mccauley-mountain`, `pine-creek`, `sky-tavern`, `steeplechase-snowboard`, `thunder-ridge`, `white-pine`, `big-boulder`, `blacktail-mountain`, `mt-la-crosse`, `royal-mountain`, `soda-springs`, `treetops-sylvan`, `tyrol-basin-and-snowboard`, `beech-mountain`, `campgaw-mountain`, `hatley-pointe`, `king-pine`, `norway-mountain`, `paoli-peaks`, `ski-sundown`, `tahoe-donner-downhill`, `black-river-basin`, `cannonsburg`, `detroit-mountain`, `lost-valley`, `powder-ridge-minnesota`, `bruce-mound-winter-sports`, `huff-hills`, `mount-lemmon-valley`, `mount-peter`, `snow-creek`, `porcupine-mountains-winter-sports-comple`, `andes-tower-hills`, `appalachian-mountain`, `boston-mills`, `saskadena-six`, `swiss-valley-lodge`, `veterans-memorial`, `woods-valley`, `arctic-valley`, `brantling-slopes`, `bryce`, `hickory-center`, `laurel-mountain`, `tussey-mountain`, `willard-mountain`, `bald-mountain`, `cockaigne`, `granite-gorge`, `howelson-hill`, `mount-pleasant-of-edinboro`, `mulligan-s-hollow`, `the-homestead`, `titcomb-mountain`, `badger-pass`, `blue-hills`, `alpine-valley-ohio`, `crystal-ridge-rock-snowpark`, `paul-bunyan`, `coffee-mill`, `hillberg`, `loup-loup-bowl`, `maple-ridge`, `mcintyre`, `northeast-slopes`, `sawmill-family`, `snowland`, `mount-gull`, `spring-mountain`, `quechee`, `utah-olympic-park`, `ward`, `yawgoo-valley`, `echo-valley-washington`, `loveland-valley`, `mont-du-lac`, `mount-zion`, `snow-snake`, `spruce-mountain-slope`, `woodward`, `christmas-mountain`, `dry-hill`, `hilltop`, `ausblick-hill`, `little-hill`, `rotarun`, `victor-constant`, `fox-hill`

### Switzerland: 86

All wait: photo host closed to us.

`arosa-lenzerheide`, `saas-fee`, `saint-luc-chandolin`, `engelberg-titlis`, `murren-schilthorn`, `pizol`, `schonried-saanenmoser-zweisimmen-st-step`, `anzere`, `corvatsch-furtschellas`, `grindelwald-first`, `sorenberg`, `scuol-motta-naluns`, `jakobshorn`, `bergbahnen-disentis`, `grachen`, `savognin`, `meiringen-hasliberg`, `elsigenalp`, `burchen-torbel`, `vercorin`, `madrisa`, `stoos`, `gstaad-saanen-rougemont`, `betelberg`, `leukerbad-torrent`, `airolo-pescium`, `wildhaus`, `elm`, `ovronnaz`, `bugnenets-savagnieres`, `leysin`, `rinerhorn`, `arolla`, `grusch-danusa`, `splugen-tambo`, `les-paccots`, `brunni-holzegg-rotenflue`, `zuoz`, `saas-grund`, `tschiertschen`, `confin-san-bernardino`, `les-pleiades`, `nara`, `ebenalp-horn`, `bellwald`, `jaun-gastlosen-bergbahnen`, `nax-mont-noble`, `saas-almagell-furggstalden-heidbodme`, `la-berra`, `la-fouly`, `schwarzsee`, `visperterminen`, `cari`, `hochwang`, `jeizinen`, `wispile-gstaad`, `axalp`, `les-marecottes`, `vicheres-bavon`, `wiriehorn`, `wolzenalp`, `adelboden-tschentenalp`, `rosswald`, `saint-cergue`, `brunni-haggenegg`, `charmey`, `kandersteg`, `vals`, `la-forclaz`, `oberholz-farner`, `san-bernadino-pian-cales`, `skilift-oberiberg`, `marbachegg`, `rothwald`, `aeschiallmend`, `gantrisch-gurnigel`, `kiental`, `hohwald-beatenberg`, `amden-arvenbuel`, `avers`, `degersheim`, `fideriser-heuberge`, `rathvel`, `saint-george`, `jaunpass`, `sarn-heinzenberg`
