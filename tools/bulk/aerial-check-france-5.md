# Aerial photo check, France group 5: Sainte-Foy Tarentaise, Pralognan-la-Vanoise, Thollon-les-Mémises, Aillon-Margériaz, Balme-Vallorcine, L'Audibergue, Formiguères, Le Semnoz (2026-12-27, #837)

Only the photo step (`tools/align_trails.py`, step 9 of `hand-check-method.md`) on the live maps of 2026-12-27. **One line was moved (Sainte-Foy) and one missing piece was drawn (Aillon-Margériaz).** Photos: IGN (data.geopf.fr), read one tile at a time, no refusal. One tile at Aillon-Margériaz (the Biolles lift) gave no answer or an error (502) at first and came on a second try at 08:23 UTC.

How: as in `aerial-check-france-1.md`. Every run in forest that the program found beside the open strip, and every run in forest without a clear strip, was looked at on overview photos of the whole mountain. The doubtful ones were looked at again close up, with the line and without it.

**Corrected 2026-12-27, not looked at one by one:** of 351 runs shown, 190 were looked at. The others: 67 the program found on their strip, 6 it found beside a strip but on open ground (all looked at later the same day, nothing moved, see `aerial-check-france-10.md`), 35 on open ground without a clear strip, 53 shorter than 50 m. An earlier version of this file said that every run beside its strip was looked at; that was wrong.

| Mountain | Live build | Runs shown | Compared by the program | Looked at by eye | Moved | Lifts looked at |
| --- | --- | --- | --- | --- | --- | --- |
| Sainte-Foy Tarentaise (`sainte-foy-tarentaise`) | 4ddd1e3ec3b6 | 47 | 36 | 29 | 1 line, up to 78 m | 6 |
| Pralognan-la-Vanoise (`pralognan-la-vanoise`) | 4a45bf1864ed | 77 | 45 | 34 | 0 | 12 |
| Thollon-les-Mémises (`thollon-les-memises`) | b9ac594d7473 | 63 | 33 | 38 | 0 | 16 |
| Aillon-Margériaz (`aillon-margeriaz`) | 4afa0ad1a6d8 | 43 | 28 | 18 | 0 (92 m added) | 10 |
| Balme-Vallorcine (`balme-vallorcine`) | 5f6dd940574c | 40 | 28 | 32 | 0 | 9 |
| L'Audibergue (`l-audibergue`) | 74a6fa94ba96 | 27 | 24 | 12 | 0 | 7 |
| Formiguères (`formigueres`) | 6294371603c6 | 30 | 22 | 5 | 0 | 7 |
| Le Semnoz (`le-semnoz`) | 1f6633c8c13a | 24 | 23 | 22 | 0 | 9 |

No offset of a whole map was set. The largest best one is 25 m at Balme-Vallorcine, but there the match hardly changes (0.054 to 0.073: open mountain, no evidence). Le Semnoz has 19 m (0.380 to 0.428) and Pralognan 12 m (0.388 to 0.420): small gains, and the lift stations and roads lie on the photo.

## Corrected copies

- **Sainte-Foy Tarentaise** (`preview/saved/sainte-foy-tarentaise-chk/`, build fbbb180bbf0c, from live 4ddd1e3ec3b6): the unnamed red link between two bends of Les Charmettes (1512277694) lay straight through closed forest. A clear grass cut lies beside it, up to 78 m to the north-east. The line is now on the cut: 160 m instead of 226 m, 1693 to 1630 m, downhill all the way, steepest 30 m 26 degrees (before 33). It stays red. Both ends stay on Les Charmettes, higher up.
- **Aillon-Margériaz** (`preview/saved/aillon-margeriaz-chk/`, build f903c32d159d, from live 4afa0ad1a6d8): La Forêt (blue) stopped in the forest, 91 m before its last part (29153034 to 744099078). The resort's own piste plan (https://reservation.chamberymontagnes.com/medias/plan/plan_HD_nov_2022.png, read 2026-12-27 08:20 UTC; two readings, one of them blind) draws it as one line, and the forest road between the two parts shows on the photo. The piece is drawn there: 92 m, 6 m down, no climb, steepest 30 m 5 degrees. A drawn piece: merge first, then push.

| Mountain | Trips | Lost | More ground above the level | Over 5 minutes longer | Runs lost |
| --- | --- | --- | --- | --- | --- |
| Sainte-Foy | 264 | 0 | none | none | 0 of 47 |
| Aillon-Margériaz | 760 | 0 | none | none | 0 of 43 |

The same with today's router and with that of v1.3.0.

## Left uncertain

- **Sainte-Foy:** Plan Bois and Natur'Renard follow a road and a path in dense forest that show only in places. Natur' Crystal Dark crosses rock and deep shadow. The upper part of the northern Chapelle (837890331) goes through forest with only pieces of a track to be seen.
- **Pralognan:** Lanches (436724762) and part of Isertan lie in the deep shadow of the mountain.
- **Balme-Vallorcine:** La Louve (696377684) follows the road under the trees, seen in pieces. Most other runs cross open ground without a trace, so a photo can say little there.
- **Thollon-les-Mémises:** most runs cross open meadow without a trace. The lower station of the gondola lay outside the loaded photos; it was looked at later (`aerial-check-france-6.md`) and lies on its building.
- **Le Semnoz:** Gentianes and Chatillon wind between trees without a clear cut; Les Sapinettes follows the edge of the forest.
- **L'Audibergue, Formiguères:** the runs in forest lie on their cuts or roads.

A missing cut hides nothing here: every run and lift above stays on the map. Pralognan and L'Audibergue also wait on `after-release.md`; no copy of them was made.

## Time

Photos were read on 2026-12-27, one tile at a time, with no refusal. All overviews, close-ups and lift ends were looked at by 08:24 UTC.
