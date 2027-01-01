# Runs and walks over water, Austria (2026-12-28, #837)

All 110 Austrian maps of today were searched for runs and links that lie over open water. Only aerial photos already on disk were used, no new one. A program marked smooth, water-coloured ground under the lines (2.4 million points; 66,769 of them without a photo). The marked places were then looked at by eye on overview pictures: 986 places on runs and links, and 438 on straight links for rivers. Ten finds and ten river places were enlarged.

**What this search can miss:** muddy or very small ponds, water in shadow, grey or brown rivers, and everything without a photo (more than a tenth of the points at Embergeralm, Niederau, Weißsee and Tannheim-Neunerköpfle).

## Runs

| Mountain | Run | What the photo shows | Result |
| --- | --- | --- | --- |
| Hahnenkamm | 3c (403079487) | snowmaking pond | already led round it |
| Hintertuxer Gletscher | 6 Schlegeis, black (4388485) | a lake of about 4,800 m² at the foot of the ice (photo 2025), at 2856,614 on our map | **open.** The resort's 2026/27 map shows this run on this side of the chair and no lake. Our terrain still has a hump of ice about 15 m high there, so it is older than the lake. Nothing shows on which side of the lake the run is prepared, or whether it goes over the frozen lake |
| Weißsee Gletscherwelt | unnamed red (209911903) | a small tarn of about 900 m², at 948,3310 | **open.** The resort's site did not give a readable robots.txt today, so its map was not opened again |

## Walking links

| Mountain | Link | Result |
| --- | --- | --- |
| Obertauern | two straight walks across the Grünwaldkopf lake, 193 m each, from the bottom of the Seekareckbahn to the Hochalmbahn and the Panoramabahn | taken out on a copy: `obertauern 82e5044c1508 f3e5ab930ec6`. The path round the shore takes over: no trip lost, at most 1.6 minutes longer |
| Wildkogel | a straight walk of 76 m through the Salzach, from the road to the bottom of Wennsergletscher I; no bridge on the photo | taken out on a copy: `wildkogel 9585e7bf163b d7a256fc06ff`. No trip between lifts changes. From the road on the other bank the app now finds no way, where it sent people through the river before |
| Hochzillertal | two places on the far bank of the Ziller, 94 and 149 m | taken out on a copy: `hochzillertal-hochfugen d5d561be275b 36f22daa934d`, see "Places across a river" |
| Sölden | 18 places in the village and beside the gorge, and the walk at the foot of run 21a | changed on a copy: `solden 7f242709cd3c 717bd60eeb16`, see "Places across a river" |
| St. Johann | eight places across the river or the railway, 109 to 147 m | taken out on a copy: `st-johann-in-tirol 6dfe00e7b247 d259a151f491`, see "Places across a river" |
| SkiWelt, Mayrhofen, Nassfeld | paths drawn up to about 10 m inside the shore of a reservoir | left: the path goes round the shore. No directions asked at Mayrhofen and Nassfeld used the piece; at SkiWelt the count did not finish |
| Mayrhofen | a join of 94 m over a stream, beside the bridge that the run Eggalm Waldabfahrt takes | looked at on the official map: the bridge is right beside it. Left |

**Why it happens.** `build_data.py` ties every place (hotel, shop, hut) to the nearest run or path within 160 m by a straight walk, and lift bottoms to each other within 220 m. It does not look whether a river, a gorge or a railway lies between, and our maps hold no rivers. So this can be on every map, not only in Austria.

Both copies: both routers, no trip lost, none with more ground above the skier's level, none over 5 minutes longer (6,160 trips at Obertauern, 3,444 at Wildkogel); no run lost; the three map suites pass. Nothing was tried on a real phone.

## Places across a river (three copies, same day)

The photo search had found 9 of these links. Grey river water and shade hid the rest, so every straight link of the three maps was read again on the official base map (basemap.at), which draws water and railways in their own colours: `tools/dev/link_crossings.py`. The river's printed name hides the water in places, so it reads five lines side by side. Every hit was then looked at on the photo.

**A place without any link does not go quiet.** For a place that has no point in the network the app walks up to 1,000 m in a straight line to the nearest path (`WALK_MAX` in `src/routing.js`), and that line goes through the river again. So on these copies a place without a way keeps its own point, with no walk from it, and the app answers "No mapped route". The general fix has to do the same.

**A tie to a path that leads nowhere is no help either.** Several paths in the middle of Sölden are not joined to anything. Places were tied only to paths that lead to the lifts.

| Mountain | Place | What a skier gets now |
| --- | --- | --- |
| Sölden | Raiffeisen, Bar Hannes, Napapijri, Optik Scharnagl, Die Alm, Intersport, Vaya | along the main street from the foot of 21a, 61 to 156 m; 1.3 to 1.7 minutes shorter than before |
| Sölden | Jati, Szenario, Sportriml | from the west end of the bridge beside them, 44 to 77 m; up to 0.6 minutes shorter |
| Sölden | Spar | from the path on its own bank further north, 72 m; 2 minutes longer |
| Sölden | Pizza-Kebap-House | from the street on its own bank, 45 m; 4 to 7 minutes shorter |
| Sölden | Haus Fontana | from the road on the east bank, 133 m; 5 minutes longer |
| Sölden | Das Central, Ötztaler Stube (same building) | from the west end of the southern bridge, 156 m. Depending on the lift, 15 minutes shorter to 26 minutes longer. Since then a footbridge beside the hotel was added on a second copy (`solden 17be8c7217fc 7f242709cd3c`), a walk of 130 m: up to 24 minutes shorter, never longer. The official map draws the bridge and the photo of 2023 shows it |
| Sölden | Schmiedhofkapelle, the car park and the shop MPREIS above the gorge | no mapped route. No path of ours on their bank within 160 m |
| Hochzillertal | Achleitner, Getränke Kerschhaggl | no mapped route, as before: the road they were tied to did not lead to a lift |
| St. Johann | ARBÖ Prüfzentrum, Würth Hochenburger, Dreierlei, Rollin´ Art Manufaktur, Rollin´ Art Happy Place | no mapped route. Before, the way led through the river, for the last two over the railway as well |
| St. Johann | Lechnerhof, Schmidt's, Aufschnaiter | no mapped route, as before |

The walk at the foot of run 21a went 50 m through the river to the far bank. It now goes 53 m to the bridge.

Both routers, today's and v.1.3.0: 10,804 trips at Sölden, 9,112 at Hochzillertal, 1,300 at St. Johann; 0 lost, 0 with more ground above the skier's level, 0 over 5 minutes longer. `check_lost_runs`: 177, 174 and 60 runs, 0 lost. All three pass tests/resorts, tests/connections and tests/run-ends. Those trips go between lifts; the times in the table were counted for the places, from every lift bottom.

Left in Sölden: a straight walk of 156 m to Pension Zur alten Mühle that crosses a brook.

## Every other Austrian map (2026-12-28)

`link_crossings.py` then read the straight links of 111 maps: the 110 above and Unterberg, which was missing from the list. After the search the build of every map was compared with the live one. All were current but Hagenberg, which had changed that day and was read again (no hit), and five maps where a copy from this page had gone live in between. 60 maps had a link over water or a railway. Every hit was looked at on the official map, some on the photo.

**When a link was changed:** it crosses a river, a gorge, a torrent, a lake, a railway or a motorway, and there is no bridge or the way over it is about 100 m or more longer than the straight line. A brook of a few metres, or a road or footbridge right beside the line, was left.

**How:** first a path of ours on the place's own bank within 160 m that leads to the lifts. If there is none, the streets and the bridge that the official map draws, up to about 300 m (two hotels in Gerlos and five shops in Eben are 320 to 350 m away). Otherwise the place has no way and the app says "No mapped route". No road was drawn from a photo. The lines along streets were read off the map by eye, to a few metres.

**Agreed on 2026-12-28 with the controlling session:** such lines are allowed for places, only along streets, paths and bridges that basemap.at itself draws, never over a motorway, a railway track or a private yard, up to 400 m, with source and date in the config (`street_lines_note`). The copies marked * have some, listed below the table. The official map does not say whether a street is private. The way to the six shops in Eben crosses the railway where the map draws the road over it.

| Copy (id, build, live build it was made from) | What a skier gets now, against before |
| --- | --- |
| `saalbach 6be890e95f35 1a53cfd3feb0` * | MPREIS by street and bridge, +1.4 minutes. A join over the river out; two walks led over their bridges (66 to 134 m, 37 to 55 m) |
| `mayrhofen-hippach 2bbc23dba529 ea9b2d781135` | Keilkeller Wasserfall, Zimmerhäuslmühle, Wasserfallrundweg and two barns: no mapped route |
| `kitzski 5f23535fac07 d75db2c90bef` * | by street and bridge: Plodarhaus, Pocherkapelle, Helene Dahlmeier, Beauty Artist, Waltraud, Heilmassage, Sparkasse +0.2 to +4.5, Siechenhaus +3.5. Skischule Kirchberg on its own bank, 5.9 shorter to 4.9 longer. No mapped route: Parkhotel, Sportpark (two points), Gästehaus Senoner, Select, Team Comp; hauptsache had none before |
| `planai-hochwurzen fb578b287c2d 4198dc9d5e08` * | by street and bridge: Wanke, Der kleine Laden, Felle, Talbachschenke, Untertal Ort, Landauerhof +0.6 to +4.8. Found now and not before: Irmer, Rohrmooser Schlössl. A walk between lifts goes round the reservoir (159 to 172 m) |
| `zillertal-arena eaf255b8c4b3 695286e2982b` * | Gästehaus Zillertal and Alpenhotel Tirolerhof over the footbridge, 0.2 to 2.5 shorter. Appart Sonnwend: no mapped route; Haus Josefine had none before. A join over a reservoir and one along a stream out |
| `st-anton-st-christoph-stuben 14f68a6d98f5 1db3b317746f` * | Harald Rofner and Kösslerhof by the Moserweg on their own side of the gorge, 12 to 42 shorter |
| `kaprun-kitzsteinhorn-maiskogel 36763847f90e 00ec0f508e8e` | Tischlerei Kogler on its own bank, +0.3. Figaro had no route before either |
| `hintertuxer-gletscher 753eb6da1ce9 bde5aa614208` | a join of 118 m along the Tuxbach out |
| `snow-space-salzburg 577b79d8d82c 9590fdf5d13a` | on their own bank: Sport 2000 3.6 to 9.8 shorter, police station Flachau 0.4 shorter to 7.9 longer |
| `zauchensee-flachauwinkl 94d9c60ee484 f600519d183e` | power station Pleißling and workshop Mussbacher, reached on foot across the Tauern motorway before: no mapped route |
| `skiregion-dachstein-west 1e08f7262df8 196e0ecaf6d1` * | Autohaus Schwaighofer +0.8, Skaterpark 0.2 shorter, by the bridge. Seestüberl had no route before either |
| `groarltal-dorfgastein 6e86061de7ae 0c9a2e8385f6` * | Speiswerk +2.6 and Almsommer +1.7 by the road bridge. Musikpavillon on its own bank, 7 shorter to 0.2 longer |
| `kals-matrei 296d9d098b2d 6b9c6f0a0359` | a walk from a path to a run goes over the bridge, 55 to 108 m |
| `rifflsee 6ae86d50d5b6 ed0a703bd190` | a walk of 42 m through a torrent out |
| `vent 548908aa7fe0 be9f7f795205` | two joins over the Venter Ache out; the bridge path beside them takes over |
| `sillian-hochpustertal 453b73e0f66c 8955adcf6e47` * | Gasthof Sprenger along the street on its own bank: found now and not before |
| `graukogel 5a180874c9b8 40333eb890e0` * | Hotel Echo found now and not before; Sonnenwende +1.0 |
| `filzmoos-neuberg 845a0ee33a2c 4b045bae9fb7` | Raiffeisenbank and Tischlerei Kirchgasser on their own bank, 0.4 to 0.5 shorter |
| `feuerkogel bb122b650d35 6362cad4332c` * | Steinwendkapelle +0.9 |
| `kristberg-silbertal 40ddffed2990 8ad3a4fad543` * | Gemsli by the bridge, 0.5 shorter |
| `monte-popolo-eben-im-pongau 18108ddba7de 5d25d40a2b66` * | six shops by the street over the railway, +1.7 to +3.2 |

Lines along streets and bridges, in metres:

| Map | To places | Walks between runs, paths or lifts, bent over a bridge or round a shore |
| --- | --- | --- |
| `saalbach` | MPREIS 198 | 134, 55 |
| `kitzski` | Plodarhaus 190, Pocherkapelle 195, Helene Dahlmeier-adelsberger 214, Beauty Artist 249, Waltraud 258, Heilmassagepraxis Monika Ober 208, Sparkasse der Stadt Kitzbühel 77, Ehem. Siechenhaus 292 | none |
| `planai-hochwurzen` | A.Wanke Fleisch&Wurst 271, Der kleine Laden 229, Felle 192, Talbachschenke 190, Untertal Ort 155, Landauerhof 271 | 172 |
| `zillertal-arena` | Gästehaus Zillertal 346, Alpenhotel Tirolerhof 331 | none |
| `st-anton-st-christoph-stuben` | Harald Rofner 175, Kösslerhof 131 | none |
| `solden` | Das Central 130 | none |
| `skiregion-dachstein-west` | Autohaus Schwaighofer 104, Skaterpark 119 | none |
| `groarltal-dorfgastein` | Speiswerk 201, Almsommer exklusice Trachtenmode 178 | none |
| `kals-matrei` | none | 108 |
| `sillian-hochpustertal` | Gasthof Sprenger 151 | none |
| `graukogel` | Hotel Echo 212, Sonnenwende 51 | none |
| `feuerkogel` | Steinwendkapelle 99 | none |
| `kristberg-silbertal` | Gemsli 222 | none |
| `monte-popolo-eben-im-pongau` | Bäckerei Café Eder 276, Creativ Wohnen 344, Würth Hochenburger Baumarkt 322, olina Küchen Eben im Pongau Anton Mühlthaler 329, Würth Hochenburger Baustoffe 335, Fliesenhandel 334 | none |

The four walks in the last column are not to places. They were there before, straight through the water, and now take the bridge or the shore. The controller agreed on 2026-12-28 to keep them: a link between lifts is bent round the water, not removed.

Checks on all of these and on the second copy of Sölden: both routers, today's and v.1.3.0, 0 trips lost, 0 with more ground above the skier's level, 0 over 5 minutes longer; `check_lost_runs` 0 lost; tests/resorts, tests/connections and tests/run-ends pass. Those trips go between lifts; the times in the table were counted for the places, from every lift bottom. Nothing was tried on a real phone.

**Motorways.** The power station at Zauchensee was found over a stream, but the motorway between was the real trouble. So the tool now looks for motorways as well, and all 111 maps were read again. Three have hits: Zauchensee (above); Bergeralm, where the Brenner motorway is a viaduct and the runs pass under it (left); and Sonnenkopf, a chapel across the S16 that had no route before (left). A printed road sign can hide a motorway.

**Left without a copy:** Kappl (Café Hubertus, Straßenmeisterei), Kleinarl (two places) and Sillian (three places) had no route before either. Juwel Alpbachtal: Kupferhäusl and Zinnhäusl lie across the Alpbach with no path of ours on their bank; they are changed with the next copy of that map. At St. Anton a walk of 123 m goes through forest between two runs beside the Rosanna (at 8618,4875); a run's own bridge is right there, but whether people walk through that forest is open.
