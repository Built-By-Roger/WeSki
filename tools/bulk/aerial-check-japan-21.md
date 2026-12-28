# Aerial photo check, Japan, group 6, part 15: Mizuho Highland, Charmant Hiuchi, Adatara Kogen, Osa, Shirakaba Kogen Kokusai (2026-12-28, #837)

Only the photo step (step 9 of `hand-check-method.md`) on the live maps of 2026-12-28, each pulled fresh and compared with live before its photos were opened. The comparison with each resort's own map was not repeated. Photos: Geospatial Information Authority of Japan (`cyberjapandata.gsi.go.jp`, no robots rules, one tile at a time, no refusal). Every run and both ends of every lift were looked at by eye. A run in forest more than about 10 m beside a clear lane is moved; one nearer than that stays. No run on these five mountains was seen to cross open water.

**Six runs were moved** onto their lane, on corrected maps of Adatara, Osa and Charmant (below).

| Mountain | Live build | Runs shown | Looked at by eye | Moved | Lifts looked at | Photo year | Squares needed | Squares opened | Lift sheets needed / opened | Enlarged pictures opened |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Mizuho Highland (`mizuho-highland`) | b9c8d06a3e75 | 13 | all | 0 | 5 | 2023 | 5 | 5 | 1 / 1 | 3 early, 8 right |
| Charmant Hiuchi Snow (`charmant-hiuchi-snow`) | 544c1889c60b | 11 | all | 1 | 2 | 2019, the north part older | 1 | 1 | 1 / 1 | 23 early, 19 right |
| Adatara Kogen (`adatara-kogen`) | 7d1a57271334 | 13 | all | 2 | 3 | 2022 | 1 | 1 | 1 / 1 | 8 early, 5 right |
| Osa (`osa`) | 1f60930a49a9 | 11 | all | 3 | 5 | 2022 | 1 | 1 | 1 / 1 | 8 early, 11 right |
| Shirakaba Kogen Kokusai (`shirakaba-kogen-kokusai`) | 374c94f56ddc | 15 | all | 0 | 4 | 2013 | 2 | 2 | 1 / 1 | 13 early, 15 right |

**Pictures, counted from the session log** (the pictures really opened, against the list the drawing step made): 10 of 10 squares, 5 of 5 lift sheets, 21 of 21 run sheets. "Early" pictures were enlarged with the faulty tool (`aerial-check-japan-recheck.md`), and no position here rests on them: every run in them that was moved, or left close to the limit, was read again with `tools/dev/map_picture.py` ("right"). The right ones include two sheets of lift strips. The straight links below were looked at on 12 more cuts. A square with even a few metres of a run counts as needed.

## Corrected maps

- **Adatara Kogen: map 26d497473421, from 7d1a57271334.**
  - ジェミニ (319806445, red) lay up to 14 m beside its lane. Photo score 0.26 to 0.52, climb 0, steepest 30 m 17.7 to 17.6 degrees, 222 to 223 m. The line check accepts it.
  - アルタイル (319806447, green) lay up to 12 m beside its lane. **Written exception:** photo score 0.17 to 0.19. Climb 0, steepest 30 m 13.9 to 14.4 degrees at the same place, 297 to 300 m.
- **Osa: map 4657ab9a23c2, from 1f60930a49a9.**
  - 112651603 (blue, no name) lay up to 14 m beside its lane, in closed forest. **Written exception:** photo score 0.23 to 0.25. Climb 0.1 to 0.2 m, steepest 30 m 17.8 to 15.1 degrees, 440 to 438 m.
  - 451859164 (blue, no name) lay up to 19 m beside its clearing, in closed forest. **Written exception:** photo score 0.00 before and after. Climb 0, steepest 30 m 13.1 to 13.6 degrees, 86 to 91 m.
  - なら小径 (116906999, green) lay up to 17 m beside its road between about 320 and 450 m from its top, in closed forest. Kept under the new rule for a line in closed forest (`docs/LINE_ACCURACY.md`): photo score 0.02 before and after, climb 0.8 m as before, steepest 30 m 17.4 to 17.6 degrees, 548 to 537 m.
- **Charmant Hiuchi: map 93f5d2caa5d4, from 544c1889c60b.**
  - ヴォレー (455177726, green) cut the bends of its winding road and lay up to 20 m beside it. **Written exception:** photo score 0.38 to 0.40. Climb 2.3 to 0.4 m, steepest 30 m 20.7 to 20.6 degrees on a part that did not move, 1617 to 1735 m. Its neighbour 455177722 moved 4 m at the end they share.

The written exceptions are the controller's of 2026-12-28; it drew those four lines again on its own. Trips between all lift tops and bottoms, both ways, all four levels, with today's directions and with v1.3.0 (Adatara 60, Osa 60, Charmant 24): none lost, none with more ground above the skier's level, none over 5 minutes longer. No run lost.

## Straight links over water or a railway

A straight link is a line the map draws by itself to join a lift, a run or a place to the nearest path. Those of 25 m or more were looked at: none was seen to cross water or a railway on these five mountains. This was read from the photo only, so a small stream under trees can have been missed.

## Left uncertain

- **Mizuho Highland** (451884737, 451884721): they run mostly through forest, and the photo shows no clear lane to confirm them or move them to.
- **Shirakaba Kogen Kokusai:** the forest roads lie about 5 to 10 m beside our lines, and 142550688 reaches about 10 to 11 m for some 150 m at its east side. The lifts fit the photo within a few metres, so the map as a whole is not shifted. 142550099 is partly hidden by trees and shade.
- **Osa** (116906999): its upper, western part is a narrow path under closed trees, which the photo does not show.
- **Charmant Hiuchi:** in the south the lifts lie 5 to 9 m beside their pylons on the photo, more with height; probably the lean of the photo (row 1917 of the queue).
- **Adatara Kogen:** nothing.
