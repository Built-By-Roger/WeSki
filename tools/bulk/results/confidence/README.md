# Confidence per run, against the resort's own data

Made by `python3 tools/line_compare.py run <id>` from the snapshot `tools/official/<id>.snapshot.json`
(`python3 tools/resort_snapshot.py take <id>`). One file per mountain here holds every named run with `confidence`
(high, medium, low), the reasons, and the list of things to look at. Method and rules: "Checking a map against the
resort's own data" in `docs/LINE_ACCURACY.md`. Refresh this table with `python3 tools/line_compare.py table`.

No resort feed that may be read automatically gives run coordinates today, so every position grade below comes from
the map's own evidence (aerial photo, hand trace, downhill check), not from a comparison with the resort's surveyed
line. "High" therefore means: the resort lists the run, the rating is the resort's, and the line lies on a visible cut
strip and runs downhill. "Medium" is mostly a run with no photo evidence (open bowl, glade, or a mountain where no
aerial-photo widths were made: Alta – Snowbird, Aspen Snowmass, Beaver Creek, Courchevel – Méribel).

| Mountain | Checked | Resort data used | Named runs | High | Medium | Low | To look at |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Alta – Snowbird (`alta-snowbird`) | 2026-12-15 | list | 310 | 0 | 293 | 17 | 3 |
| Aspen Snowmass (`aspen-snowmass`) | 2026-12-15 | list | 129 | 0 | 129 | 0 | 7 |
| Beaver Creek (Arrowhead Mountain) (`beaver-creek-arrowhead-mountain`) | 2026-12-15 | list | 163 | 0 | 163 | 0 | 1 |
| Big Sky (`big-sky`) | 2026-12-15 | list | 331 | 23 | 294 | 14 | 7 |
| Breckenridge (`breckenridge`) | 2026-12-15 | list | 212 | 61 | 146 | 5 | 0 |
| Copper Mountain (`copper-mountain`) | 2026-12-15 | list | 149 | 19 | 126 | 4 | 0 |
| Courchevel – Méribel (`courchevel-meribel`) | 2026-12-15 | les3vallees; list | 204 | 0 | 200 | 4 | 9 |
| Deer Valley (`deer-valley`) | 2026-12-15 | mtnpowder; list | 232 | 24 | 202 | 6 | 1 |
| Heavenly (`heavenly`) | 2026-12-15 | list | 132 | 38 | 89 | 5 | 0 |
| Jackson Hole (`jackson-hole`) | 2026-12-15 | list | 143 | 32 | 105 | 6 | 6 |
| Keystone (`keystone`) | 2026-12-15 | list | 155 | 38 | 111 | 6 | 0 |
| Killington (`killington`) | 2026-12-15 | list | 152 | 47 | 103 | 2 | 0 |
| Mammoth Mountain (`mammoth`) | 2026-12-15 | mtnpowder; list | 170 | 51 | 104 | 15 | 0 |
| Palisades Tahoe (`palisades-tahoe`) | 2026-12-15 | mtnpowder; list | 275 | 65 | 175 | 35 | 35 |
| Park City (`park-city`) | 2026-12-15 | list | 350 | 54 | 279 | 17 | 0 |
| Steamboat (`steamboat`) | 2026-12-15 | mtnpowder; list | 195 | 54 | 138 | 3 | 0 |
| Stowe (`stowe`) | 2026-12-15 | list | 129 | 53 | 74 | 2 | 1 |
| Telluride (`telluride`) | 2026-12-15 | list | 139 | 31 | 81 | 27 | 3 |
| Vail (`vail`) | 2026-12-15 | list | 211 | 33 | 178 | 0 | 0 |
| Winter Park (`winter-park`) | 2026-12-15 | mtnpowder; list | 185 | 26 | 150 | 9 | 2 |
| Zermatt – Cervinia (`zermatt`) | 2026-12-15 | list | 149 | 17 | 128 | 4 | 4 |

Maps as checked: the live maps of 2026-12-15, except Palisades Tahoe, Beaver Creek and Courchevel – Méribel, which are
this branch's local rebuilds (not uploaded).

## To look at (2026-12-15)

"Not on the map" means the resort's list has the run and the map has no line of that name. It is never a reason to
remove anything; each needs a person with the resort's map (a missing line to trace, a second name, or an area).

- **Palisades Tahoe (35):** all are feed runs that were already known as untraced (`left_untraced` in the official
  json): gates, cliffs and named lines inside bowls.
- **Courchevel – Méribel (9):** Américain (red), M (black, open), Amoureux (red; perhaps Boulevard des Amoureux),
  Vizelle-Combe (red; perhaps Chemin Vizelle-Combe Saulire), Petite Bosse (green; perhaps Petites Bosses), Moriond,
  Ourson, Sapins, Traversée (green). The "perhaps" pairs were not joined: a guess is not a source.
- **Aspen Snowmass (7):** Burn Cliffs, Cassidy's, Hang On Halvin's, Sunkiss, West Garrett (double black), Free Fall
  Glades (black), Coyote Hollow (blue).
- **Big Sky (7):** Class 5, Class 6 (double black), Final Final, Half Moon, Launcher Road, Oxbow (black), Ore Cart (blue).
- **Jackson Hole (6):** Headwall, Moran Face, Saratoga Bowl, Teewinot Face (black), Easiest Way, Fig's Cut (blue).
- **Zermatt (4):** Mittelritz, Paradise, Platte, Pre de Veau-Pirovano (red).
- **Telluride (3):** Grouse Glade (green), Heritage Trail, Nastar (blue).
- **Alta – Snowbird (3), Winter Park (2), Deer Valley (1), Stowe (1):** the resort lists a run that the map shows only
  as a second name on another line (Bookends Bowl, High Race Course, High Sunspot; Dilly Dally Alley, Sorensen Park;
  Boulder Bumps; Football Fields). Check on the resort's map that it shows one line there, not two; if two, split them
  (`separate_runs`).
- **Beaver Creek (1):** Gallagher Glade (blue).
