# Aerial photo check, Japan, group 6, part 18: Terakoya, Imajo 365, Owani Onsen, Shirakabako Royal Hill, Winghills Shiratori (2026-12-28, #837)

Only the photo step (step 9 of `hand-check-method.md`) on the live maps of 2026-12-28, each pulled fresh and compared with live before its photos were opened. The comparison with each resort's own map was not repeated. Photos: Geospatial Information Authority of Japan (`cyberjapandata.gsi.go.jp`, no robots rules, one tile at a time, no refusal). Every shown run and both ends of every lift were looked at by eye. A run in forest more than about 10 m beside a clear lane is moved; one nearer than that stays. Every position was read with `tools/dev/map_picture.py`. No run on these five mountains was seen to cross open water.

**One run was moved** onto its lane, on a corrected map of Winghills Shiratori (below). These were the last open Japanese mountains on the list, apart from four that are closed.

| Mountain | Live build | Runs shown | Looked at by eye | Moved | Lifts looked at | Photo year | Overview pictures needed / opened | Run sheets needed / opened | Lift sheets needed / opened | Enlarged pictures opened |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Shiga Kogen Terakoya (`shiga-kogen-terakoya`) | 16e8fad8f772 | 8 | all | 0 | 2 | 2022 | 1 / 1 | 3 / 3 | 1 / 1 | 4 |
| Imajo 365 (`365-imajo-365`) | ce5d512d0f29 | 4 | all | 0 | 4 (2 shown) | 2013 | 1 / 1 | 2 / 2 | 1 / 1 | 0 |
| Owani Onsen International (`owani-onsen-international`) | bc62d81ce15e | 14 | all | 0 | 3 | 2024, a part 2015 | 1 / 1 | 6 / 6 | 1 / 1 | 3 |
| Shirakabako Royal Hill (`shirakabako-royal-hill`) | 54fbf6d187a0 | 10 | all | 0 | 3 | before 2007 or not known | 1 / 1 | 3 / 3 | 1 / 1 | 1 |
| Winghills Shiratori (`winghills-shiratori`) | bef25b404ff2 | 12 | all | 1 | 4 (3 shown) | 2021 | 2 / 2 | 3 / 3 | 1 / 1 | 5 |

The counts are of the pictures really opened, from the session log.

## Corrected map

- **Winghills Shiratori: map 905f38f02602, from bef25b404ff2, live since 2026-12-28.** 257625752 (green, no name) lay up to 15 m beside the service road that is its lane, in closed forest, for about 60 m below the gondola's middle part. It now follows the road. Photo score 0.33 before and after, so the line check does not accept it by itself; it goes by the closed-forest rule of `docs/LINE_ACCURACY.md`: the road is seen as one continuous strip, climb 0.3 to 0 m, steepest 30 m 12.2 degrees before and after, 1,094 to 1,104 m.

Trips between all lift tops and bottoms, both ways, all four levels, with today's directions and with v1.3.0 (60): none lost, none with more ground above the skier's level, none over 5 minutes longer. No run lost.

## Straight links over water or a railway

None seen on these five mountains. This was read from the overview photos only, so a small stream under trees can have been missed.

## Left uncertain

- **Terakoya:** the first 80 m or so of 456207452 (green, the way over from Higashidateyama) lie in a belt of trees, up to about 18 m beside the clear meadow. Moving it into the meadow was tried: the climb goes from 1.3 to 1.7 m, more than the rule allows, and the photo score does not rise. A narrow dark strip runs through the trees about 5 m from the line and may be a path of its own. The line stays (row 1919 of the queue).
- **Shirakabako Royal Hill:** the photo is old, but every run except one lies on clear ground in it. The middle of 雷鳥コース (454293300, red) crosses two bends of a road, trees and bushes, up to about 35 m beside the open slope. The line may be drawn from a newer picture with a newer cut, so it stays (row 1920).
- **Owani Onsen:** 505918479 lies up to about 8 m under the trees beside its lane, and 505918474 runs along the edge of a spruce wood; both are under the limit.
- **Imajo 365:** nothing on the shown runs. The eight runs and two lifts hidden for this winter were not judged.
