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

- **Moved: 126 Talabfahrt (949455813, blue).** For about 580 m just below the top station the line lay up to 43 m beside the road, in closed forest, and cut across its two bends. The road is the only open strip. Steepest 30 m from 27 to 15 degrees, climb 5.1 m as before. Box x 1780 to 1960, y 2040 to 2520. The light/dark score stays 0.00, because the road lies in deep shade: exception under the written rule. Copy 5db72a57a738, figures in `queue-copies.md`.
- Further down, at (1240 to 1310, 2490 to 2660), the line lies up to 13 m beside the road on open meadow. Left.

## Savognin (2027-01-02)

- **Nothing to move.** Tigia lies on its road the whole way down, Lai Lung over the clearing and beside its road. List only: Tiem (31981611) crosses a stream bed at (2540, 990), where the photo shows no bridge.
