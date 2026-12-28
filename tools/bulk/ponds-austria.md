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
| Mayrhofen | a join of 94 m over a stream, beside the bridge that the run Eggalm Waldabfahrt takes | open |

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
| Sölden | Das Central, Ötztaler Stube (same building) | from the west end of the southern bridge, 156 m. Depending on the lift, 15 minutes shorter to 26 minutes longer. A footbridge beside the hotel is on the photo but not on our map (row 1890); with it the long way would go |
| Sölden | Schmiedhofkapelle, the car park and the shop MPREIS above the gorge | no mapped route. No path of ours on their bank within 160 m |
| Hochzillertal | Achleitner, Getränke Kerschhaggl | no mapped route, as before: the road they were tied to did not lead to a lift |
| St. Johann | ARBÖ Prüfzentrum, Würth Hochenburger, Dreierlei, Rollin´ Art Manufaktur, Rollin´ Art Happy Place | no mapped route. Before, the way led through the river, for the last two over the railway as well |
| St. Johann | Lechnerhof, Schmidt's, Aufschnaiter | no mapped route, as before |

The walk at the foot of run 21a went 50 m through the river to the far bank. It now goes 53 m to the bridge.

Both routers, today's and v.1.3.0: 10,804 trips at Sölden, 9,112 at Hochzillertal, 1,300 at St. Johann; 0 lost, 0 with more ground above the skier's level, 0 over 5 minutes longer. `check_lost_runs`: 177, 174 and 60 runs, 0 lost. All three pass tests/resorts, tests/connections and tests/run-ends. Those trips go between lifts; the times in the table were counted for the places, from every lift bottom.

Left in Sölden: a straight walk of 156 m to Pension Zur alten Mühle that crosses a brook.
