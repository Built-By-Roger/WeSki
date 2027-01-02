# Aerial photo check, USA, part 1 (from 2027-01-01, #837)

Every map was pulled fresh, and its build compared with live, before the photos were looked at. Photo: the USGS pictures (NAIP) from imagery.nationalmap.gov, one picture at a time with 2 seconds between them. Its robots.txt answers 403; the owner approved this source by name on 2027-01-01, and its published terms allow use without restrictions (`docs/LINE_ACCURACY.md`). Positions were read by eye off the grid of `tools/dev/map_picture.py`.

"Needed" is every square of 1 km with a shown run. A square with a hole over a run does not count as looked at.

| Mountain | Live build looked at | Squares needed / looked at | Lift ends inside those squares | Enlarged pictures opened |
| --- | --- | --- | --- | --- |
| Loon (`loon`) | 7a38d6fb3537 | 12 / 12 | 24 of 24 | 1 |
| Attitash (`attitash-mountain`) | 4f2acd64cbe7 | 11 / 11 | 16 of 16 | 2 |
| Bretton Woods (`bretton-woods`) | 754a518b173d | 8 / 8 | 18 of 18 | 2 |
| Cannon Mountain (`cannon-mountain`) | 1834778f16cf | 8 / 8 | 18 of 18 | 5 |
| Hunter Mountain (`hunter-mountain`) | 1a97a7abbd90 | 10 / 10 | 22 of 22 | 9 |
| Bolton Valley (`bolton-valley`) | a020465ba140 | 9 / 9 | 12 of 12 | 5 |
| Ragged Mountain (`ragged`) | 2dce80680f1c | 7 / 7 | 10 of 10 | 2 |
| Mohawk Mountain (`mohawk-mountain`) | f1f33e807d85 | 4 / 4 | 14 of 14 | 2 |
| Whitecap Mountain (`whitecap-mountain`) | affc943195c0 | 4 / 4 | 12 of 12 | 9 |
| Lost Trail (`lost-trail`) | 4db4754fefb2 | 11 / 11 | 16 of 16 | 18 |
| White Pass (`white-pass`) | 37507010c222 | 13 / 13 | 16 of 16 | 25 |
| Eldora (`eldora`) | 28d14b5ace85 | 7 / 7 | 20 of 20 | 37 |
| Timberline Lodge (`timberline-lodge`) | f0b77d9b9d2b | 16 / 16 | 24 of 24 | 33 |

These are nine of the thirteen maps of `us-map-shifts.md`, whose wrong shift of 9 to 18 m was taken out in December. **Without the shift their runs lie in their cuts.** Many lie in the shaded half of the cut, up to about 12 m from its middle, and stay.

## Loon

- **Nothing to move** in any of the twelve squares. Three of them had holes in the photo at first and were fetched again on 2027-01-02.
- Undercut (1292871668) lies in forest without a cut (row 1946).

## Attitash

- **Nothing to move** in any of the eleven squares. One had a hole in the photo at first and was fetched again on 2027-01-02. Bumper (9000000001), drawn by hand from the resort's map, has no cut under it, as its note in the config says.
- Broken Arrow, Barksville and Lumberyard are runs through trees, as they should be.

## Bretton Woods

- **Nothing to move.** The runs through trees carry the glade mark.

## Cannon

- **Moved: The Saddle (463133959, blue, backcountry).** The old line was fitted to the ground and lay in closed forest, at most 101 m from the one continuous cut. The cut runs inside the box x 890 to 1255, y 855 to 1415. It climbs 28.7 m over a knob at (1010, 1109), so 315 m of it are now a walk in the directions (`walk_up`). Copy 3f88f377366d, figures in `queue-copies.md`.
- 1494629758 (no name, blue) lies in closed forest (row 1945).
- Two cells of square 2_0 are missing; no run lies in them.

## Hunter (2027-01-02)

- **Moved: KMC Drive (9000000006, green), drawn by hand earlier.** It began on the hotel roof and ran along the house fronts. It now follows the path behind the hotel, inside the box x 2815 to 3090, y 1415 to 1450. Length 309 to 267 m, at most 45 m moved. Steepest 30 m from 5.1 to 8.3 degrees, climb from 0 to 1.0 m. The path is no forest cut, so the light/dark score does not rise. Both are more than the written rule allows, so the controller decided: yes, because a run does not cross a roof. Copy 9ca8c0a004cf, figures in `queue-copies.md`.
- Two runs drawn by hand double or miss the lane that OpenStreetMap has: Woodstock Glades (row 1947) and Macombs (row 1948).
- One cell of square 3_1 is missing; no run lies near it.

## Bolton Valley (2027-01-02)

- **Nothing to move.** Many lines lie on the shaded side of their lanes. The runs through trees carry the glade mark. The missing cells lie in forest without runs.

## Ragged (2027-01-02)

- **Nothing to move.** The black lines in the trees are glades. Mikey's Run (255588521) winds through closed forest at (1690 to 1910, 580 to 850) with no clear cut on the photo and no lane beside it. Left.

## Mohawk (2027-01-02)

- **Nothing to move.** Pinnacle's lower lane, Pine and Mahlzeit lie within 10 m of their narrow lanes.

## Whitecap (2027-01-02)

- **Nothing to move.** Davos, South Pole Slide, Hintertux and Courchevel lie within 10 m of their narrow lanes.
- The upper 300 m of Matterhorn (549475863) lie under closed trees with no lane of their own (row 1953).

## Lost Trail (2027-01-02)

- **Nothing to move.** Sacajawea, Lewis and Clark, Super G and Two Dot lie at the south edge of their lanes. Bill's Bluff, Ice Tea, Hideout and Powder Bowl go through open trees with no lane beside them.
- Candy Stick (473190446, green) goes about 170 m through open forest with no lane (row 1961).

## White Pass (2027-01-02)

- **Moved: Base Area Access (1373234385, green).** It lay in trees up to 15 m north-west of its lane inside the box x 1900 to 1990, y 2540 to 2640, and cut off the bend at x 1540 to 1610, y 2130 to 2250. At most 13.3 m moved, length 1,362 to 1,371 m, climb 5.9 m before and after. Steepest 30 m from 24.2 to 25.0 degrees at (1775 to 1802, 2417 to 2437), where the line did not move. Photo score 0.08 to 0.09: the lane is narrow and half in shade. Copy f8931373dddf.

## Eldora (2027-01-02)

- **Moved: Alpenhorn (463932030, black).** It lay in closed forest beside its cut inside the box x 790 to 985, y 1370 to 1665. At most 19.3 m moved, length 892 to 884 m, no climb. Steepest 30 m from 26.4 to 26.6 degrees at (1085 to 1107, 1863 to 1889), where the line did not move. Photo score 0.07 to 0.11: tree shadow covers half of the cut. Copy 1da01090b89e.
- Reel It In (1443965732, blue) goes through closed forest with no cut under it (row 1959).

## Timberline Lodge (2027-01-02)

- **Nothing to move.** Uncle Jon's Band, Buzz Cut, Vicky's Run, Norm's, Back Way, Molly's Run and Kruser lie in the shaded side of their cuts. Above the tree line everything is open ground.
- EZ Way, Waterline and parts of Wy'East and Uncle Jon's Band go through closed forest with no cut (row 1960).
