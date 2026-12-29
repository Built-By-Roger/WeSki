# Aerial photo check, Japan, group 6, part 14: Fu's, Koide, Amihari Onsen, Okunakayama Kogen, Wakasa Hyonosen (2026-12-28, #837)

Only the photo step (step 9 of `hand-check-method.md`) on the live maps of 2026-12-28, each pulled fresh and compared with live before its photos were opened. The comparison with each resort's own map was not repeated. Photos: Geospatial Information Authority of Japan (`cyberjapandata.gsi.go.jp`, no robots rules, one tile at a time, no refusal). Every run and both ends of every lift were looked at by eye. A run in forest more than about 10 m beside a clear lane is moved; one nearer than that stays. No run on these five mountains was seen to cross open water.

**No run was moved.** One walking link at Koide was led off a railway, on a corrected map (below).

| Mountain | Live build | Runs shown | Looked at by eye | Moved | Lifts looked at | Photo year | Squares needed | Squares opened | Lift sheets needed / opened | Enlarged pictures opened |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Fu's snow area (`fu-s-snow`) | ab0e0adfd254 | 13 | all | 0 | 3 | 2021 | 1 | 1 | 1 / 1 | 1 |
| Koide (`koide`) | fc6fb32930d4 | 9 | all | 0 | 3 | 2020, a little 2021 | 1 | 1 | 1 / 1 | 11 |
| Amihari Onsen (`amihari-onsen`) | 9e9b810c1941 | 16 | all | 0 | 5 | 2019 | 2 | 2 | 1 / 1 | 3 |
| Okunakayama Kogen (`okunakayamakogen`) | a2bd0da016e9 | 10 | all | 0 | 5 | 2021 | 2 | 2 | 1 / 1 | 6 |
| Wakasa Hyonosen (`wakasa-hyonosen-wakasa-hyonosen-suki-ba`) | cfb6ca78209d | 14 | all | 0 | 5 | 2020 | 1 | 1 | 1 / 1 | 3 |

**Pictures, counted from the session log** (the pictures really opened, against the list the drawing step made): 7 of 7 squares, 5 of 5 lift sheets, 21 of 21 run sheets, 24 enlarged (10 of them for the straight links below). A square with even a few metres of a run counts as needed.

## Straight links over water or a railway

A straight link is a line the map draws by itself to join a lift, a run or a place to the nearest path. The longer ones, and those near a railway or a river, were looked at enlarged; the others on the squares.

- **Koide:** the walking link to the inn ビソー, 70 m from about (1214, 386) to (1283, 374) in map metres, crosses the double-track railway. The photo shows no crossing there. Changed on a copy, see below. The other links by the railway and the river stay on their own side.
- **Fu's, Amihari Onsen, Okunakayama Kogen, Wakasa Hyonosen:** none seen.

This was read from the photo only. In Austria the photo hid some narrow streams that the official map shows (`ponds-austria.md`), so a small stream under trees can still have been missed here.

## Koide: corrected map 1649bbd43073, from fc6fb32930d4

The inn ビソー is now tied to a path on its own side of the railway: 114 m along the street, which the photo of 2020 shows, to the end of our path at about (1224, 461). Only this one walk changed.

- The old link led to a street that was joined to nothing, so the app gave no way to the inn from any lift. Now there is one from the top and bottom of all three lifts, both ways, at all four levels, with today's directions and with v1.3.0: 13.5 to 25 minutes to the inn.
- One of these ways asks for more than the skier's level: a beginner from the top of the 第3ペアリフト gets 507 m of のうさぎコース, one level above. There was no way at all before.
- Trips between lifts (60 with each version): none lost, none with more ground above the level, none longer by over 5 minutes. No run lost.

A rebuild ties the inn the old way again: row 1915 of the queue.

## Left uncertain

- **Koide** (627198686): it runs through closed conifers, and the photo shows no lane to move it to.
- **Amihari Onsen** (871516297): down to the top of lift 2 it runs through trees up to about 15 m beside the wide lane. It has no clear lane of its own.
- **Okunakayama Kogen** (884493664): about 220 m from its top it crosses the corner of a small hut; the track passes just west of it.
- **Okunakayama Kogen** (884493668): it follows the edge of its lane, up to about 14 m from the middle, not in forest.
- **Fu's, Wakasa Hyonosen:** nothing.

## Correction: the enlarged pictures

The enlarged pictures of this record drew our lines some metres beside their true place on the photo. The squares and the run and lift sheets were right. All lines moved here were looked at again and lie on their lanes. Sizes and results: `aerial-check-japan-recheck.md`.
