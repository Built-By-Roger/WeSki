# Aerial photo check, Switzerland, part 1: Zermatt, Swiss side (2027-01-01, #837)

Findings only: no line was moved and no copy made. Live map, build 87b33f95cffb, pulled fresh before the photos were looked at; if a newer Zermatt map goes live, the places below are looked at again. Photo: swisstopo SWISSIMAGE from wms.geo.admin.ch, one picture at a time with 2 seconds between them. Its year was not read. Positions were read with the drawing code of `tools/dev/map_picture.py`, by eye, off the grid.

**The host:** asked for robots.txt at about 19:28 UTC, it answered with an ordinary web page (HTTP 200, "MapServer Message"), which holds no rules. The check went on there for two reasons: the owner approved this source by name on 2027-01-01, and swisstopo's own terms allow moderate use. No picture was refused and none was missing.

**No offset of the whole map was found.** The stations at Furi, the cable lines and roofs fit within a few metres.

| Mountain | Live build | Swiss runs shown | In or near forest, looked at by eye | Squares of 1 km needed / opened | Overview squares of 2.5 km drawn / opened | Enlarged pictures opened |
| --- | --- | --- | --- | --- | --- | --- |
| Zermatt-Cervinia, Swiss side (`zermatt`) | 87b33f95cffb | 194 | 89 | 37 / 37 | 18 / 16 | 15 |

**Not checked:**

- The Italian side: this photo shows only a coarse satellite picture there. The two overview squares not opened are Italian.
- Above the trees only the overview was used, 1.6 m to a pixel. It shows a run on the wrong slope, not one that is 10 m off.
- Lift ends were seen on the same pictures, not on a sheet of their own.
- Steepness, climb and trips of the moves below. They come with a copy.

## To be moved (queue rows 1921 to 1923)

Each time our line lies in trees and the lane beside it is seen as one continuous strip. Points in the map's own metres (east, north), by eye, to be read again when the copy is made.

- **Stafelalp (237290009), red, 2,822 m: the largest error.** For about 800 m the line lies in closed forest, 20 to 60 m north of the track, and then goes straight through an electrical substation. Track: (6280, 14245), (6340, 14235), (6400, 14215), (6440, 14208), (6460, 14190), (6480, 14165), (6500, 14155), (6600, 14143), (6650, 14132), (6680, 14118), (6760, 14104), (6880, 14085), (7000, 14080), (7060, 14070), (7130, 14066), (7180, 14060), (7210, 14040). Smaller, further on: (7505, 13975), (7540, 13940), (7575, 13926), (7590, 13915), (7600, 13885), (7612, 13868), (7655, 13880). Stafelalp 237290006 uses a second lane about 20 m further south and meets this track near (6680, 14120).
- **Schweigmatten (1390418643), red:** about 280 m in closed forest. Lane: (9285, 13402), (9300, 13412), (9340, 13418), (9440, 13421), (9480, 13410), (9510, 13393), (9525, 13389), (9545, 13403), (9560, 13385), (9570, 13355), (9600, 13361).
- **Furgg - Furi (23398342), black:** about 130 m, 10 to 20 m beside the track. Track: (8400, 13270), (8415, 13295), (8425, 13320), (8435, 13345), (8447, 13370), (8449, 13400).
- **Untere National (22467267), red:** up to 15 m, in the tree edge of its cut. Middle of the cut: (11455, 16520), (11475, 16490), (11495, 16460), (11520, 16435), (11550, 16415).
- **Ried (399077978), red:** two corners of the wood, up to 12 m, at (11475, 16790) and (11530, 16650).

## Not clear (rows 1924 and 1925)

- **Eisfluh (1047690132), blue:** about 130 m through a dense group of trees with no cut.
- **Skiroute Moos (1132496345) and Moos (56674721):** the first mostly in forest with no cut to compare; the second is drawn over the corner of a barn.

## Seen and left

- Obere National 30833002, Brunnjeschbord 22467270 and Landtunnel 1390418642 run along one side of a wide open cut. Brunnjeschbord touches the trees at about (11780, 15830).

## Water and railway (list only)

- No run was seen to cross a lake or a reservoir on the Swiss side.
- Eight places where a run crosses the Gornergrat railway, worked out from the map: Schweigmatten (9597, 13546) and (9687, 13613), Landtunnel 28542019 (9689, 13617), Riffelboden 155880352 (10943, 13618), Gornergrat 332911416 (10630, 12753), 28542020 without a name (10559, 12564), Rotenboden 28542022 (11353, 11757), Gornergrat 30833429 (12493, 11572).
- The map's own joins cross it at Riffelalp, Riffelberg, Rotenboden and Gornergrat.
- **Walks cross it at many more places,** most of them between Zermatt and Findelbach, x 10010 to 10290, y 14390 to 16120, and one long one of 295 m above Riffelalp at (10668, 12886).
- None of these was checked for a real crossing, bridge or tunnel. Whether each is a bridge, a tunnel or a level crossing must be read from the resort's map before anything is hidden (rows 1926 to 1933).
