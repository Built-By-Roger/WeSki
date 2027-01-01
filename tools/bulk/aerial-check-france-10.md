# Aerial photo check, France group 10 (the first eight of the 24 "program only"): Tignes - Val d'Isère, Chamonix Brévent-Flégère and Grands Montets, Les Deux Alpes, La Clusaz, Val Cenis, Montgenèvre, La Rosière (2026-12-27, #837)

Only the photo step (`tools/align_trails.py`, step 9 of `hand-check-method.md`) on the live maps of 2026-12-27. **Two lines were moved, both in Tignes - Val d'Isère; nothing in the other seven.** Photos: IGN (data.geopf.fr), read one tile at a time, no refusal.

How: every run with forest beside it was looked at on overview photos of the whole mountain, also the ones the program found on their strip. The doubtful ones were looked at again close up, with the line and without it. So were both ends of every lift.

| Mountain | Live build | Runs shown | Compared by the program | Looked at by eye | Moved | Lifts looked at | Photo taken | Not looked at: open ground | Not looked at: under 50 m |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Tignes - Val d'Isère (`tignes-val-disere`) | 4c5e8aff92b9 | 403 | 289 | 351 | 2 lines | 78 | 2024-08-23 | 3 | 49 |
| Chamonix: Brévent-Flégère (`brevent-flegere-chamonix`) | a31fff9c1bf5 | 67 | 53 | 63 | 0 | 18 | 2025-06-25 | 0 | 4 |
| Chamonix: Grands Montets (`les-grands-montets`) | 64c6d6b51e3e | 39 | 28 | 36 | 0 | 9 | 2025-06-25 | 0 | 3 |
| Les Deux Alpes (`les-deux-alpes`) | 120f79f19ae2 | 362 | 208 | 276 | 0 | 43 | 2024-08-09 | 17 | 69 |
| La Clusaz (`la-clusaz`) | 567498491f15 | 142 | 117 | 135 | 0 | 51 | 2025-06-29 | 0 | 7 |
| Val Cenis (`val-cenis`) | 12ac56b7184d | 178 | 127 | 157 | 0 | 32 | 2024-08-29 (Termignon 2024-08-23) | 0 | 21 |
| Montgenèvre (`montgenevre`) | 5ba1fe6b1615 | 127 | 93 | 116 | 0 | 24 | 2025-07-09 | 1 | 10 |
| La Rosière (`la-rosiere`) | 2fd3419d5bf6 | 115 | 71 | 89 | 0 | 29 | 2024-08-30 | 1 | 25 |

**Not looked at one by one:** of 1,433 runs shown, 1,223 were looked at. The other 210: 22 on open ground without a clear strip, which a photo cannot confirm, and 188 shorter than 50 m.

"Photo taken" is IGN's own flight date at one run of each mountain; at Tignes, at the two corrected places. No offset of a whole map was set: the best ones are small gains (at most 0.03, at Val Cenis), and roads, tracks and lift stations lie on the photo.

## What was moved (Tignes - Val d'Isère)

- **Triffollet** (765127824, ski route): its top lay straight through the trees and over a gorge. It is now on the track with a bridge that the photo shows, up to 45 m north-west, and leaves Diebold 24 m higher up. 1,456 m became 1,489 m; the steepest 30 m went from 31.6° to 27.2°. It stays a ski route. The bridge passes over the gorge run Vallée Perdue (56681460), so the two are no longer joined there. Queue row 1541 says what a rebuild has to keep.
- **An unnamed link** (47374432): it lay in closed forest and is now on the clear cut beside it, up to 15 m east. Both ends stay. 91 m became 97 m; the steepest 30 m went from 10.2° to 11.9°.

Trips, live map against the copy: 47,124 with today's directions and 48,360 with those of version 1.3.0. None lost, none with more or less ground above the skier's level, none more than 5 minutes longer. No run lost. Copy: `preview/saved/tignes-val-disere-chk2/`, build 85c50b7b6da0, made from live build 4c5e8aff92b9.

## What the program measured, and what the photo shows

- **La Rosière, Lauzes** (23862263, program: up to 48 m beside): on its own track; the program had found the wider road next to it. **Retour Seez et Villard** (242705461) runs over the meadows and along the forest edge as drawn.
- **La Clusaz, Les Bois** (30909790) and **Fouine** (30910656): on their cuts.
- **Montgenèvre, La Vallon** (31277387): along the shaded edge of its cut. **Baïsses** (606605454): for about 150 m the line takes the thinned strip between two tracks, up to about 25 m from the eastern one; the photo does not show which side skiers use, so it stays.
- **Les Deux Alpes, Accès Vallée Blanche** (238287346): at the edge of its strip, a few metres; stays.
- **Val Cenis, M.J. Berche** (91748225): touches the edge of its cut at one bend, a few metres; stays.

## Left uncertain

- **Tignes - Val d'Isère:** Traversée du Rogoney (450069768) goes through forest without a visible cut. The lower part of Vallée Perdue lies in its gorge and leaves no trace. Forêt (32362852) and Germain Mattis lie a few metres off.
- **La Clusaz, Myosotis** (30909791): follows a narrow path at the forest edge that shows only in places.
- **Val Cenis, L'Écureuil** (48199419) and **Termignon** (234434571): follow pieces of track between the trees; the parts in the shade of the forest cannot be confirmed.
- **Montgenèvre, Montquitaine** (1322700298, ski route): the upper part runs along the forest edge without a visible cut, the lower part on a visible path.
- **La Rosière:** the short unnamed link 1242469090 follows a faint gap in the trees.

A missing cut hides nothing here: every run and lift above stays on the map.

## Photo squares

Every shown run and lift was tested every 20 m for a missing or blank photo. No square was missing. About 80 m at the end of La Rosière's Liaison (257135174) lie outside IGN's photo, on a blank white part. At Les Deux Alpes some places are pure white (29 runs and lifts, 20 to 260 m each): glare on the glacier, where a photo shows no run anyway. The valley station of the Venosc lift at Les Deux Alpes was outside the loaded photos; it was looked at later the same day and stands at the end of the lift (`aerial-check-france-11.md`). No run is there.

## Newer than the photo

Val Cenis: the chairlift TSD6 Grand Coin (1494941115) has no top station on the photo. The photo is of 2024-08-29 and the line was first drawn in OpenStreetMap at the end of March or in early April 2026, so the lift is probably newer. It stays. Triffollet was first drawn in January 2020 and the unnamed link in 2009 or 2010, both before the photo.

## The 92 runs left over from groups 1 to 9

The program had found these 92 beside a strip but on open ground, and nobody had looked at them. All 92 were looked at close up on 2026-12-27: every one lies on open ground or on its own track. Nothing was moved. The 670 runs of groups 1 to 9 that the program found on their strip, and 297 of the 532 on open ground that have trees or shade beside them, were looked at later the same day (`aerial-check-france-strip.md`). The other 235 on open ground and the 883 shorter than 50 m are left.
