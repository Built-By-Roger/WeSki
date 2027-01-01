# Aerial photo check, Switzerland, part 2 (from 2027-01-01, #837)

Findings only, no line moved. Every map was pulled fresh, and its build compared with live, before the photos were looked at. Photo: swisstopo SWISSIMAGE from wms.geo.admin.ch, one picture at a time with 2 seconds between them (why this host may be used: part 1). Positions were read by eye off the grid of `tools/dev/map_picture.py`. Steepness, climb and trips were not part of this check.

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
