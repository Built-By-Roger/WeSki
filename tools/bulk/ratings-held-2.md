# Ratings, second pass on held mountains (2026-12-15)

Source for ten mountains: the typed data behind each resort's own interactive piste map
(`winter.intermaps.com/<map>/data?lang=de`, read with `tools/bulk/intermaps_ratings.py` from branch
`claude/ratings-switzerland-2`, without its step that dropped runs the resort rates easier). Maps rebuilt with
`tools/pipeline.py` (no `--r2`); nothing uploaded.

| Mountain | Intermaps map | Notes |
| --- | --- | --- |
| obertauern | obertauern | 113 runs harder (mostly blue to red); Gamsleiten 2 ski route to black |
| hochkar | hochkar | 6 harder (Familienabfahrt, Leckerplan); upper and lower parts aliased to the whole run |
| lachtal | lachtal | no run harder; Hirzmannn typo aliased |
| bad-kleinkirchheim | bad_kleinkirchheim | Muldenabfahrt red to black |
| riesneralm-donnersbachwald | riesneralm | list agrees with the map |
| aletsch-arena | aletsch_arena | Blausee Trail piece red to blue (resort lists Blausee blue) |
| arosa-lenzerheide | arosa_lenzerheide | Crestas blue to red; four unnamed or part-named runs aliased |
| sonnenkopf | sonnenkopf | list agrees with the map |
| turracher-hohe | turracher_hoehe | numbered names aliased (1 - Kornock etc. ambiguous, left); Landereck and Übungswiesenabfahrt rechts read easier by the resort |
| glungezer | glungezer | Kanonenrohr aliased to "Kanonenrohr und Verlängerung" (black) |

Held: nad-nadrazim-belveder (skinadrazi.cz gives only totals, 4 red and 3 blue, no run names; kudyznudy lists 3 named
runs and 2 kids' slopes, which disagrees with 7), weinebene (resort list is by lift name: "Piste Göslerlift"; no safe
match to the map's runs).
