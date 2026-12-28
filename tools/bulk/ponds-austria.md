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
| Hochzillertal | two places on the far bank of the Ziller, 94 and 149 m | open, see below |
| Sölden | at least three places at the river in the village (66, 80 and 90 m), and at least two over a gorge (144 and 149 m) | open, see below |
| St. Johann | places on the far bank of the river, 109 and 147 m; the second also crosses the railway | open, see below |
| SkiWelt, Mayrhofen, Nassfeld | paths drawn up to about 10 m inside the shore of a reservoir | left: the path goes round the shore. No directions asked at Mayrhofen and Nassfeld used the piece; at SkiWelt the count did not finish |
| Mayrhofen | a join of 94 m over a stream, beside the bridge that the run Eggalm Waldabfahrt takes | open |

**Why it happens.** `build_data.py` ties every place (hotel, shop, hut) to the nearest run or path within 160 m by a straight walk, and lift bottoms to each other within 220 m. It does not look whether a river, a gorge or a railway lies between, and our maps hold no rivers. So this can be on every map, not only in Austria.

Both copies: both routers, no trip lost, none with more ground above the skier's level, none over 5 minutes longer (6,160 trips at Obertauern, 3,444 at Wildkogel); no run lost; the three map suites pass. Nothing was tried on a real phone.
