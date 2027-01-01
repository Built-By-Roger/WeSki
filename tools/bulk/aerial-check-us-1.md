# Aerial photo check, USA, part 1 (from 2027-01-01, #837)

Every map was pulled fresh, and its build compared with live, before the photos were looked at. Photo: the USGS pictures (NAIP) from imagery.nationalmap.gov, one picture at a time with 2 seconds between them. Its robots.txt answers 403; the owner approved this source by name on 2027-01-01, and its published terms allow use without restrictions (`docs/LINE_ACCURACY.md`). Positions were read by eye off the grid of `tools/dev/map_picture.py`.

"Needed" is every square of 1 km with a shown run. A square with a hole over a run does not count as looked at.

| Mountain | Live build looked at | Squares needed / looked at | Lift ends inside those squares | Enlarged pictures opened |
| --- | --- | --- | --- | --- |
| Loon (`loon`) | 7a38d6fb3537 | 12 / 9 | 24 of 24, some in the holes | 1 |
| Attitash (`attitash-mountain`) | 4f2acd64cbe7 | 11 / 10 | 16 of 16, some in the hole | 2 |
| Bretton Woods (`bretton-woods`) | 754a518b173d | 8 / 8 | 18 of 18 | 2 |
| Cannon Mountain (`cannon-mountain`) | 1834778f16cf | 8 / 8 | 18 of 18 | 5 |

These four are the first of the thirteen maps of `us-map-shifts.md`, whose wrong shift of 9 to 18 m was taken out in December. **Without the shift their runs lie in their cuts.** Many lie in the shaded half of the cut, up to about 12 m from its middle, and stay.

## Loon

- **Nothing to move** in the nine squares seen. Squares 1_1, 1_2 and 2_1 have holes in the photo and are not looked at yet.
- Undercut (1292871668) lies in forest without a cut (row 1946).

## Attitash

- **Nothing to move** in the ten squares seen. Square 1_1 has a hole at (1470 to 1890, 1200 to 1650) and is not looked at yet.
- Broken Arrow, Barksville and Lumberyard are runs through trees, as they should be.

## Bretton Woods

- **Nothing to move.** The runs through trees carry the glade mark.

## Cannon

- **Moved: The Saddle (463133959, blue, backcountry).** The old line was fitted to the ground and lay in closed forest, at most 101 m from the one continuous cut. The cut runs inside the box x 890 to 1255, y 855 to 1415. It climbs 28.7 m over a knob at (1010, 1109), so 315 m of it are now a walk in the directions (`walk_up`). Copy 3f88f377366d, figures in `queue-copies.md`.
- 1494629758 (no name, blue) lies in closed forest (row 1945).
- Two cells of square 2_0 are missing; no run lies in them.
