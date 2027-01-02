# Aerial photo check, Switzerland, part 2 (from 2027-01-01, #837)

Findings, and from 2027-01-02 on also moved lines. Every map was pulled fresh, and its build compared with live, before the photos were looked at. Photo: swisstopo SWISSIMAGE from wms.geo.admin.ch, one picture at a time with 2 seconds between them (why this host may be used: part 1). Positions were read by eye off the grid of `tools/dev/map_picture.py`. Steepness, climb and trips were not part of this check.

"Needed" is every square of 1 km with a shown run below the tree line given. The open ground above it was not looked at, and neither were the lift ends there.

| Mountain | Live build | Tree line used | Squares needed / opened | Lift ends inside those squares | Enlarged pictures opened |
| --- | --- | --- | --- | --- | --- |
| Andermatt-Sedrun (`skiarena-andermatt-sedrun`) | d11840153a9d | 2,050 m | 12 / 12 | 21 of 34 | 0 |
| Obersaxen (`obersaxen`) | 926ef38a1552 | 2,050 m | 43 / 43 | 37 of 38 | 2 |
| Saint-Luc/Chandolin (`saint-luc-chandolin`) | af5bdfc4bc04 | 2,250 m | 13 / 13 | 15 of 32 | 3 |
| Anzère (`anzere`) | e21b388374e3 | 2,250 m | 14 / 14 | 26 of 26 | 1 |
| Pizol (`pizol`) | 4ca72e274bac | 2,250 m | 21 / 21 | 27 of 28 | 2 |
| Saas-Fee (`saas-fee`) | 8370088681a7 | 2,250 m | 9 / 9 | 28 of 54 | 1 |
| Schönried/Saanenmöser/Zweisimmen (`schonried-saanenmoser-zweisimmen-st-step`) | f1fae664b150 | 2,000 m | 27 / 27 | 32 of 32 | 2 |
| Bürchen-Törbel (`burchen-torbel`) | 946ac9cb6e61 | 2,250 m | 7 / 7 | 13 of 14 | 1 |
| Grindelwald First (`grindelwald-first`) | c9503c379a19 | 2,250 m | 17 / 17 | 19 of 26 | 1 |
| Disentis (`bergbahnen-disentis`) | c65fccb0a78c | 2,000 m | 12 / 12 | 14 of 24 | 2 |
| Brigels-Waltensburg-Andiast (`brigels-waltensburg-andiast-brigels-walt`) | bd005e6ad8af | 2,050 m | 13 / 13 | 18 of 22 | 0 |
| Scuol Motta Naluns (`scuol-motta-naluns`) | afb7fafe2170 | 2,050 m | 17 / 17 | 17 of 26 | 0 |
| Corvatsch-Furtschellas (`corvatsch-furtschellas`) | a6e99367d3a3 | 2,300 m | 12 / 12 | 11 of 30 | 2 |
| Mürren/Schilthorn (`murren-schilthorn`) | 2a9ed16e2e29 | 2,100 m | 14 / 14 | 29 of 38 | 2 |
| Engelberg Titlis (`engelberg-titlis`) | bbb8cb77834c | 2,000 m | 16 / 16 | 30 of 42 | 2 |
| Leukerbad (`leukerbad-torrent`) | 2a731b3bb7f8 | 2,300 m | 10 / 10 | 13 of 16 | 0 |
| Sörenberg (`sorenberg`) | 8b184ae385f6 | 1,900 m | 16 / 16 | 29 of 32 | 2 |
| Airolo Pesciüm (`airolo-pescium`) | 0cbcb2f20328 | 2,200 m | 9 / 9 | 16 of 16 | 0 |
| Elsigenalp (`elsigenalp`) | 08a5524032fb | 2,100 m | 12 / 12 | 21 of 22 | 5 |
| Savognin (`savognin`) | 44815bd16bfb | 2,200 m | 17 / 17 | 19 of 24 | 1 |
| Arolla (`arolla`) | 75d328b54534 | 2,300 m | 6 / 6 | 8 of 12 | 2 |
| Ovronnaz (`ovronnaz`) | dd9f5061af5e | 2,200 m | 7 / 7 | 13 of 14 | 1 |
| Gstaad-Saanen-Rougemont (`gstaad-saanen-rougemont`) | 99550baa4fd5 | 2,000 m | 22 / 22 | 20 of 20 | 11 |
| Melchsee-Frutt (`melchsee-frutt`) | 3c2588814f8e | 2,100 m | 15 / 15 | 28 of 28 | 3 |
| Rinerhorn (`rinerhorn`) | a2ec2695b184 | 2,100 m | 7 / 7 | 11 of 14 | 7 |
| Jakobshorn (`jakobshorn`) | aeac1c03d16c | 2,100 m | 14 / 14 | 24 of 34 | 4 |
| Splügen-Tambo (`splugen-tambo`) | d0a9e7c3ff5c | 2,050 m | 9 / 9 | 14 of 14 | 3 |
| Vercorin (`vercorin`) | 85a484fa01ac | 2,250 m | 9 / 9 | 20 of 24 | 7 |
| Betelberg (`betelberg`) | 698b8a361290 | 1,950 m | 10 / 10 | 20 of 20 | 4 |
| Elm (`elm`) | 080d675b60ae | 1,900 m | 9 / 9 | 15 of 16 | 4 |
| Tschiertschen (`tschiertschen`) | 460af2701ca0 | 2,050 m | 14 / 14 | 9 of 10 | 9 |
| Wildhaus (`wildhaus`) | 070deca87ada | 1,800 m | 19 / 19 | 13 of 18 | 7 |
| Bellwald (`bellwald`) | 8120d2a5773c | 2,250 m | 6 / 6 | 7 of 8 | 4 |
| Jaun (`jaun-gastlosen-bergbahnen`) | e38afb970e4f | 1,900 m | 5 / 5 | 8 of 8 | 3 |
| Madrisa (`madrisa`) | 1ed17c570398 | 2,050 m | 11 / 11 | 21 of 24 | 7 |
| La Fouly (`la-fouly`) | 0fa87c32dd7c | 2,150 m | 4 / 4 | 8 of 8 | 3 |
| Saas-Grund (`saas-grund`) | 9b00065d879e | 2,250 m | 7 / 7 | 5 of 12 | 4 |
| Grächen (`grachen`) | 7a006466c6e3 | 2,250 m | 7 / 7 | 25 of 30 | 3 |
| Visperterminen (`visperterminen`) | 9c26bc83b130 | 2,250 m | 8 / 8 | 8 of 8 | 8 |
| Zuoz (`zuoz`) | 04cdce213759 | 2,250 m | 7 / 7 | 14 of 14 | 0 |
| Carì (`cari`) | 4a7919c7a731 | 2,000 m | 4 / 4 | 5 of 8 | 2 |
| San Bernardino Confin (`confin-san-bernardino`) | 2659e6f22122 | 2,050 m | 2 / 2 | 7 of 12 | 3 |
| Nax Mont-Noble (`nax-mont-noble`) | a35f0b413999 | 2,200 m | 8 / 8 | 9 of 10 | 4 |
| Grüsch-Danusa (`grusch-danusa`) | c31bbbb72345 | 1,950 m | 11 / 11 | 18 of 18 | 5 |
| Hochwang (`hochwang`) | 12643cc2648c | 1,950 m | 7 / 7 | 7 of 8 | 3 |
| La Berra (`la-berra`) | 2f8b90d5b68f | 1,700 m | 7 / 7 | 10 of 10 | 3 |
| Schwarzsee (`schwarzsee`) | e2ca03570e62 | 1,800 m | 7 / 7 | 10 of 10 | 4 |
| Axalp (`axalp`) | cdb570c62ac9 | 1,850 m | 6 / 6 | 8 of 8 | 6 |
| Ebenalp-Horn (`ebenalp-horn`) | 8d4832c1bab0 | 1,750 m | 9 / 9 | 11 of 12 | 3 |
| Les Bugnenets-Savagnières (`bugnenets-savagnieres`) | 7bbf2c5b3e27 | every run | 7 / 7 | 20 of 20 | 5 |
| Les Marecottes (`les-marecottes`) | a4fc697f749b | 2,000 m | 6 / 6 | 8 of 8 | 5 |
| Les Pléiades (`les-pleiades`) | 487705334793 | none, every run | 5 / 5 | 14 of 14 | 4 |
| Rothwald (`rothwald`) | 076b8d2271dd | 2,200 m | 5 / 5 | 4 of 4 | 4 |
| Saas-Almagell (`saas-almagell-furggstalden-heidbodme`) | f4e0485eba18 | 2,250 m | 4 / 4 | 12 of 12 | 6 |
| Vichères-Bavon (`vicheres-bavon`) | 335b31e5f3e1 | 2,150 m | 7 / 7 | 8 of 8 | 0 |
| Wiriehorn (`wiriehorn`) | 40ed28ad75a1 | 1,850 m | 5 / 5 | 8 of 8 | 0 |
| La Forclaz (`la-forclaz`) | 1373ec21fb78 | 2,100 m | 4 / 4 | 6 of 6 | 7 |
| Les Paccots (`les-paccots`) | 2e863d1f061e | none, every run | 7 / 7 | 18 of 18 | 2 |
| Nara (`nara`) | 160ac5381e35 | 2,000 m | 10 / 10 | 14 of 14 | 9 |
| Oberholz-Farner (`oberholz-farner`) | a333bb1fb0a5 | 1,800 m | 3 / 3 | 6 of 6 | 2 |
| Stoos (`stoos`) | 6f2eb88c251d | 1,800 m | 8 / 8 | 25 of 28 | 6 |
| Wispile-Gstaad (`wispile-gstaad`) | 6810675b01a9 | 2,150 m | 6 / 6 | 10 of 10 | 5 |
| Brunni-Holzegg-Rotenflue (`brunni-holzegg-rotenflue`) | 7e731baa3bdb | 1,950 m | 14 / 14 | 18 of 18 | 18 |
| Charmey (`charmey`) | 662cbb4149f8 | 1,950 m | 9 / 9 | 8 of 8 | 15 |
| Gantrisch-Gurnigel (`gantrisch-gurnigel`) | 12730c8b0e6d | 1,900 m | 3 / 3 | 4 of 4 | 4 |
| Kiental (`kiental`) | 57275ea8a295 | 1,950 m | 4 / 4 | 4 of 4 | 8 |
| Meiringen-Hasliberg (`meiringen-hasliberg`) | 232288ca4873 | 2,100 m | 21 / 21 | 29 of 32 | 48 |
| Vals (`vals`) | a2a99ac77f1f | 2,150 m | 6 / 6 | 5 of 8 | 8 |
| Adelboden-Tschentenalp (`adelboden-tschentenalp`) | cfe7e69fd766 | 2,050 m | 4 / 4 | 7 of 10 | 6 |
| Jeizinen (`jeizinen`) | 7bc80f910acf | 2,250 m | 6 / 6 | 11 of 12 | 12 |
| Rosswald (`rosswald`) | 74980a9ed683 | 2,250 m | 5 / 5 | 8 of 10 | 6 |
| Saint-Cergue (`saint-cergue`) | dccff184b57b | 1,700 m | 3 / 3 | 10 of 10 | 10 |
| San Bernardino-Pian Cales (`san-bernadino-pian-cales`) | 8d54b225e7f3 | 2,150 m | 2 / 2 | 8 of 8 | 6 |
| Brunni-Haggenegg (`brunni-haggenegg`) | fb7e08bbfc9b | 1,900 m | 5 / 5 | 10 of 10 | 16 |
| Skilift Oberiberg (`skilift-oberiberg`) | 25259f67d935 | 1,850 m | 3 / 3 | 8 of 8 | 6 |
| Kandersteg (`kandersteg`) | 047ee2a7743c | 2,500 m | 3 / 3 | 11 of 12 | 8 |
| Marbachegg (`marbachegg`) | 1213bc75cc42 | 2,500 m | 5 / 5 | 8 of 8 | 12 |
| Aeschiallmend (`aeschiallmend`) | f0fca0cb506d | 2,500 m | 3 / 3 | 8 of 8 | 6 |
| Amden-Arvenbüel (`amden-arvenbuel`) | f13049f0e9dd | 2,500 m | 5 / 5 | 6 of 6 | 17 |
| Rathvel (`rathvel`) | 15e74c8ae2fc | 2,500 m | 4 / 4 | 6 of 6 | 6 |
| Saint-George (`saint-george`) | 30aa11c31338 | 2,500 m | 2 / 2 | 4 of 4 | 6 |
| Degersheim (`degersheim`) | ff837f118179 | 2,500 m | 2 / 2 | 6 of 6 | 6 |
| Hohwald-Beatenberg (`hohwald-beatenberg`) | e6e51b3e12f4 | 2,500 m | 4 / 4 | 6 of 6 | 8 |
| Jaunpass (`jaunpass`) | d1db6707d246 | 2,500 m | 4 / 4 | 4 of 4 | 6 |
| Sarn-Heinzenberg (`sarn-heinzenberg`) | 12eda7672e8b | 2,100 m | 10 / 10 | 4 of 4 | 21 |
| Fideriser Heuberge (`fideriser-heuberge`) | fb3e481aa037 | 2,250 m | 5 / 5 | 6 of 6 | 11 |
| Avers (`avers`) | e35b4e19ceb9 | 2,250 m | 5 / 5 | 5 of 6 | 6 |
| Leysin (`leysin`) | f393346126bb | 2,000 m | 12 / 12 | 22 of 24 | 24 |

## Andermatt-Sedrun

- **Nothing to move.** Everything lies on tracks or open ground; Kanonenrohr (671148212) follows the edge of the trees.
- No offset of the whole map was found. No picture was refused and none was missing.
- Railway (list only, nothing changed): Passstrasse (554703562) on the pass road at (1410, 808), above a gallery; Passstrasse (1520583281) at Nätschen, (1517, 1220); Dieni at the station, (11690, 4340). Whether each is a bridge, a tunnel or a level crossing must be read from the resort's map before anything is hidden.

## Obersaxen

- **Nothing to move.** The runs lie on open meadow or on the road. Kartitscha-W (30975460) lies in a gap of the trees.
- No offset of the whole map was found. No picture was refused and none was missing.
- **Waldegg - Flond (573293149) passes through two farm yards (row 1942):** between the barns at (5125 to 5145, 8830 to 8900), over the corner of a stack of silage bales, and along a barn at (5770, 9500). It crosses no roof.
- The runs beside the ponds at (2490, 6470), (2610, 6370), (4525, 5030), (4352, 5660) and the reservoir at (5110, 4950) go round them.
- Verbindung Sch (30975444) and Piz Mundaun (1036105126) cross a small stream on open ground, at (3770, 6215) and (3810, 6300). Left.

## Saint-Luc/Chandolin

- **Nothing to move.** Village Chandolin (1019461369), Funiculaire (65785299) and Le Tsapé (50538670) each lie in their own gap of the forest. Bisse (939263721) is a ski route through trees without a cut, which is allowed.
- No offset of the whole map was found. No picture was refused and none was missing.
- Funicular railway (list only, nothing changed): Explosive (51445644) meets it at (1640, 2305) and Funiculaire (81630995) at (1245, 1580). Whether each is a bridge, a tunnel or a level crossing must be read from the resort's map before anything is hidden.

## Anzère

- **Nothing to move.** Bochonesses (49324005) lies on its path. The run beside the reservoir at (1065, 2680) keeps 20 m away from it.
- No offset of the whole map was found. No picture was refused and none was missing.

## Pizol

- **Nothing to move.** Dreieck (659550748) lies on the western edge of its lane, mostly under 10 m from the middle; Mittelsäss (906916966) lies on its forest road.
- No offset of the whole map was found. No picture was refused and none was missing.
- See-Egg (30496532) passes the reservoir at (3590 to 3695, 1735 to 1795) on the road along its edge, not over the water.
- The two runs down to Wangs are drawn with few points over open meadow: Abfahrt Wangs (659550744, ski route) and Talabfahrt (659550746, black), which touches the western end of a barn at (2398, 5753). Left: on open ground the photo does not show where the run goes.

## Saas-Fee

- **Nothing to move.** Waldweg, Wang and Kalbermatten lie on their forest roads, Galen and Sperwerzucht in their open strips.
- No offset of the whole map was found. No picture was refused and none was missing.
- **Sperwerzucht (779855676, red) crosses a mountain stream at (2040 to 2068, 5412 to 5433) where the summer photo shows no bridge (row 1944).** The track ends on the eastern bank.

## Schönried/Saanenmöser/Zweisimmen

- **Nothing to move.** Most runs are drawn with few points over open meadow, where the photo does not show where they go. Ostgrat West (95409409) and Parwengesattel (34486000) lie in their strips between the trees.
- No offset of the whole map was found. No picture was refused and none was missing.
- Run 33 (20034203406) crosses two small groups of trees at (990 to 1060, 2350) and (1100 to 1145, 2350), and Horneggli - Schönried (95407386) touches the edge of some. No continuous cut lies beside them. Left.
- Railway (list only, nothing changed): Talabfahrt Zweisimmen (86249809) crosses it at (6597, 7095), where the photo shows a small structure on the line. Whether it is a bridge, a tunnel or a level crossing must be read from the resort's map before anything is hidden.

## Bürchen-Törbel

- **Nothing to move.** Ronalpa (1349525816) lies on its forest road, with short cuts at the bends; the others lie in their open strips or along the village road.
- Schwenni (586897161) passes 40 m of trees at (2030, 1345 to 1390), under 10 m beside a gap. Left.
- No offset of the whole map was found. No picture was refused and none was missing.

## Grindelwald First, Disentis, Brigels, Corvatsch-Furtschellas, Airolo Pesciüm (2027-01-01)

- **Nothing to move.** The lines lie on roads, in their lanes or on open ground. Crossings of streams: Grindel (Grindelwald) at its bridge (2457, 2650), Cungieri (Disentis) at a footbridge (620, 595). The runs keep off the lakes and ponds.
- Corvatsch: Prasüra (1068735319), Hahnensee and Airolo's 01 and 10 lie in deep shade for long stretches; the open lane was followed as far as it can be seen.

## Scuol Motta Naluns (2027-01-01)

- **Nothing to move.** The railway is not crossed. List only: Siert and Mot cross a stream at (2480, 3820), where the summer photo shows no bridge.

## Mürren/Schilthorn (2027-01-01)

- **Nothing to move.** 50 m of a run through trees at (5175 to 5225, 6670) have no clear lane beside them. The ski route 468000311 goes through forest, which is allowed.
- Railway (list only, nothing changed): the Lauterbrunnen run crosses it at Winteregg, (5080, 4335), on the road crossing beside the station. Whether that crossing is a bridge, a tunnel or level must be read from the resort's map before anything is hidden.

## Engelberg Titlis (2027-01-01)

- **Nothing to move.** Run 5 crosses the stream on the road at (670, 4750) and (490, 4050).

## Leukerbad (2027-01-01)

- **Nothing to move.** List only: Talstation (1353635206) goes 30 to 80 m through trees by the valley station, with no clear lane. The end of Kumme is drawn over the edge of the Rinderhütte building, with open ground round it. One run is spelled Flaschenhalde (1234276674) and Flachenhalde (1234276673); the resort's site is closed to us.

## Sörenberg (2027-01-01)

- **Nothing moved; two places need the resort's map (row 1949).** 6c (1202973478) crosses a wooded ravine with no cut and no bridge. Run 6 (784508749) goes 50 m through a closed clump of trees with an open way on either side.
- Run 10 crosses the stream on the road bridge (1400, 4055).

## Elsigenalp (2027-01-02)

- **Moved: 126 Talabfahrt (949455813, blue).** For about 580 m just below the top station the line lay up to 43 m beside the road, in closed forest, and cut across its two bends. The road is the only open strip. Steepest 30 m from 27 to 15 degrees, climb 5.1 m as before. Box x 1780 to 1960, y 2040 to 2520. The light/dark score goes from 0.24 to 0.22, because the road lies in deep shade: exception under the written rule. Copy 5db72a57a738, figures in `queue-copies.md`.
- Further down, at (1240 to 1310, 2490 to 2660), the line lies up to 13 m beside the road on open meadow. Left.

## Savognin (2027-01-02)

- **Nothing to move.** Tigia lies on its road the whole way down, Lai Lung over the clearing and beside its road. List only: Tiem (31981611) crosses a stream bed at (2540, 990), where the photo shows no bridge.

## Arolla, Ovronnaz (2027-01-02)

- **Nothing to move.** Piste des Hotels (Arolla) follows its thin forest track; Grande Creuse (Ovronnaz, 842014054) lies in the shaded half of its cut.

## Gstaad-Saanen-Rougemont (2027-01-02)

- **Moved: five lines, four of them off a building.** Every limit of the rule for such cases holds (below). The light/dark score rises for none of the five by the 0.05 the check asks (between 0.01 less and 0.02 more). Corrected 2027-01-02: the scores first written here were 0.00 because the check had asked the wrong photo source; measured again on the right photo.

| Run | Why | Box | Farthest moved | Climb | Steepest 30 m |
| --- | --- | --- | --- | --- | --- |
| 80 (92938531, blue) | lay in trees up to 22 m beside its forest road | x 3630 to 3900, y 750 to 1010 | 22.3 m | 2.5 to 0.3 m | 19.1 to 19.6 |
| 83 (95407325, red) | crossed a house at (3125, 1208); now on the road round it | x 3040 to 3230, y 1150 to 1250 | 12.4 m | 3.4 to 3.5 m | 20.8 to 21.0 |
| 82 (86249806, blue) | crossed a barn at (2089, 545) | x 2060 to 2120, y 535 to 560 | 7.7 m | 1.4 to 1.5 m | 22.3 to 22.6 |
| 46 (86249830, blue) | crossed a farmhouse at (4868, 1704) | x 4845 to 4890, y 1680 to 1735 | 10.9 m | 2.6 m as before | 16.1 to 17.0 |
| 70 (95463096, red) | crossed farm buildings at (5862, 2998) | x 5810 to 5920, y 2980 to 3020 | 15.3 m | 1.5 m as before | 23.0 to 23.4 |

- For 80, 82, 46 and 70 the steepest 30 m lie where the line did not move: the small rise comes from the points being spaced anew. Copy 1778071e2202, figures in `queue-copies.md`.
- 87 (95407359) follows the bed of a small creek (row 1950), and 89 (1314726631) crosses the bed of a mountain stream 30 m from the road bridge (row 1951).
- Left: 70 touches the corner of a shed at (6130, 2842). The lower part of 80 lies up to 13 m off its road at (3474, 525), because on the road the steepest 30 m would rise to 23 degrees. 79 (1314723111) and 71 (95409398) go through narrow gaps with no clear lane beside them.

**The rule for such cases** (controller, 2027-01-02): a line that runs over a building or a pond may be led round it without asking when it moves less than 50 m, no level gets harder by it, the steepest 30 m stay under 20 (green), 25 (blue) or 30 degrees (red), or rise by no more than 2 degrees where they were over that already, and no trip is lost. It is written down here each time.

## Melchsee-Frutt (2027-01-02)

- **Nothing to move.** The lines lie on roads and open alp. 1493264630 crosses the frozen lake beside the resort's own lift there (known, `links-over-water.md`).

## Rinerhorn (2027-01-02)

- **Moved: 4b Spina (478619601, ski route), off the water.** It ran over the northern tip of a snow pond at (1750 to 1785, 1773 to 1800). The resort's map for 2026/27 (Davos Klosters piste map, page 2, api.davos.ch, read 2027-01-02, 00:44 UTC) draws the pond as "Nülli See" and 4b on its north side. The line now follows that shore, about 20 m off the water. Box x 1695 to 1845, y 1755 to 1845, at most 26.7 m moved. Length 795 to 797 m, climb 0.3 to 0 m. Steepest 30 m from 22.8 to 24.1 degrees at (1288, 1737), where the line did not move. Copy 5ff42cd32bc2, figures in `queue-copies.md`.
- The ski route 1 Zün (154483815) goes 160 m through trees at (1690 to 1834, 2616 to 2693), which is allowed.

## Jakobshorn (2027-01-02)

- **Nothing to move.** Gämpen and the Waldabfahrt lie on their lanes and roads; the red Bräma runs pass the snow pond on its bank. The ski routes Müli and Teufi go through open forest.
- Teufi (103548294) crosses the Dischma stream where the photo shows no bridge (row 1952).

## Splügen-Tambo, Vercorin, Betelberg (2027-01-02)

- **Nothing to move.** Splügen's Funpiste (904506152) passes over a hut of 5 m at its foot, (1020, 1715). Vercorin's Bisse (764294962) is the flat path along the old water channel, not the forest road 50 m south of it, which lies up to 40 m higher.
- Betelberg: runs 1 and 2 (4380593 and 783684282) meet at the gondola's middle station. That point lies inside the building, so the last 30 m of each are drawn over its roof. Left, because the lift's own point is the join.

## Wildhaus (2027-01-02)

- **Moved: Galferroute (119461806, ski route), off a barn.** It ran over the roof at (6415, 2836) and now passes beside it, at most 7.4 m moved over 37 m. Climb 20.1 to 20.4 m. Steepest 30 m from 23 to 24 degrees at (5863, 2797), where the line did not move: the points were spaced anew. Copy 860fe7c3e4c7, figures in `queue-copies.md`.
- 31139450 ends at its lift inside the hall of the valley chair. Left, as at Betelberg.

## Madrisa (2027-01-02)

- **Moved: run 4 (1444770312, blue), off the water.** It crossed the edge of a small tarn at about (1893, 3200). Box x 1877 to 1906, y 3159 to 3260, at most 12 m moved over 100 m. Climb 1.2 to 0.7 m, steepest 30 m 23 degrees as before.
- **Moved: run 10 (49180509, red), out of a stream.** It ran through the water beside the road bridge; now it follows the road over the bridge. Box x 3043 to 3097, y 1691 to 1817, at most 12 m moved over 130 m. Climb 4.6 m and steepest 30 m 19 degrees, both as before. Copy c24675bf926b has both lines.

## Elm, Tschiertschen, Bellwald, Jaun, La Fouly, Saas-Grund, Grächen, Visperterminen, Zuoz (2027-01-02)

- **Nothing to move.**
- Lines left at the edge of their lane, each about 10 m or less from it: Bellwald's Sektion Flesch (670654569), Saas-Grund 482088065 and Grächen's Hannigalp-Grächen (255403576), which follows the shaded south-east side of its cut. One leg of the Giwstrasse in Visperterminen (36781628) lies up to 12 m beside its road for about 50 m, in shade, and was left as well.
- Visperterminen: the unnamed link 888419345 goes among trees at (2232 to 2260, 1175 to 1205), 12 to 15 m from a lane. Only the lower half of that lane can be seen, so it is no continuous cut and the line stays.
- Jaun: 337481339 passes over a white thing 4 m wide at (1267, 1443), which cannot be recognised as a building. Saas-Grund: Trift (33002212) passes 1 m beside a small flat roof at the Kreuzboden station.

## La Berra (2027-01-02)

- **Moved: Le Brand (20315073951), off a roof at the valley station**, (588, 2235). Box x 550 to 638, y 2208 to 2286, at most 7.1 m moved. Climb 0 m and steepest 30 m 19 degrees, both as before.
- **Moved: Les Pointes (60315159506), between the hut and the station.** Box x 475 to 522, y 2278 to 2324, at most 3.9 m moved. Climb 2.0 to 2.3 m, steepest 30 m 17 degrees as before. Copy 1335a8a5407f has both lines, figures in `queue-copies.md`.

## Carì, San Bernardino Confin, Nax, Grüsch-Danusa, Hochwang, Schwarzsee, Axalp, Ebenalp-Horn, Les Bugnenets-Savagnières (2027-01-02)

- **Nothing to move.**
- San Bernardino Confin: three runs cross a stream where the photo shows no bridge, and the photo shows a carpet lift that the map lacks (row 1954). 31744550 follows the shaded side of its lane, about 10 m from the middle.
- Nax: Grands Esserts (918328532) lies about 7 m inside the south edge of its lane for 35 m.
- Grüsch-Danusa: run 9 (1463685938) goes for 110 m through a band of trees 15 to 25 m beside the cleared road. A track is seen at both ends of that piece, so it is a way of its own.
- Hochwang: Plongga (1348774975) goes for about 100 m under trees between two meadows, from (1948, 1390) to (1952, 1290). The photo shows no lane to move it to.
- Ebenalp-Horn: run 9 (1421617519) follows its own open lane 20 to 40 m beside the road.
- Les Bugnenets-Savagnières: Combe (151541054) and Stade (151541060) follow their forest roads, up to 7 m off. The unnamed red 151542176 crosses a loose stand of trees at (1330 to 1470, 1330 to 1365), where no cleared lane is seen.

## Nara (2027-01-02)

- **Moved: 7 Monti (386226986, ski route), off the corner of a house and its terrace.** Box x 3498 to 3533, y 738 to 769, at most 13 m moved. Climb 0.1 m, steepest 30 m 22.7 to 23.1 degrees, 2,422 to 2,430 m long.
- **Moved: 6 Pian Di (553338311, blue), off the roof beside the Cancorì lift station.** Box x 2690 to 2711, y 857 to 886, at most 10 m moved. Climb 0.8 m, steepest 30 m 10.2 to 10.3 degrees. Copy 900d951dad94 has both lines, figures in `queue-copies.md`.
- Bosco Nero (386225719) and Pian Di (386225931) follow the edge of their lanes, up to about 10 m from the middle. Left.

## Stoos (2027-01-02)

- **Moved: the unnamed blue 399308528, off the corner of the hotel's porch** at (2708, 2765). Box x 2692 to 2717, y 2750 to 2782, at most 5.5 m moved. Climb 4.0 to 3.6 m, steepest 30 m 9.4 degrees as before. Copy 644439d35c31, figures in `queue-copies.md`.
- 48368940 goes between the houses of the village and over no roof; 399308516 ends at its lift inside the station. Both left.

## Les Marecottes, Les Pléiades, Rothwald, Saas-Almagell, Vichères-Bavon, Wiriehorn, La Forclaz, Les Paccots, Oberholz-Farner (2027-01-02)

- **Nothing to move.**
- Les Marecottes: La Route (465037998) follows its road, up to 7 m off at the bends. Rothwald: Bärenfalle (657581461) follows the west edge of its lane, up to 9 m off, for its last 100 m.
- La Forclaz: Rouge du Tsaté (644855660) follows the shaded east edge of its lane for about 80 m, about 10 m from the middle.
- Saas-Almagell: Heidbodme (1242804751) passes along the wall of a hut, not over its roof. Les Paccots: Corbetta (1474146106) goes between houses, over no roof.

## Meiringen-Hasliberg (2027-01-02)

- **Moved: the unnamed red 49861747, onto its forest road.** It lay 8 to 12 m beside the road in closed forest. Box x 1318 to 1690, y 3718 to 3890, at most 12.6 m moved. Climb 14.1 m as before, steepest 30 m 23.8 to 24.1 degrees, measured where the line did not move.
- **Moved: the blue 32653267, off the roof of a barn.** Box x 3580 to 3632, y 1721 to 1782, at most 7.5 m moved. Climb 2.2 m, steepest 30 m 24.7 to 25.3 degrees, also measured elsewhere on the line (the points of a moved line are spaced anew).
- **Moved: the blue 31971895, off the west end of the gondola station's roof.** Box x 5181 to 5205, y 2779 to 2819, at most 4.7 m moved. Climb 4.3 m, steepest 30 m 18.7 to 19.2 degrees.
- **Moved: run 8 (31971899, red), off a small pond to its south bank.** Box x 4471 to 4518, y 4015 to 4028, at most 6.9 m moved. Climb 5.1 to 4.7 m, steepest 30 m 26.6 to 27.0 degrees. Copy ec5389742006 has all four lines, figures in `queue-copies.md`.
- **Left: two places of 49861747 among trees.** At (687 to 788, 3411 to 3474) it goes through a grove. The way round it on the north-west side (38 m) makes the steepest 30 m rise from 23.8 to 25.6 or more, in three versions tried. At (2057 to 2232, 3590 to 3770) it goes about 200 m through open forest without a lane, 40 to 100 m beside the forest road (row 1956).
- Also left: 32653267 ends under the roof of the bottom gondola station, 103965400 ends over the open shed of its own chairlift, and 31971902 follows a strip of trees up to 10.6 m from its road.

## Saint-Cergue (2027-01-02)

- **Moved: Corps de Garde (264170699, red), off the corner of a fenced tennis court** beside the bottom lift. Box x 1108 to 1140, y 777 to 808, at most 8.4 m moved. Climb 0.4 m, steepest 30 m 21.3 to 22.3 degrees, measured higher up where the line did not move, 364 to 367 m long. Copy 2aeba4151edb, figures in `queue-copies.md`.

## Brunni-Haggenegg (2027-01-02)

- **Moved: the unnamed blue 198419774, off the roof of a small hut at its valley end.** It now goes through the gap of about 6 m between the hut and the restaurant, over neither roof. Box x 2232 to 2272, y 771 to 784, at most 7.4 m moved. Climb 2.0 to 2.3 m, steepest 30 m 17.6 to 17.7 degrees, 886 to 890 m long. Copy 89c2704d4437, figures in `queue-copies.md`.
- 198419775 ends between its lift and a building, over no roof. 198419777 follows the edge of two stands of trees, under 10 m. Both left.

## Wispile, Brunni-Holzegg, Charmey, Gantrisch-Gurnigel, Kiental, Vals, Tschentenalp, Jeizinen, Rosswald, San Bernardino-Pian Cales, Skilift Oberiberg (2027-01-02)

- **Nothing to move.**
- Charmey: Nouvelle Bleue (315160092) goes about 60 m through a stand of trees at (4640 to 4665, 2185 to 2250). An open strip lies 15 to 25 m east of it, but it ends among trees at y 2185 (row 1955).
- Wispile: 63 (95407365) crosses a small stand of trees for about 35 m at (1330 to 1362, 1553 to 1572), with open ground on both sides and no one clear lane.
- Brunni-Holzegg: Talabfahrt Rickenbach (723894023) goes under leafless trees at (880 to 950, 665 to 675), where no lane is seen. Ski route 22 (328471742) follows the south edge of its lane, up to 8 m.
- Gantrisch-Gurnigel: the piece shared by three runs passes the mountain restaurant at (455 to 476, 660 to 690) and touches its eave by less than 1 m.
- Vals: the black valley run 149958537 lies in tree shade at (4655 to 4713, 2029), 5 to 13 m from its road at a hairpin.

## Amden-Arvenbüel (2027-01-02)

- **Moved: the unnamed blue 422718886, off the roof of a house,** through the grass gap between the house and the trees. Box x 1478 to 1495, y 708 to 778, at most 7.3 m moved. Climb 1.8 m as before, steepest 30 m 4.8 to 5.9 degrees, 273 to 276 m long.
- **Moved: the unnamed blue 422718879, off the roof of a hut,** round its west side. Box x 1352 to 1372, y 1164 to 1247, at most 10.1 m moved. No climb, steepest 30 m 19.0 to 19.3 degrees, 644 to 647 m long. Copy fe3d10dd7a0e has both, figures in `queue-copies.md`.
- Left: the last 30 m of 422718882 go through a belt of trees along a stream at (1425 to 1452, 515 to 542), with no gap seen. 422718881 goes under one large tree at (1155 to 1175, 1085 to 1095).

## Sarn-Heinzenberg (2027-01-02)

- **Moved: the unnamed blue 27178655, off the roof of a hut,** round its south side. Box x 1137 to 1213, y 1214 to 1238, at most 14.9 m moved. Climb 0.7 to 0.8 m, steepest 30 m 19.8 to 20.8 degrees at (1252 to 1290, 1245 to 1250), where the line did not move (the points of a moved line are spaced anew), 1,530 to 1,537 m long.
- **Moved: the unnamed blue 27178652, out of a clump of spruce** onto the continuous grass strip just south of it. Box x 2287 to 2440, y 1567 to 1593, at most 24.4 m moved. Climb 2.1 m as before, steepest 30 m 23.0 to 23.8 degrees at (2783 to 2817, 1740 to 1753), where the line did not move, 2,112 to 2,121 m long. Copy f0cc9a3791f0 has both, figures in `queue-copies.md`.
- Left: 27178659 clips a stack of silage bales, 27178651 passes over some bales and through the garden north of a house, 27178657 crosses a farm's concrete yard at (1018 to 1032, 2015 to 2030), and 27178653 goes through low bushes. None lies over a roof.

## Fideriser Heuberge (2027-01-02)

- **Moved: the unnamed blue 614133723, off the corner of a hut's roof and a small shed,** a few metres north of them. Box x 1185 to 1250, y 1157 to 1182, at most 5.9 m moved. Climb 1.0 m as before, steepest 30 m 23.5 to 24.0 degrees at (1051 to 1092, 1218 to 1234), where the line did not move, 801 to 802 m long. Copy 8371767ce82b, figures in `queue-copies.md`.
- Left: 614133724, 614133727 and 614133728 pass buildings by 3 to 5 m, over no roof. 614133728 crosses two small streams at (1720, 715) and (1850, 610).

## Kandersteg, Marbachegg, Aeschiallmend, Rathvel, Saint-George, Degersheim, Hohwald-Beatenberg, Jaunpass, Avers, Leysin (2027-01-02)

- **Nothing to move.**
- Jaunpass: the blue 313545905 crosses a belt of spruce for about 45 m at (1318 to 1350, 858 to 893), with no gap seen (row 1957).
- Avers: the black 1569649698 crosses the gravel bed of the river at (1720 to 1800, 900 to 980) with no bridge seen, 1569649701 the stream at (1800 to 1830, 1085 to 1120) beside building works, and 1569649697 a gravel gully at (1010 to 1060, 690 to 780) (row 1958). 1569649701 also passes over the yard of the small lift's base hut.
- Kandersteg: 532072383 lies in the trees beside its road, up to about 12 m at (2822, 1026), mostly under 9 m.
- Marbachegg: the blue 548908745 goes about 45 m between two stands of trees in deep shade at (2299 to 2343, 533 to 567).
- Leysin: 48740079 touches trees at the edge of its lane for a few metres at (1620 to 1632, 2460 to 2540). The runs at the lift stations end at the stations.
- Rathvel, Saint-George, Degersheim, Aeschiallmend and Hohwald-Beatenberg: some lines follow the edge of their lane or touch a tree, all under 10 m.
