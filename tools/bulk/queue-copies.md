# Queue rows solved on a copy of the live map

Rows of `rebuild-queue.md` on the most visited mountains, looked at one by one on today's live map (#837). What a small correction can solve gets a copy; the rest stays in the queue with what was found.

## Group 1 (2026-12-28): Alta – Snowbird, Park City, Crystal Mountain, Breckenridge

| Mountain | Live before | Copy | Rows done | Rows still open |
| --- | --- | --- | --- | --- |
| Alta – Snowbird (`alta-snowbird`) | 9f16c8913372 | d94cc499a491 | 455, 718 | 681, 682, 719 |
| Park City (`park-city`) | 2929828c37f7 | 5444b3540350 | 312 | 686 |
| Crystal Mountain (`crystal-mountain`) | dbae737fea30 | none | none | 345, 693, 694, 702 |
| Breckenridge (`breckenridge`) | 217f4df8840c | none | none | 322, 323, 690 |

**Trips**, both kinds, all four levels, today's directions and v.1.3.0: 0 lost, 0 more than 5 minutes longer on both copies. Park City: no trip changes.
Alta – Snowbird: 240 with less by today's directions and 2 by v.1.3.0. In v.1.3.0, 5 of 4,900 trips for green skiers have 16 to 38 m more blue ground, of 1,613 to 3,004 m. The one looked at closely (Supreme to Thunder Tube, 2.6 minutes shorter) follows Big Dipper a little longer instead of cutting across. In return it no longer takes the made-up join of 107 m at 22 degrees to the green Creek Road, which v.1.3.0 does not count as above the level.

A made-up join over ground that steep does not count as a way "before", so this is accepted (controller, 2026-12-28).

**Tried and taken out:** new walks to Eddie's High Nowhere (row 682) and Snorting Elk (row 694). They were found on our terrain only; a new walk to a run needs a resort source (`docs/MAP_CONFIG.md`, `walks`).

`check_lost_runs`: 0 lost. tests/resorts, tests/connections and tests/run-ends pass. `check_water.py`: nothing over water that was not there before.

**Not checked:** the maps of Alta and Snowbird could not be opened again (the picture hosts do not let us read them), so rows 455 and 718 rest on the readings of 2026-12-23 and 2026-12-24. Park City, Crystal Mountain and Breckenridge are closed to us. Nothing was tried on a real phone.

## Group 2 (2026-12-28): Mammoth, Big Sky, Wolf Creek, Aspen Snowmass, Crested Butte and others

| Mountain | Live before | Copy | Rows done | Rows still open |
| --- | --- | --- | --- | --- |
| Mammoth Mountain (`mammoth`) | d2b8ddcd7f7f | 449bf38b66b4 | 284, 428 (428 was right already) | 695 |
| Big Sky (`big-sky`) | 6da113f9fc8f | b34af82cdc18 | 313 | 281, 307, 706 |
| Wolf Creek (`wolf-creek`) | 6846e4b4daa5 | a7c944538714 | 463 in part (Boundary Bowl was right already) | 340, 463, 464 |
| Aspen Snowmass (`aspen-snowmass`) | 50fdbc5f74b1 | none | 689 (was right already) | none looked at |
| Crested Butte (`crested-butte-mountain`) | 444dccac439c | none | none | 324 to 330 |
| Heavenly, Fernie, Kicking Horse | not changed | none | none | 684, 692, 697 |

- **Mammoth:** Ralphie's ends on Broadway instead of running 58 m past it.
- **Big Sky:** Mr. Ed is drawn on to the green run it ends at (30 m, level). The directions had the piece already.
- **Wolf Creek:** the way from the Alberta Lift to Knife Ridge is the Knife Ridge Staircase, by The Notch (61 m, up 18 m, then 63 m, up 7 m; at most 22 degrees). The made-up walk up the face of Staircase Glades (58 m, 36 degrees) is out. The resort's 2026 trail map prints the name and a gate at the lift top but no line, so the place is read from the map. The chutes along the ridge take 25 to 33 m of climb instead of 43 to 51.

**Trips**, both kinds, all four levels, today's directions and v.1.3.0: 0 lost, 0 more than 5 minutes longer on all three copies. Big Sky (12,640) and Wolf Creek (924): none on harder ground.
Mammoth (6,160): 25 green trips, all from the bottom of Chair 23, have more blue ground, at most 153 m by today's directions and 273 m by v.1.3.0, none on black. The piece past Broadway was a stepping stone to cut across beside Broadway; now the trip stays on Broadway, which is blue. The two looked at are 26 and 110 seconds shorter. Accepted by the controller.

`check_lost_runs`: 0 lost. tests/resorts, tests/connections and tests/run-ends pass.

**Not checked:** Wolf Creek's pages. The site did not answer, then gave a web page instead of robots.txt, so nothing there says yet that people walk along the ridge to Horseshoe Bowl (row 464). The maps of Heavenly, Crested Butte and Big Sky are closed to us. Nothing was tried on a real phone.

## Group 3 (2026-12-28): Arêches-Beaufort, and one that was not done

| Mountain | Live before | Copy | Rows done | Rows still open |
| --- | --- | --- | --- | --- |
| Arêches Beaufort (`areches-beaufort`) | ee21c6454d3a | 9bd7fc3240ac | 1542, 1544 | none looked at |
| Wolf Creek (`wolf-creek`) | a7c944538714 | none | none | 1118 |

- **Arêches-Beaufort:** Bonne Combe and La noire are marked as never groomed, as the resort's booklet of 2024-25 says. Four forest routes that are not on the resort's own map are hidden.
  1,740 trips with today's directions and with v.1.3.0: 0 lost, 0 on harder ground, 0 more than 5 minutes longer. 69 runs, 0 lost. tests/resorts, tests/connections and tests/run-ends pass.
- **Wolf Creek, Pitch's Glade (row 1118):** the resort shows it blue; it stays black on ours. With blue, 8 of 924 trips of green skiers from the Alberta Lift take more than 5 minutes longer, on foot through the trees, in both kinds of directions. None is on harder ground, 11 have less.

**Not checked:** whether the resort's booklet for 2026-27 names the same five runs. Nothing was tried on a real phone.

## Cleaning the queue (2026-12-28)

Every row of `rebuild-queue.md` that was still open was compared with the live maps of 2026-12-28, mostly by program: the ends, joins, names, colours and hidden runs that a row names were looked up on the live map. No map was changed.

- 64 rows closed because the live map is right and the repository holds the entry; 21 merged into the row that says the same thing; 19 opened again, because the change is on the live map only or was done in part.
- 1,303 rows stay open. The table at the top of the queue counts them per word.

**Not checked:** rows whose text names no way, or needs a look at the resort's map, were sorted by what the row itself says. Sources were not read again, so "high" and the word come from the notes, not from a new look at the resort.

## The eight high rows that could be done at once (2026-12-28)

| Mountain | Live before | Copy | Row | Trips, both kinds of directions |
| --- | --- | --- | --- | --- |
| Whistler Blackcomb (`whistler-blackcomb`) | df686e7fd8ee | 19ba8bc8d2da | 232 | 9,660, nothing changed |
| Palisades Tahoe (`palisades-tahoe`) | 88cf07a552f1 | 57f9ea712bea | 465 | 13,944 today, 14,620 with v.1.3.0 (84 with less hard ground) |
| Sölden (`solden`) | 17be8c7217fc | ba28b9f7c9e2 | 412 | 10,804, 562 with less hard ground |
| Marmot Basin (`marmot-basin`) | 209d0047f342 | af1b6649b5a2 | 407 | 264, 12 with less hard ground |
| Brévent-Flégère (`brevent-flegere-chamonix`) | 244a5f8c6126 | none | 409 | not needed, the live map is right |
| Anzère (`anzere`) | 2ef129517cff | e21b388374e3 | 216 | 1,300, see below |
| Aprica (`aprica`) | 063bf7ed87a8 | abc3bb90883a | 720 | 1,984, nothing worse |
| Narvikfjellet (`narvikfjellet`) | a3703da2bd1e | cc54e3d5a27b | 408 | 264, see below |

On every copy: 0 trips lost, 0 more than 5 minutes longer, no run lost; tests/resorts, tests/connections and tests/run-ends pass.

- **Whistler:** Zurdell's Glades and Wolverine Trees Glades were second drawings of the black runs Zudrell's and Wolverine Trees. The card says 522 runs instead of 524.
- **Palisades Tahoe:** the made-up join of 272 m from Lone Pine to the top of Knob Hill is out. The way is now along Knob Hill itself, on foot over the hump (154 m, 23 m up). Both pieces of Knob Hill behind it are still reached.
- **Sölden:** 15 m on foot from the foot of run 32 to the Skitunnel. With today's directions 6 trips of blue skiers to the top of Karleskogl have 29 m of red that were not there before, below what the tool counts as harder.
- **Marmot Basin:** 10 m on foot from the Knob Quad to McCready's Choice.
- **Anzère:** the last 33 m of Route des Foués lie on Les Luys, which the resort lists red. They are red only now, so 29 trips of green skiers count 33 m more red on ground they already ski. A made-up join of 86 m at 20 degrees beside it is out: without that, directions would have cut across there.
- **Aprica:** D1 goes on to the link to B (77 m, at most 5 degrees, 3 m up), and the short piece D and D1 share is shown.
- **Narvikfjellet:** 14 m on foot from the foot of Holstkleiva to the T-bar Nordlysheisen. 3 trips of green skiers have 34 m more ground one level above them (the join below the lift), below what the tool counts as harder.

**Not checked:** no resort map was opened again. Nothing was tried on a real phone.

**Charles Bozon at Brévent:** the resort's bulletin (bulletinv3.lumiplan.pro, station chamonix, read 2026-12-28 09:07 UTC) lists it as a normal black run, open, partly groomed, and the cable car as open. It says nothing of a guide or a gate. Nothing changes. The resort's own site refuses us (403).

## The copy list from the top, group 1 (2026-12-28)

| Mountain | Live before | Copy | Rows | Trips, both kinds of directions |
| --- | --- | --- | --- | --- |
| Whistler Blackcomb (`whistler-blackcomb`) | 19ba8bc8d2da | 25a6ba2229e6 | 278, 279 | 9,660, nothing changed |
| Alta – Snowbird (`alta-snowbird`) | d94cc499a491 | 6604165f6f2c | 616, 910 | 4,900, nothing changed |
| Le Grand Massif (`le-grand-massif`) | 1ca9c21eff22 | 493ebdde106f | 833 | 34,584, nothing changed |
| Arosa Lenzerheide (`arosa-lenzerheide`) | 0367a389767d | 9c060b1a9e65 | 4 | 18,240, 186 with less hard ground |
| Mammoth Mountain (`mammoth`) | 449bf38b66b4 | none | 418 not done | |

On every copy: 0 trips lost, 0 on harder ground, 0 more than 5 minutes longer, no run lost; tests/resorts, tests/connections and tests/run-ends pass.

- **Whistler:** Flute Bowls Access ends on Rhapsody Bowl (80 m shorter), Secret Bowl on the Secret Bowl Traverse (40 m shorter).
- **Alta – Snowbird:** the way from Path To Paradise to Blue By You is 18 m at 9 degrees instead of 5 m at 47. The lower 776 m of High Traverse no longer say that they are not on the resort's list.
- **Le Grand Massif:** Connexion (green, a guess) ends where it meets the next piece (14 m shorter).
- **Arosa Lenzerheide:** Crapera is red for the first 350 m, down to the Scharmoin station, and blue for the 2,928 m below, as 21b and 21c on the resort's map 2026/27. The map was read again today, and by a second AI reader who had only the picture.
- **Mammoth, end of Main Park (row 418), and two drag lifts at Arosa (row 771): not done.** Both wait for a better source from the resort.

**Not checked:** the maps of Whistler, Alta and Le Grand Massif were not opened again. Nothing was tried on a real phone.

## The copy list from the top, group 2 (2027-01-01)

| Mountain | Live before | Copy | Rows | Trips, both kinds of directions |
| --- | --- | --- | --- | --- |
| Les Deux Alpes (`les-deux-alpes`) | f4bcdfe2090b | f8191361c3f5 | 286 | 14,620, nothing changed |
| Fernie Alpine (`fernie-alpine`) | 9729f49a879c | c4a1381a7753 | 656 | 760, nothing changed |
| Taos Ski Valley (`taos-valley`) | ec04fa6c0e1c | 73a9cde30960 | 659 | 1,512, nothing changed |
| Mount Hotham (`mount-hotham`) | 3bb28f227798 | eeca1ceb844a | 146 | 1,512, nothing changed |
| Trysil (`trysil`) | e34b5855be6a | none | 757 not done | |

On every copy: 0 trips lost, 0 on harder ground, 0 more than 5 minutes longer, no run lost; tests/resorts, tests/connections and tests/run-ends pass.

- **Les Deux Alpes:** Toura ends where Aiguille rouge begins (40 m shorter). The walk from its old end now starts there: without it, one trip was more than 5 minutes longer.
- **Fernie Alpine:** the join to the top of High Saddle is bent round the dip: 71 m, at most 17 degrees, 8 m up, instead of 60 m, 28 degrees, 14 m up.
- **Taos:** the way out of Wild West Glade is bent round the bump: 154 m, at most 12 degrees, 1 m up, instead of 132 m, 25 degrees, 8 m up.
- **Mount Hotham:** "Inititation" is now called Initiation.
- **Trysil (row 757), not done:** the resort's map 2026/27, read today, draws the runs from the top of the two drag lifts and shows no place to let go before it.

**Not checked:** the two bent joins follow our terrain, not a line anyone has skied for us; the maps of Les Deux Alpes, Fernie, Taos and Mount Hotham were not opened again. Nothing was tried on a real phone.

## The copy list from the top, group 3 (2027-01-01)

| Mountain | Live before | Copy | Rows | Trips, both kinds of directions |
| --- | --- | --- | --- | --- |
| Stevens Pass (`stevens-pass`) | f9d436bc92d0 | f0916a7a0c13 | 623 | 1,512, nothing changed |
| White Pass (`white-pass`) | 3a1ded9bd549 | 37507010c222 | 624 | 480, nothing changed |
| Andermatt-Sedrun (`skiarena-andermatt-sedrun`) | 51497972126e | d11840153a9d | 620 | 2,244, nothing changed |
| Revelstoke (`revelstoke-mountain`) | d5703f744888 | 3754c3d8aff3 | 28 | 364, nothing changed |
| Lost Trail (`lost-trail`) | 89bc1ef568bf | 4db4754fefb2 | 147 | 480, nothing changed |
| Whitewater (`whitewater`) | 3311b3fc71be | none | 652 not done | |

On every copy: 0 trips lost, 0 on harder ground, 0 more than 5 minutes longer, no run lost; tests/resorts, tests/connections and tests/run-ends pass.

- **Stevens Pass:** the join from Tye Cliffs/Chutes to Tye Bowl leaves lower down: 54 m at 14 degrees instead of 22 m at 50.
- **White Pass:** the join from Rock Slide Chute to Rock Slide leaves lower down: 32 m at 3 degrees instead of 24 m at 48.
- **Andermatt-Sedrun:** three made-up joins at up to 53 degrees from the top of the hidden Militärbahn Oberalp are out. Directions never told them.
- **Revelstoke:** Critical Path is black down to the first crossing with Greenhorn (574 m) and blue below (1,393 m), as on the resort's winter map 2026-27, read again today. A second AI reader who had only the picture read the same, and the resort's list has the run blue.
- **Lost Trail:** "Bill's Run" is now called Bill's Bluff, as on the resort's map.
- **Whitewater (row 652), not done:** the gentle way to Trash Traverse and Faceplant is 250 m, over our limit of 200 m, and goes through about 150 m of closed forest. The join stays as it is. The resort's two addresses send on to each other, so its map could not be opened.

**Not checked:** the maps of Stevens Pass, White Pass, Andermatt-Sedrun and Lost Trail were not opened again. Nothing was tried on a real phone.

## Six mountains from the open rows (2027-01-01)

| Mountain | Live before | Copy | Rows | Trips, both kinds of directions |
| --- | --- | --- | --- | --- |
| Nassfeld (`nassfeld-mokrine`) | f6db02cc313a | d1a79b94e574 (`-chk2`) | 16 | 6,160, 181 with less hard ground, 1 over 5 minutes longer |
| Roccaraso (`roccaraso-rivisondoli`) | c149481fcbff | c2e34d2cc89c (`-chk`) | 14 | 6,160, nothing changed |
| Planai & Hochwurzen (`planai-hochwurzen`) | fb578b287c2d | aa045aafe87e (`-chk3`) | 235, 1873 in part | 4,900, nothing changed |
| Zao Onsen, Thredbo, Hochzillertal-Hochfügen | not changed | none | 20, 989, 749, 751 looked at | see below |

On every copy: 0 trips lost, 0 on harder ground, no run lost; tests/resorts, tests/connections and tests/run-ends pass; the run and lift counts on the cards stay the same.

- **Nassfeld:** Bobo-Skiweg Tressdorfer Alm (46) is blue for 1,412 m; the last 131 m, which are also the red link to Tressdorfer Alm, stay red. Steepest 30 m of the blue part: 19.5 degrees.
  The longer trip (foot of the Sonnleitn chair to the top of the Schlanitzer Babylift, green skiers) has 646 m less red and takes 37 minutes instead of 28, with 324 m more on foot (135 m with v.1.3.0).
- **Roccaraso:** Paradiso (64) is blue for its last 949 m, below the junction with 69 and 79; the 1,200 m above stay red. Steepest 30 m of the blue part: 14.4 degrees. The cut is a new point (node 436) on the line of Paradiso.
- **Planai:** two short unnamed lines were a second drawing of the black Skiweg zur Jagerabfahrt and are hidden.
- **Zao Onsen, row 20:** not done. The line has neither name nor number, and its place alone is not enough to make a run easier.
- **Lifts that stay as they are** (rows 749, 751, 981, 989): with the directions of 2027-01-01 some trips would still get more ground above the level.
- **Nassfeld, blue 52 (row 488):** the resort's list, its panorama and the photo of 2025 agree on where it runs. It is not drawn yet, because our heights are from before the forest was cut there and make it 33.5 degrees steep.

**Sources read again on 2027-01-01, 14:02 UTC:** https://www.nassfeld.at/de/Winter-World/Sun-Ski-World/Skigebiet-Nassfeld/Pisten, https://www.nassfeld.at/media-archive/Nassfeld_Ski_Panorama_2025-26.png and https://roccaraso.net/wp-content/uploads/skimap_web-skipass-altosangro-2.jpg. An independent reader had read both runs the same way in December 2026.

**Not checked:** no map of Planai, Zao Onsen, Thredbo or Hochzillertal was opened. Nothing was tried on a real phone.

## The copy list from the top, group 4 (2027-01-01)

| Mountain | Live before | Copy | Rows | Trips, both kinds of directions |
| --- | --- | --- | --- | --- |
| Riserva Bianca (`riserva-bianca`) | 3706fffae68a | 52820b1402dd | 31, 32 | 2,520, 54 with less hard ground |
| Greek Peak (`greek-peak-mountain`) | 2e9840c20764 | bbaaf5712dc3 | 293 | 612, nothing changed |
| Schönried - Saanenmöser - Zweisimmen - St. Stephan (`schonried-saanenmoser-zweisimmen-st-step`) | 0d39d9e496ba | f1fae664b150 | 660 | 1,984, nothing changed |
| Bormio (`bormio`) | b8b83feefe9a | dca90e8c1839 | 439, the name | 1,104, nothing changed |

On every copy: 0 trips lost, 0 on harder ground, 0 more than 5 minutes longer, no run lost; tests/resorts, tests/connections and tests/run-ends pass.

- **Riserva Bianca:** the resort's map 2026-27 and the typed list on it (riservabianca.it, read again today) split two runs:
  - Gegia (7 Maneggio): "7 alta" red, "7 bassa" blue. The list: Maneggio alta red, Maneggio bassa blue. Blue from 250 m down; its steepest 30 m is 14 degrees.
  - Vallone dei Pastori (30A): "30A alta" black, "30A bassa" red. The list prints a black and a red dot. Red from 400 m down; its steepest 30 m is 22 degrees.
  - Both places were read on 2026-12-23 by two AI readers, the second with only the picture.
- **Greek Peak:** Keres ends where it meets Thanatos (28 m shorter).
- **Schönried:** a made-up join of 102 m, 27 degrees, 19 m up, beside the bridge at Oeschseite is out. Directions never told it.
- **Bormio:** the drag lift "Baby 2000" is now called The Jungle, as number 11 on the resort's map and lift list (bormioski.eu, read today; the map file is of November 2025). The snowpark of that name is still missing.

**Not checked:** the maps of Greek Peak and Schönried were not opened again. Nothing was tried on a real phone.

## The copy list from the top, group 5 (2027-01-01)

| Mountain | Live before | Copy | Rows | Trips, both kinds of directions |
| --- | --- | --- | --- | --- |
| Mad River Glen (`mad-river-glen`) | ea61883498b7 | e780f17feff1 | 38 | 180, nothing changed |
| Coronet Peak (`coronet-peak`) | f376bca5cc63 | e6c9a212b0a9 | 152 | 480, nothing changed |
| Disentis (`bergbahnen-disentis`) | f0008f4e2eed | c65fccb0a78c | 214, the spelling | 1,104, nothing changed |
| Ishiuchi Maruyama (`ishiuchi-maruyama`) | 4b030a39b00f | 423c5b925294 | 228 | 1,300, nothing changed |

On every copy: 0 trips lost, 0 on harder ground, 0 more than 5 minutes longer, no run lost; tests/resorts, tests/connections and tests/run-ends pass.

- **Mad River Glen:** the first 150 m of Snail, down to just above the Birdland Chair, are green, as on the resort's map 2026-27 (read on 2026-12-23 by two AI readers, the second without names or levels; not opened again today). Steepest 30 m: 12 degrees.
- **Coronet Peak:** Express Way, Million Dollar and Lunch Rocks, as the resort writes them.
- **Disentis:** "Plauca Lai Alv: La Nera" is now Plaunca Lai Alv: La Nera. The two lines now share one name, so the card says 29 runs instead of 30. The known doubled pair is in the connection test's list under the new name too.
- **Ishiuchi Maruyama:** an unnamed second drawing (507 m) of the lower part of メルヘンコース is hidden.

**Not done:** drag lifts at Sudelfeld (747), La Bresse (752) and Heuberg (756) wait for a resort's map that shows where skiers let go. Kals (58) is closed: nothing shows that the 42 m are blue.

**Not checked:** no resort map was opened again for this group. Nothing was tried on a real phone.

## The copy list, outside Europe, group 6 (2027-01-01)

| Mountain | Live before | Copy | Rows | Trips, both kinds of directions |
| --- | --- | --- | --- | --- |
| Marmot Basin (`marmot-basin`) | af1b6649b5a2 | f2757e17498b | 1569 | 264 |
| Mt. Baker (`mt-baker`) | dcf04d02869e | e83da348052b | 1567 | 760 |
| Mt. Rose (`mount-rose-tahoe`) | f88d41a9837e | f7ba4d206f4f | 1566 | 480 |
| Mont Sutton (`mont-sutton`) | 47deace0a36d | 147f7792702c | 1571 | 364 |
| Mont Orford (`mont-orford`) | 1f05e70ff061 | b09393106928 | 1573 | 480 |

On every copy: 0 trips lost, 0 on harder ground, 0 more than 5 minutes longer, no new node, no lift and no way down lost; tests/resorts, tests/connections and tests/run-ends pass.

- **Marmot Basin:** Paradise Quad 9.5 to 4.6 minutes, Knob Quad 7.0 to 7.9. **Mont Sutton:** lift II 8.1 to 3.9. **Mont Orford:** Alfred-Desrochers 9.3 to 8.8. Sources: `slow-chairs-na.md`.
- **Mt. Baker:** Inside Cliff Boundary Run (three ways) is hidden, 35 runs on the card instead of 36. **Mt. Rose:** Comstock Glade is hidden, 74 instead of 75. An owner decided both on 2026-12-30 (`unlisted-runs-2.md`).

**Not checked:** the resorts' pages were not opened again, they were read on 2026-12-30. Nothing was tried on a real phone.

## The copy list, outside Europe, group 7 (2027-01-01)

| Mountain | Live before | Copy | Rows | Trips |
| --- | --- | --- | --- | --- |
| Snow Valley (`snow-valley-mountain`) | 07dfc31d4a4e | 8fdd212a8d6f | 1570 | 760 |
| Alpental (`alpental`) | 765f8a8fc18c | 9fbdfe308cae | 295, 296 | 264 |
| Lookout Pass (`lookout-pass`) | a5497a32111b | ee950bb177ae | 1574 | 180 |
| Canaan Valley (`canaan-valley-west-virginia-231b2f`) | 3cb6fd53730e | bced6ae79c42 | 1565 | 264 |

On every copy, with both kinds of directions: 0 trips lost, 0 more than 5 minutes longer; tests/resorts, tests/connections and tests/run-ends pass. No trip has more ground above the level, except at Snow Valley.

- **Snow Valley, NOT live:** the copy is held back (2027-01-01) until directions stop trading minutes for ground above the level; row 1570 says "release". Chair 1 is a fast chair, 9.7 to 4.7 minutes. Because the true time is shorter, today's directions send 19 green trips over it, with 235 m of blue instead of 151 m (84 m more). With v.1.3.0 no trip has more, and 26 have less.
- **Alpental:** High Traverse ends at Hoadleys (39 m shorter), Homework at Debbie's Gold (30 m shorter). The walk that led to the old end of Homework now leads to Debbie's Gold, on the same ground.
- **Lookout Pass:** Eagle Peak 11.3 to 12.3 minutes.
- **Canaan Valley:** Upper and Lower Prophecy Glades are hidden, 35 runs on the card instead of 37. Lower Prosperity used to end on them and would have had no way out. It now leads to B Slope: 72 m, 4 degrees, no climb (new node 184, at -79.441665, 39.007613). The resort's map 2026, opened again today, draws Prosperity coming out on open ground beside B Slope.

**Not done:** ノース at Hakuba Iwatake (1521) stays red. The resort's map draws it green, but its list gives it 2 of 5 where its green run East has 1, and two levels easier needs a second source that says so.

**Not checked:** the pages with the ride times were not opened again, they were read on 2026-12-30. Nothing was tried on a real phone.

## The photo rows of Europe (2027-01-01)

Rows in France and Austria that asked for a look at the aerial photo, looked at on the photos of the IGN (data.geopf.fr) and basemap.at, one tile at a time.

| Mountain | Live before | Copy | Row | New node on a run | Trips, both kinds of directions |
| --- | --- | --- | --- | --- | --- |
| Golm (`golm`) | 7ecd6931d670 | cead7f3ece1b (`-chk`) | 1878 | none | 612: 9 with less above the level, none with more, none over 5 minutes longer |
| Galtür (`galtur`) | aec83379cd36 | afe6b867a322 (`-chk`) | 1880 in part | none | 612, nothing changed |

On both: 0 trips lost, no shown run lost; tests/resorts, tests/connections and tests/run-ends pass.

- **Golm:** the practice drag lift Innerbach stands on its masts now, up to 22 m from where it was.
- **Galtür:** the new Kopsseebahn takes 4.2 minutes instead of 7.5, the Breitspitzbahn 5 instead of 6, as the resort's own lift page says (https://www.galtuer.com/de/winter/skigebiet-silvapark/geoeffnete-anlagen?type=lift, read 2027-01-01 at 15:08 UTC).
- **No change after the photo:** rows 1185, 1186, 1206, 1380, 1386, 1449, 1505, 1861, 1868 (b) and 1875. What each photo shows is in its row; the rows now say what they still need, a new extract or the resort's word.
- **Still "photo" in Austria and France:** Saalbach, Galtür, Glungezer and Sainte-Foy wait for a photo newer than the lift or link, SkiWelt for one without the shade.
- Golm and Galtür are live since 2027-01-01.

## Easy runs that begin on a harder one: the search, and the first two maps (2027-01-01)

On some maps our line gives the first metres of an easy run to the harder run beside it, so directions never send an easy skier down it. `tools/harder_way_in.py` lists such places; what has to be true before one is changed is in "An easy run that begins on a harder one" in `docs/TRAIL_RATINGS.md`.

| Mountain | Live before | Copy | Rows | New node on a run | Trips, both kinds of directions |
| --- | --- | --- | --- | --- | --- |
| Brandnertal (`brandnertal-brand-burserberg`) | 4cc97bb386e0 | 224cbda6330f (`-chk`) | 273 | none | 1,104: 48 with less above the level, none with more, none over 5 minutes longer |
| Park Snow Donovaly (`park-snow-donovaly`) | 6309e889026c | ed6b8f2bc4cc (`-chk`, live since 2027-01-01) | 1190 in part | none | 3,784, nothing changed |

On both: 0 trips lost, no shown run lost; tests/resorts, tests/connections and tests/run-ends pass.

- **Brandnertal:** the first 210 m of run 8 (30584477) are blue, as on the resort's leaflet for 2026/27 and in its winter report. They were red. **Merge first, then push.**
- **Donovaly:** run numbers only, as on the resort's own winter map. No level changed.

**Not checked:** nothing was tried on a real phone.

## The copy list, outside Europe, groups 8 and 9 (2027-01-01)

| Mountain | Live before | Copy | Rows | Trips, both kinds of directions |
| --- | --- | --- | --- | --- |
| Giants Ridge (`giants-ridge`) | 5339b878268c | 08d6f71604c4 | 149 | 480 |
| Snow King (`snow-king-mountain`) | 2bf9f9f62841 | b3650138d167 | 154 | 480 |
| Owl's Head (`owl-s-head`) | 692bcb4c0321 | fe5d505f35f8 | 299 | 264 |
| Mont Ste. Marie (`mont-ste-marie`) | 8ef6daee1901 | 10881cefc48c | 1568 | 60 |
| Mont Orignal (`mont-orignal`) | ece2ca9d0403 | ae35f40d0785 | 1572 | 60 |
| Diamond Peak (`diamond-peak`) | 6442a2b7e276 | 311333d91aba | 999 | 264 |
| Charmant Hiuchi (`charmant-hiuchi-snow`) | 93f5d2caa5d4 | 3f8e3c741c91 | 142 | 24 |
| Gorny Vozdukh (`gorny-vozdukh-mountain-air`) | 7959416facfd | 1aabf7c6efbd | 97 | 264 |
| 羌人谷 (`resort-sichuan-4bed4a`) | bb1fbd9a3efc | 9a612accef30 | 614 | 24 |

On every copy: 0 trips lost, 0 on harder ground, 0 more than 5 minutes longer, no run lost; tests/resorts, tests/connections and tests/run-ends pass.

- **Names:** Innsbruck and Innsbruck Race (Giants Ridge), Wolverine (Snow King, 35 runs on the card instead of 34), Rue Radar (Mont Ste. Marie, 23 instead of 24, because two pieces now share the name), Ridge Chair and Corkscrew (Diamond Peak).
- **Owl's Head:** Panorama ends at Link, 89 m shorter. **Mont Orignal:** lift A 6.9 to 3.3 minutes.
- **Charmant Hiuchi:** メール is black for 648 m, then red (new node 37). Read today on the resort's course map by two AI readers, the second with only the picture. Steepest 30 m of the red part: 19 degrees.
- **Gorny Vozdukh:** Динамо is black for 667 m, then red (new node 501). The resort's typed list has the whole run red, and its schematic draws it as its own line, both read on 2026-12-23. Its page did not answer today. Steepest 30 m of the red part: 19 degrees.
- **羌人谷:** the join between the two unnamed runs starts further down: 54 m at 11 degrees instead of 42 m at 25 (new node 43).

**Not done:**
- Snow Ridge (419): no resort source shows the top of South Park as blue, so it stays black.
- Osorakan (651): every gentler join starts at least 125 m down the red 立山平コース, so green skiers would get red ground.
- Gala Yuzawa (654): without the two steep joins, v.1.3.0 sends 3 trips of blue skiers over 113 m of red. Today's directions change nothing.
- Bluewood (176): nothing to do, the planned lift line has been off the live map since the rebuild of 2026-12-22.

**Not checked:** except for Charmant Hiuchi, no resort page was opened again. Nothing was tried on a real phone.

## Rows that waited for the resort, outside Europe, group 1 (2027-01-01)

| Mountain | Live before | Copy | Rows | Trips, today's directions |
| --- | --- | --- | --- | --- |
| Deer Valley (`deer-valley`) | 5e079352f1b6 | 4d204d17f91c | 264 | 8580 |
| Palisades Tahoe (`palisades-tahoe`) | 57f9ea712bea | 575285ac8c4d | 467, 469, 560 | 13944 |

On every copy, with today's directions and those of v.1.3.0: 0 trips lost, 0 on harder ground, 0 more than 5 minutes longer, no run lost; tests/resorts, tests/connections and tests/run-ends pass. At Deer Valley 33 trips have less hard ground.

- **Deer Valley:** an unnamed green line through Empire Bowl (10160059) is hidden: the resort's 2026-27 map draws none there. Three short links to Pearl turn from green to blue, as on the map. Both read by two AI readers, the second with only the picture.
- **Palisades Tahoe:** three joins follow the ground instead of a straight line: Alpine Bowl to Sun Bowl, The Keyhole to Terry's Return, Granite Chief Peak to Granite Glades. The exact lines of the last two come from our terrain only, and Granite Glades is not printed on the resort's map.
- **No copy needed:** Mammoth (267), St. Moritz is green from end to end on the resort's beginner map. Telluride (471) and Palisades Tahoe (466) are right on the live map.

**Not checked:** The map PDFs of Sunday River (942) are closed to us. Nothing was tried on a real phone.

## Rows that waited for the resort, outside Europe, group 2 (2027-01-01)

| Mountain | Live before | Copy | Rows | New node on a run | Trips, both kinds of directions |
| --- | --- | --- | --- | --- | --- |
| Arizona Snowbowl (`arizona-snowbowl`) | 32ffdb9f3156 | fa8b8cfeb910 | 688 | none | 480, nothing changed |
| Schweitzer (`schweitzer-mountain`) | a9a426cb3de1 | f9a762b59d6a | 413 | none | 760: 62 with less hard ground (61 with v.1.3.0), 36 more than 5 minutes longer |
| Mission Ridge (`mission-ridge`) | 085bfe1a3a6a | ebe51a064080 | 430 | none | 364, nothing changed |

On every copy: 0 trips lost, no run lost, and 0 trips on harder ground but one; tests/resorts, tests/connections and tests/run-ends pass. The one is at Schweitzer with v.1.3.0: a green skier from the top of the T-bar to the bottom of Stella gets 2355 instead of 2336 m of blue.

- **Schweitzer:** Little Blue Ridge Run leads on to Cedar Park and the Stella lift, as the resort's map draws it. The longer trips are for green and blue skiers from the T-bar: they now stay on blue runs most of the way instead of crossing up to 430 m of expert ground, and take up to about 23 minutes more. The link is 298 m, longer than a made-up link may be, but it lies on the resort's drawn line.
- **Arizona Snowbowl:** the hike to the Upper Bowl starts at the gondola, 71 m up instead of 145.
- **Mission Ridge:** Jackson's is reached on foot from Central 1.

**Looked at, no copy:** Mission Ridge (619), Alyeska (617), Brundage (687), Taos (521, 734), Alta (460, 681, 682), Mt. Bachelor (704). The reasons are in the rows.

**Not checked:** nothing was tried on a real phone.

## Rows that waited for the resort, outside Europe, group 3 (2027-01-01)

| Mountain | Live before | Copy | Rows | New node on a run | Trips, both kinds of directions |
| --- | --- | --- | --- | --- | --- |
| Whiteface (`whiteface`) | a43cdee6b32c | 70f38f7e7181 | 650 | none | 924, nothing changed |
| The Remarkables (`the-remarkables`) | 493a7e1476f7 | 915344ec3549 | 1067 in part | none | 364, nothing changed |
| Mount Hutt (`mount-hutt`) | 569b7f6e71db | 3115c54ff0ec | 1068 in part | none | 180: 6 with less hard ground today, 0 with v.1.3.0 |
| Las Leñas (`las-lenas`) | 9215e1114f87 | e597049eebe2 | 1072 in part | none | 1300: 13 with less hard ground today, 0 with v.1.3.0 |
| White Pine (`white-pine`) | 41260bc3f1ea | none, dropped | 1009 | | |

On every copy, with both kinds of directions: 0 trips lost, 0 on harder ground, 0 more than 5 minutes longer, no run lost; tests/resorts, tests/connections and tests/run-ends pass.

- **Whiteface, The Remarkables, Mount Hutt, Las Leñas:** nine made-up links go round on the ground instead of straight over it, at most 18 degrees instead of up to 30. Where they run rests on our terrain only.
- **White Pine:** the copy only changed a spelling (Lower and Upper Freemont), read on a site whose robots.txt names us. Dropped on 2027-01-01 by the stricter reading; the live map stays.
- Rows 1005, 1006, 1007 and 1013 only wait for new map data: their word is "extract" now.

**Not checked:** no resort page was opened for this group; the sites of The Remarkables and Mount Hutt are closed to us. Nothing was tried on a real phone.

## Rows that waited for the resort, outside Europe, group 4 (2027-01-01)

| Mountain | Live before | Copy | Rows | New node on a run | Trips, both kinds of directions |
| --- | --- | --- | --- | --- | --- |
| Black River Basin (`black-river-basin`) | 754e3f21c80a | 675e62b39ca5 | 1016 in part | none; cut at node 56 | 112, nothing changed |
| Mount Washington Alpine (`mount-washington-alpine`) | ed938f895636 | none | 519, live is right | | |
| Eaglecrest (`eaglecrest`) | b31e5c42ab6b | none | 691, live stays | | |

On the copy, with both kinds of directions: 0 trips lost, 0 on harder ground, 0 more than 5 minutes longer, no run lost; tests/resorts, tests/connections and tests/run-ends pass.

- **Black River Basin:** the old name Steiger's Mill is gone. The run is Draw Stroke down to the crossing with the lift and Yooperlite below, both black as before. The app counts 20 runs instead of 19.
- **Mount Washington Alpine:** the way along the ridge is joined on today's map, and the resort's map shows it blue.
- **Eaglecrest:** the gentler way up to Vertigo follows a run that the resort's map shows only downhill. Today's way stays.
- Rows 1012, 1017, 1018, 1104 and 1105 only wait for new map data: their word is "extract" now.

**Not checked:** the map of Black River Basin was not opened again today. Nothing was tried on a real phone.

## Rows that waited for the resort, outside Europe, group 5 (2027-01-01)

| Mountain | Live before | Copy | Rows | New node on a run | Trips, both kinds of directions |
| --- | --- | --- | --- | --- | --- |
| The Summit at Snoqualmie (`three-summits`) | d317195f5d11 | b32135e745cb | 269 | none; cut at node 461 | 3,120: 38 with more ground above the level, 11 over 5 minutes longer, see below |
| Fernie Alpine (`fernie-alpine`) | c4a1381a7753 | a513e76e4fe6 | 692 | 639 on Freeway | 760, nothing changed |
| Crested Butte (`crested-butte-mountain`) | 444dccac439c | 8a344380f2de | 634 | none | 1,740, nothing changed |
| Taos (`taos-valley`) | 73a9cde30960 | none | 521, 734 | | |
| Kicking Horse (`kicking-horse`) | b88d6f54adb3 | none | 697 | | |

On every copy, with both kinds of directions: 0 trips lost, no run lost; tests/resorts, tests/connections and tests/run-ends pass.

- **The Summit at Snoqualmie:** the first 341 m of Wildside Cat Track, from the top of the Wildside chair to where the blue way begins, are black instead of blue. The resort's Summit West map of 2026 has only black symbols there. A second AI reader who had only the picture read black too; both readings are "probable". The ground did not change, only its level: from the top of the chair, 19 trips of blue skiers now count up to 149 m more black, and 19 trips of green skiers up to 46 m more black with about 118 m less blue. 11 blue trips from the foot of the chair avoid it and take about 7 minutes longer. The cut that row 269 planned (blue above, black below) was the wrong way round.
- **Fernie:** Window Chute #2 is reached from Freeway on skis, as on the resort's map of December 2026, instead of a climb of 33 m from Window Chute #1. Where exactly the link runs rests on our terrain. Green and blue skiers then have 231 m less black on the way to it (checked from the top of the White Pass chair). A black skier from there who asks for this double black run is now sent over 146 m of double black (Corner Pocket) and arrives after 10 minutes instead of 39 without any.
- **Crested Butte:** the link to Upper Forest goes round on the ground: at most 17 degrees instead of 28. Terrain only; the resort's site is closed to us.
- **Taos:** a bent link was tried and not kept: it would send green and blue skiers through a chain of made-up links.
- **Kicking Horse:** the map of December 2026 shows no way to the runs of T2.
- The ski patrol numbers in the app for Fernie and Kicking Horse are the ones printed on these two maps.

**Not checked:** the lines and levels of Fernie and Kicking Horse were not compared with the new maps again. Nothing was tried on a real phone.

## Rows that waited for the resort, outside Europe, group 6 (2027-01-01)

| Mountain | Live before | Copy | Rows | New node on a run | Trips, both kinds of directions |
| --- | --- | --- | --- | --- | --- |
| Jackson Hole (`jackson-hole`) | bc60009f4df6 | a75267d4237b | 885 | none; cut at node 234 | 2,244, nothing changed |
| Killington (`killington`) | 12c961449fd6 | 9be475fcd119 | 975 | none | 3,120, nothing changed |
| Bretton Woods (`bretton-woods`) | 754a518b173d | none | 353, live is right | | |
| Purgatory (`purgatory`) | 1c44e92669d3 | none | 486, 964 | | |
| Winter Park (`winter-park`) | 651ea7902bfe | none | 306 | | |

On both copies, with both kinds of directions: 0 trips lost, 0 on harder ground, 0 more than 5 minutes longer, no run lost; tests/resorts, tests/connections and tests/run-ends pass.

- **Jackson Hole:** the way from just below the top of the Apres Vous chair to Upper Werner is called Easiest Way, as on the resort's map; the rest stays Togwotee Pass Traverse. Both are blue as before. The same copy hides the ten ways beyond the boundary that an owner agreed to (#1117, #1118): Rock Springs Bowl, Cody Bowl, Powder 8, Pucker Face, Four Shadows and No Shadows. No other run loses its way in or out, South Hoback included. The app counts 141 runs.
- **Killington:** the Snowdon Quad has four seats, not three. Its ride time was not changed.
- **Bretton Woods:** the planned cut of Peppersass is not needed; our line ends where the resort's map ends it.
- **Purgatory:** the upper part of Deadspike is blue on the map, but the blue way on from it is missing on ours, and the map does not show where Lower Paul's Park begins. Both stay black.

**Not checked:** the other lines of these maps were not compared again. Nothing was tried on a real phone.

## Easy runs that begin on a harder one, outside Europe, group 1 (2027-01-01)

`tools/harder_way_in.py` over the 650 live mountains outside Europe found 325 places (a way in counted once); 105 are too steep for the easier level and stay. The other 220, on 151 mountains, are checked biggest mountains first. A piece gets easier only when all four conditions in `docs/TRAIL_RATINGS.md` hold.

| Mountain | Live before | Copy | Place | New node on a run | Trips, both kinds of directions |
| --- | --- | --- | --- | --- | --- |
| Wolf Creek (`wolf-creek`) | a7c944538714 | b826e155e582 | Park Avenue | none; cut at node 132 | 924: 22 with less ground above the level, none with more |
| Sun Peaks (`sun-peaks`) | 053d96a462ee | none | three, all stay | | |
| Deer Valley (`deer-valley`) | 4d204d17f91c | none | one, stays | | |
| Palisades Tahoe (`palisades-tahoe`) | 575285ac8c4d | none | one, stays | | |
| Alta - Snowbird, Steamboat | not opened | none | five, all stay | | |

On the Wolf Creek copy: 0 trips lost, 0 more than 5 minutes longer, no run lost; tests/resorts, tests/connections and tests/run-ends pass.

- **Wolf Creek:** the first 170 m from the Alberta Lift are Park Avenue, blue, not Coyote Park Trail, black. The resort's map of 2026 draws the two beside each other from the lift top, the grooming report of 2027-01-01 has Park Avenue under Blues, a second AI reader with only the picture agrees, and the steepest 30 m are 13 degrees. Coyote Park Trail stays black from where Park Avenue turns away. The cut is in the config. Scrambler over the first 158 m of Lower Windjammer stays black: the map draws that piece blue, but the report lists neither run.
- **Sun Peaks (map 2026-27):** Ausfahrt to our lower East Village Skiway, and Highway 22 to Mid-Mountain Cat Track, stay: the resort's map shows neither easier run there. Shortcut over Broadway (84 m, 18 degrees) stays: on the map Shortcut's blue line begins beside the top of Broadway, and the piece above it is not drawn.
- **Deer Valley (map 2026-27):** the map draws upper Bluebell and Silver Buck green, the trail report read on 2026-12-22 has them blue. The sources disagree, so blue stays.
- **Palisades Tahoe (Alpine map of October 2025):** the blue line of Wolverine begins below the piece in question, which the map does not draw.
- **Alta - Snowbird:** Snowbird's map picture is on cms.snowbird.com, closed by its robots.txt. **Steamboat:** www.steamboat.com answered with a bot check (15:55 UTC). Neither was tried any further.

## Easy runs that begin on a harder one, outside Europe, group 2 (2027-01-01)

| Mountain | Live before | Copy | Place | New node on a run | Trips, both kinds of directions |
| --- | --- | --- | --- | --- | --- |
| Panorama (`panorama-mountain`) | 4e2f502f2867 | 93d6837fad95 | Lower Canadian Way; Schober's Dream | none; cut at nodes 13 and 50 | 760, nothing changed |
| Powder Mountain (`powder-mountain`) | c5dd997d7702 | c3fba1cb592c | Rod's Run; Lay of the Land | none; cut at node 255 | 480, nothing changed |
| Mammoth (`mammoth`) | 449bf38b66b4 | none | five, all stay | | |
| Telluride (`telluride`) | 36ad9bba464c | none | three, all stay | | |
| Silver Star (`silver-star-mountain`) | 0b7e09951097 | none | one, stays | | |

On both copies: 0 trips lost, 0 more than 5 minutes longer, no run lost; tests/resorts, tests/connections and tests/run-ends pass. The cuts are in the configs, the levels in the ratings files.

- **Panorama:** the first 49 m past the foot of the Summit Quad are Lower Canadian Way, blue (3.7 degrees). Schober's Dream is black for 685 m down to the top of Alive Glades and blue for the 1,387 m below it, as far as Village Way (steepest 30 m 24.8 degrees). Sources: the resort's What's Open map of 2026-12-21, its snow report of 2027-01-01 (Schober's Dream Lower and Canadian Way intermediate, Upper advanced), and a second AI reader with only the picture.
- **Powder Mountain (map 2026-27):** the first 198 m of Sanctuary from Cat Walk are Rod's Run, dashed blue; Sanctuary's own black line starts below the fork (steepest 30 m 11.2 degrees). The conditions page of 2027-01-01 lists Rod's Run, and a second AI reader agrees. The other way round: the ridge from Eden to Paradise past Yin and Yang to Bluebell was green with us, and the map draws it blue (622 m). It is now blue; Lay of the Land is green from Bluebell on. Bluebell's first 214 m stay blue for the same reason.
- **Mammoth (brochure map 2026-27):** the map has names but no run lines, so it cannot show which run a piece belongs to.
- **Telluride (the site still shows the map of 2024-25):** Last Chance begins on the black Satisfaction there too, so The Plunge above it stays black. Ute Park is green on that map, but the resort's page says the line straight off the lift is the intermediate one, so blue stays.
- **Silver Star:** the map files lie on cms.skisilverstar.com, closed by its robots.txt.

## Easy runs that begin on a harder one, outside Europe, group 3 (2027-01-01)

| Mountain | Live before | Copy | Place | New node on a run | Trips, both kinds of directions |
| --- | --- | --- | --- | --- | --- |
| Aspen Snowmass (`aspen-snowmass`) | 50fdbc5f74b1 | f55a7f243987 | Lunchline (Upper), made harder | none; cut at node 98 | 1,984: 119 with more blue for a green skier, see below; 4 with less |
| Whitefish (`whitefish-mountain`) | 693720347de0 | none | one, stays | | |
| Bogus Basin (`bogus-basin-mountain-recreation`) | 3efe6119d388 | none | one, stays | | |
| Gore, Mt Hood Meadows | e535e2ad5d8d, 184fcf4eff51 | none | three, all stay | | |

On the copy: 0 trips lost, no run lost; tests/resorts, tests/connections and tests/run-ends pass. The cut is in the config, the levels in the ratings file.

- **Aspen Snowmass (map 2026-27):** the unnamed blue line from the top of the Coney Express stays: the map draws no green line there. The other way round: our Lunchline (Upper) was green from Max Park down. The map's green line begins only in the bend just above Ullrhof; the two lines that come down to it are blue. The 859 m above the bend are now blue, the 94 m below stay green. The grooming list has Lunchline (Upper) as beginner, without saying where it begins, so the harder level is kept.
  The numbers: for a green skier 119 trips show more blue: 113 of them no more than the 859 m of this piece, which now has its true colour, the other 6 up to 1,045 m. 2 trips take more than 5 minutes longer, both with less hard ground. One trip, from the foot of Campground to the top of Two Creeks, goes from 400 to 517 m of black with 365 m less blue; it already led over black.
- **Whitefish (maps 2026-27):** the piece from Russ's Street to where Goat Haunt turns off is blue on the map, seen close up; green Caribou begins in the bend below it, as with us. Seen from further away it looks green. The Frontside and Northside maps were compared for pieces that we show easier: none found.
- **Bogus Basin:** the map lies on media.bogusbasin.org, whose robots.txt answers 403. **Gore:** goremountain.com's robots.txt answers 403. **Mt Hood Meadows:** the pages load their content from an address that gives no robots.txt we can read.

## Easy runs that begin on a harder one, outside Europe, group 4 (2027-01-01)

| Mountain | Live before | Copy | Place | New node on a run | Trips, both kinds of directions |
| --- | --- | --- | --- | --- | --- |
| Cannon (`cannon-mountain`) | 1834778f16cf | ba918d9b356a | Baron's Run (rows 17 and 925) | none; cut at node 283 | 612, nothing changed |
| Bromont (`bromont-montagne-d-experience`) | 343f5cb1adc0 | none | one, stays | | |
| Mt Bachelor, Schweitzer, Whitewater | no readable map | none | five, all stay | | |

On the Cannon copy: 0 trips lost, 0 more than 5 minutes longer, no run lost; tests/resorts, tests/connections and tests/run-ends pass. The cut is in the config, the levels in the ratings file.

- **Cannon (the site shows the map of 2025-26):** both places of the search stay. The map draws Turnpike blue down to the foot of Blue Ball, where our Lower Turnpike begins too, and Avalanche black past the turn to Banshee. Found on the way: Baron's Run is black only down to the Access Trail, and blue for the 407 m below it (steepest 30 m 14 degrees). The mountain report of 2027-01-01 lists the two parts apart, with lengths that fit (1,105 and 369 m), and a second AI reader with only the map agrees. All other levels of the report were compared with ours: none of ours is easier.
- **Bromont (map 2026-27):** Daveluyville is blue as far as the green Victoriaville, so the 247 m in question stay blue. The printed list was compared with our ratings: none of ours is easier for a run that we show.
- **Mt Bachelor:** the map lies on cms.mtbachelor.com, closed by its robots.txt. **Schweitzer:** schweitzer.com and www.schweitzer.com send on to each other, no page came. **Whitewater:** the robots.txt files of its two addresses send on to each other, so neither could be read.

## Easy runs that begin on a harder one, outside Europe, group 5 (2027-01-01)

| Mountain | Live before | Copy | Place | New node on a run | Trips, both kinds of directions |
| --- | --- | --- | --- | --- | --- |
| Mount Buller (`mount-buller`) | 270a7765105c | be66db562d76 | the name Laurie's Way | none | 3,444, nothing changed |
| 49 Degrees North (`49-north-mountain`) | 0dd8874e58e8 | none | one, stays | | |
| Bolton Valley (`bolton-valley`) | a020465ba140 | none | one, stays | | |
| Brighton, Stratton | no readable map | none | two, both stay | | |

On the Mount Buller copy: 0 trips lost, no run lost; tests/resorts, tests/connections and tests/run-ends pass. The name is in the config.

- **Mount Buller (map 2026 and winter list, both on www.mtbuller.com.au):** both places of the search stay. Summit Slide is Advanced on the list (the map draws it blue; the harder level stays, as before), and Dam Run is black on both from its top. Found on the way: our "Fall Line" (212937499) is the resort's Laurie's Way, black on map and list, from Standard to the foot of Bull Run; only the name changes. The list of 81 names was compared with ours: none of ours is easier.
- **49 Degrees North (map 2026-27):** Gold Pan Alley is black and Hobbit Forest is only a name printed on the trees, with no line, so no blue way in is shown. All levels on the map were compared with ours: none of ours is easier.
- **Bolton Valley (the site shows the map of 2024-25):** Intro is black from Timberline Peak to the midstation. All levels on the map were compared with ours: none of ours is easier.
- **Brighton:** no trail map that we can read on its pages. **Stratton:** www.stratton.com answers with a bot check.

## Easy runs that begin on a harder one, outside Europe, group 6 (2027-01-01)

| Mountain | Live before | Copy | Place | New node on a run | Trips, both kinds of directions |
| --- | --- | --- | --- | --- | --- |
| Mt Norquay (`mt-norquay`) | 78cb92c435c6 | 1dad653335ba | The Big Easy, made harder | none; cut at node 135 | 264: 11 green trips with at most 102 m more blue (97 m with v.1.3.0), none over 5 minutes longer |
| Brundage (`brundage`) | 1510fce37ecd | none | one, stays | | |
| Mount Rose (`mount-rose-tahoe`) | f7ba4d206f4f | none | one, stays | | |
| Holiday Valley (`holiday-valley`) | fdf25162d409 | none | two, both stay | | |
| Loon (`loon`) | no readable map | none | one, stays | | |

On the Mt Norquay copy: 0 trips lost, no run lost, no ground two levels above anyone; tests/resorts, tests/connections and tests/run-ends pass. The cut is in the config, the level in the ratings file.

- **Mt Norquay (map 2025-26):** the place of the search stays: Abracadabra is one blue entry on the map. Found on the way: the top 275 m of our green Easy Out are The Big Easy (59a), which the resort lists as Intermediate; now blue with its own name. The map prints it green, so the harder level counts, as for Deerfoot Trail. All 11 trips already had 447 m or more of blue, because every way down from the Mystic Express begins on blue. The rest of the list (79 entries) was compared with ours: none of ours is easier.
- **Brundage (front side 2025-26, Lakeview 2024-25):** the 157 m of 1283435557 from Alpine to the top of the Bear Chair have no line on the map, so they stay blue. No level of ours is easier than on these two maps. The Hidden Valley map was not read.
- **Mount Rose (maps of 2025):** Kit Carson Traverse is blue on the map for its whole length. None of ours is easier.
- **Holiday Valley (file of 2025-05-02 and the run list):** the first 9 m of Moonshadow and the 79 m of Wall Top have no line in an easier colour on the map. None of ours is easier, as at the full check of 2026-12-25.
- **Loon:** the map PDF lies on cdn.sanity.io, whose robots.txt closes PDF files, and the mountain report shows no list of runs without scripts.

## Easy runs that begin on a harder one, outside Europe, group 7 (2027-01-01)

| Mountain | Live before | Copy | Place | New node on a run | Trips, both kinds of directions |
| --- | --- | --- | --- | --- | --- |
| Nakiska (`nakiska`) | e32b31e2b46a | d407cdf31ef0 | Easy Street and Homesteader Easy Way, made easier | none; cut at node 103 | 264: 29 with less ground above the level, none with more, none over 5 minutes longer |
| Mont-Sainte-Anne (`mont-sainte-anne`) | 5752b36bf692 | none | one, stays | | |
| Lost Trail (`lost-trail`) | 4db4754fefb2 | none | one, stays | | |
| Waterville Valley (`waterville-valley`) | 6061d78fa574 | none | not read | | |
| Whiteface (`whiteface`) | a43cdee6b32c | none | not read | | |

On the Nakiska copy: 0 trips lost, no run lost; tests/resorts, tests/connections and tests/run-ends pass. The cut and the name are in the config, the levels in the ratings file. The app counts 70 runs as before.

- **Nakiska (map 2026-27, open runs and grooming reports of 2027-01-01):** below the point where Grand Trunk (5) ends, the map draws Easy Street (65) on in green for 296 m, and from there Homesteader Easy Way (30) in green for 876 m. Ours had them blue, as parts of Grand Trunk and Lower Homesteader. Both reports have 65 and 30 green; a second AI reader with only the picture agrees; the forks are the same; steepest 30 m 12.9 and 14.2 degrees. Lower Homesteader itself stays blue. Two places of the search stay: the first 152 m of Big Bear (blue on the map) and 51 m of North Axe (black). None of ours is easier than the map or the reports.
- **Mont-Sainte-Anne (south map of 2026-12, north map of 2024-01):** La Montmorency is black from its top, so the first 78 m on the way to La Palette stay black. None of ours is easier than the two maps. The map draws the lower end of La Crête (from the foot of the Panorama Express, 599 m, steepest 30 m 13.2 degrees) and of La Montmorency (from L'Érablière, 525 m, 21.0 degrees) in blue, at forks that are the same as ours. The printed list gives each run one level, black. The list decides, so both stay black (as at Elm). A place to ask the resort about: blue La Traverse ends at the foot of the Panorama Express, and the way on to the village is La Crête.
- **Lost Trail (map file of 2023-10, still the one on the site):** Lower Oreo has a blue line down to the slow zone, so its first 69 m stay blue. None of ours is easier than the map.
- **Waterville Valley:** two pages were opened, no map was read; then the site answered 429 (about 16:33 UTC). The place stays.
- **Whiteface:** whiteface.com answers 403 to a request for robots.txt. The place stays.

## Easy runs that begin on a harder one, outside Europe, group 8 (2027-01-01)

| Mountain | Live before | Copy | Place | New node on a run | Trips, both kinds of directions |
| --- | --- | --- | --- | --- | --- |
| The Summit at Snoqualmie (`three-summits`) | d317195f5d11 | none | one, stays; new row 1894 | | |
| Saddleback (`saddleback`) | 16b27e867728 | none | one, stays | | |
| Black Mountain (`black-mountain`) | 69797a370970 | none | two, both stay | | |
| Bridger Bowl (`bridger-bowl`) | 6f5ab7fb33fb | none | three, all stay | | |
| Mont Sutton (`mont-sutton`) | 147f7792702c | none | one, stays | | |

- **Snoqualmie (West, Central and East maps of 2026):** the map draws Creek Run (green) as one line from the end of Milwaukee Ridge, past Cutoff and over the feet of Kendall, Chikamin and Sarrah's. Its middle is missing on ours, so a green skier from Cutoff is led over the last 106 m of Kendall (14.7 degrees) and the last 103 m of Central to East (7.3 degrees), both blue. These pieces may be Creek Run itself, but without its line our fork cannot be compared with the map's: they stay blue (row 1894). No level of ours is easier than on the three maps.
- **Saddleback (map 2026-27 with its printed list):** the last 29 m of Supervisor lie beside The Pass at the foot of the Kennebago Quad; the map draws no blue line there. None of ours is easier than the list.
- **Black Mountain (trail list on the conditions page, 2027-01-01):** the map picture lies on static.wixstatic.com, whose robots.txt answers 403, so the two places could not be looked at. None of ours is easier than the list.
- **Bridger Bowl:** both map files are PDFs on cdn.sanity.io, closed by its robots.txt. Nothing could be compared.
- **Mont Sutton (map 2026-27 with its printed list):** Entonnoir is black from its top, and the map has no easier way from there to the blue part of Attraction. None of ours is easier than the list.

## Easy runs that begin on a harder one, outside Europe, group 9 (2027-01-01)

| Mountain | Live before | Copy | Place | New node on a run | Trips, both kinds of directions |
| --- | --- | --- | --- | --- | --- |
| Brian Head (`brian-head`) | 8ffdd0496038 | c21a6235f0b8 | one, was ours too easy: two pieces **harder** | none | 1,300, nothing changed |
| Le Massif (`le-massif`) | c89c2815a224 | 772153b58898 | one, and the whole easy way down: two runs easier | none | 612: 56 with less blue, none over 5 minutes longer |
| Granite Peak (`granite-peak`) | 4c003fba7729 | none | three, all stay | | |
| Mont Orford (`mont-orford`) | b09393106928 | none | one, stays | | |
| Whakapapa (`whakapapa`) | a03cc410af39 | none | two, both stay | | |

On both copies: 0 trips lost, none with more ground above the skier's level, no shown run lost; tests/resorts, tests/connections and tests/run-ends pass. Cards: 59 runs on both, as before.

- **Brian Head (map 2026-27), harder:** the green "Navajo Loop" is the resort's blue Navajo Connector: it leaves Kodachrome, goes round the outside of the Navajo Express top and ends on Navajo. It is blue now, with the resort's name. An earlier note had read it as another piece. The unnamed green piece from the turn of Kodachrome to the top of Fremont is blue on the map too. Both begin on blue runs, so no green skier loses a way.
- **Le Massif (list of 2027-01-01, map of November 2024):** the list has La Desjardins (Bas) and La Combe (Haut) as easy, and the map draws both green from the end of La Gagné, as part of its marked easy way from the summit. A second AI reader with only the picture saw green throughout. Each is a whole line of ours; steepest 30 m 17.6 and 15.8 degrees. From the gondola and from the Camp-Boule lift, a green skier is now led down Jean-Noël, Gagné, Combe and Ancienne, as the map marks it, with no blue; before, 401 m of blue and three crossings on foot, and about 2 minutes longer. La Racine stays blue (19.5 degrees), and so does La Goélette (easy in the list, blue on the map).
- **Granite Peak (mountain report of 2027-01-01 and the current map):** Sundance, Panorama, Legends, Shadow Ridge and Idle Wild are black as whole runs in both. None of ours is easier.
- **Mont Orford (map 2025-26 and the conditions list):** Magog is blue from its top; Pente Douce begins lower down. None of ours is easier.
- **Whakapapa:** the map PDF lies on media.whakapapa.com, whose robots.txt answers 403. Our ratings file of 2026-12-22 names that PDF as its source; it was not opened again.

## Easy runs that begin on a harder one, outside Europe, group 10 (2027-01-01)

| Mountain | Live before | Copy | Place | New node on a run | Trips, both kinds of directions |
| --- | --- | --- | --- | --- | --- |
| La Parva (`la-parva`) | 4afa24898c73 | 49fe204236dd | three: one blue now, two stay; 958 m **harder** | 52, where JC is cut, and 34, where Tubo Barros Negros is cut (both were joins) | 1,740, no change in harder ground or over 5 minutes |
| Cranmore (`cranmore-mountain`) | f1ebaaeb1cb1 | none | one, stays | | |
| Tenney Mountain (`tenney-mountain`) | bc667aa627db | none | one, stays | | |
| Cerro Catedral (`cerro-catedral`) | 1a96ac4e7201 | none | one, stays | | |
| Hemu (`resort-xinjiang-uyghur-6230ab`) | 806a937b307f | none | one, stays | | |

On the copy: 0 trips lost, no shown run lost; tests/resorts, tests/connections and tests/run-ends pass. Card: 55 runs, as before.

- **La Parva (map of winter 2026 and the run list, 2027-01-01), harder:** the upper 958 m of JC, a name the resort does not have, were blue. They carry the start and the end of the outer Barros Negros loop, and the map has only red and black lines there: red now.
  **Easier:** the map draws Camino La Bandera blue to the foot of the Águilas lift, as a line of its own, and the list has it as intermediate; a second AI reader saw the same. Ours ended on Tubo Barros Negros. The 79 m that the two share (steepest 30 m 10.4 degrees) are blue, and the last 369 m of JC, blue before too, carry the name. The directions used to step across the red piece; they follow the run now.
  El Don and 58 are on neither the map nor the list (row 1092), so nothing changes there.
- **Cranmore (map 2026-27 and the snow report):** Hurricane is black to its end, and only black runs lead to it. None of ours is easier.
- **Tenney Mountain (the map on its site, of December 2024):** Lower Hornet is black from its top; the blue Half Moon begins beside it lower down. None of ours is easier.
- **Cerro Catedral:** no map on the two pages opened, and the levels of its snow report come from an outside service. Nothing could be compared.
- **Hemu:** no official page found (earlier check).

## Easy runs that begin on a harder one, outside Europe, group 11 (2027-01-01)

| Mountain | Live before | Copy | Place | New node on a run | Trips, both kinds of directions |
| --- | --- | --- | --- | --- | --- |
| Sunrise Park (`sunrise-park`) | 069d178d295f | 6acb40075385 | one, stays; 963 m **harder** | 137 on Lupe's Rainbow and 138 on Lonestar, where they are cut | 364, no change |
| Timberline Lodge (`timberline-lodge`) | 4616e5d4a859 | f0b77d9b9d2b | 466 m green now; the places lower down stay | none | 1,104: 112 with less ground above the level, none with more, 6 over 5 minutes longer |
| Deer Mountain (`deer-mountain-village`) | 87493fc79464 | none | one, stays | | |
| Mount Ashland (`mount-ashland`) | cdc39066b557 | none | two, stay | | |
| Belleayre (`belleayre-mountain-center`) | 6b00d45a76e4 | none | two, stay | | |

On both copies: 0 trips lost, no shown run lost; tests/resorts, tests/connections and tests/run-ends pass. Card: Sunrise Park 51 runs (was 50: Lower Lupe's Rainbow has its own name now), Timberline 51, as before.

- **Sunrise Park (map 2024-25 and the snow report), harder:** the map draws Lupe's Rainbow green only down to Shorty and black below, and the list has Lower Lupe's Rainbow as a black diamond. Ours was green to the end. The lower 459 m are black now (steepest 30 m 25.6 degrees). Shorty is not on our map: the cut is about 50 m above the bend at which the map has it.
  The map also draws a piece of Lonestar blue, with the green Easy Out round it. Ours was green all the way. 504 m are blue now (steepest 30 m 18.8 degrees), from the join of Phoenician to where the steep ground ends. Easy Out is not on our map (row 948), so Lonestar has no green way past the blue piece here; Denny's Way and Sunset Meadow are the green way down from that side.
  El Khorn stays: the map has Lupe's Rainbow begin beside Wikieup, not on Elk Horn, so our fork is not the map's.
- **Timberline Lodge (map PDF of September 2025 and the conditions page), easier:** the map draws Main Run Pucci green from the top of the Pucci lift to West Leg Road and blue below, and the list has Main Run Pucci-Upper green and -Lower blue; a second AI reader saw the same. Steepest 30 m 15.3 degrees. A green skier gets from the top of Pucci to its foot on green runs now.
  The six longer trips are all for green skiers and avoid a walk or the blue run: from the foot of Magic Mile to the foot of Jeff Flood 14 to 19 minutes (112 m of blue and 78 m on foot before, none now); from the Magic carpet to Magic Mile 4 to 10, to Palmer 13 to 19 and, three times, to the FTC Handle Tow 6 more (57 m less on foot each).
  The lower part of Main Run Pucci and Brother Beau are blue on the map and the list, so the green Waterline and Walt's Baby still begin below blue ones.
- **Deer Mountain (map of May 2023):** Chute is black to its end, where the blue Milk Way begins. Every level agrees with ours.
- **Mount Ashland (map of 2024 and the mountain report):** Circe is black to its end, and the two boundary lines that leave it are not on the map. Every level agrees with ours or is the harder of the two sources.
- **Belleayre:** the site refuses us. Nothing could be compared.

## Pieces the resort's map draws harder than ours, outside Europe (2027-01-01)

Which maps were read, and the count behind the list: `docs/TWO_COLOUR_CHECK_WORLD.md`.

| Mountain | Live before | Copy | Place | New node on a run | Trips, both kinds of directions |
| --- | --- | --- | --- | --- | --- |
| Revelstoke (`revelstoke-mountain`) | 3754c3d8aff3 | 1faff97013e1 | 335 m **harder** | none | 364, no change |
| Castle Mountain (`castle-mountain`) | 9ced93ca7ffb | e16c6f16a45d | Mid-Traverse, 762 m, green → blue: **harder** (its name is red on the map, its line blue) | none | 364, no change |
| Killington (`killington`) | 9be475fcd119 | 8187843bd942 | last 104 m of Great Bear and the 166 m loop beside Bittersweet, blue → black: **harder** | none (cut at the existing node 285) | 3120, no change |
| Magic Mountain (`magic-mountain`) | fc3c100632b8 | 86a8f0625713 | last 212 m of Upper Wizard and first 177 m of Trick, blue-black → black: **harder** | none (cut at the existing node 12) | 180, no change |
| Red River (`red-river`) | 47c63f7723ae | 910565c514a2 | Hollywood, 621 m, guess green → guess blue: **harder**, still marked as a guess | none | 364, no change |
| Snow Summit (`snow-summit`) | cb6fa54d6e23 | 0cc2262c43bf | Log Road Trail, Comeback Trail and 6 Road Trail, 885 m, green → blue: **harder** | none | 1,740: 69 with more blue for green skiers, at most 185 m, 9 over 5 minutes longer, see below |
| Teton Pass (`teton-pass`) | 834f024cb934 | 5443f718b460 | No-Name Lift hidden for this winter; not a harder piece, found on the way | none | 60: 8 lost, all to the top of the hidden lift; 4 with more hard ground, all from its foot, see below |
| Muju Deogyusan (`muju-deogyusan-muju-deogyusan`) | fde5f39978ea | 8fa5182fda28 | Eastern, upper part (이스턴 상단), 368 m, green → blue: **harder** | none | 924: 130 with more blue for green skiers, at most 363 m, none with more black, none over 5 minutes longer |
| Montage Mountain (`montage-mountain`) | 1d13895c7064 | efb32e93fe55 | Spur, 83 m from Switch to Spike, and the last 105 m of Snake, from Spike to Mainline: both nameless, green → blue, and named: **harder** | 927 (part) | 264, nothing changed |

On every copy but Teton Pass: 0 trips lost, no shown run lost, cards as before. tests/resorts, tests/connections and tests/run-ends pass on all of them.

- **Revelstoke (27-map.pdf, made 2026-11-24):** the map prints Critical Path in black at the top, blue from Greenhorn down, and black again from The Last Spike - Upper to The Last Spike - Mid. Ours had everything below Greenhorn blue. The last 335 m are black now (steepest 30 m 24.7 degrees). The cut is in the config (`split_ways`, key 20373396434) and the level in the ratings file.
- **Snow Summit (winter map of 2026):** three roads are drawn blue and were green on ours. Live since 2027-01-01.
  **Open point about the directions, not about the map:** to keep a green skier off a short piece of blue, they now choose long walks. Green skiers from the foot of Chair 6 to Chairs 2, 3 and 9: 23 to 36 or 37 minutes, on foot 109 to 1,369, 1,406 and 1,369 m, in place of 88 m of blue. From the top of Chair 5 to Chair 3: 16 to 34 minutes, on foot 171 to 1,143 m.
  The other longer ones: from the foot of Chairs 3 and 9 to Chairs 6 and 7, 16 or 17 to 37 or 38 minutes (on foot 225 to 311 m); from the top of Chair 10 to Chair 3, 19 to 26 minutes (on foot 250 to 489 m).
- **Teton Pass (map of 2026):** "No-Name Lift, not operating", and the mountain page counts two lifts, Big Bear Chair and a conveyor; a second AI reader read the same words. Card: lifts 3 to 2. The map still draws the 11 runs that start beyond that lift, and no page of the resort says how people get to them. So they stay drawn, and `tests/fixtures/connections/teton-pass.json` says "no way", as for the summit runs of Mount Racey, whose gondola is closed this winter.
  **Push this map only after that file is on main.** From the foot of the closed lift a green skier now has 114 m two levels above, a blue one 289 m one level above; that spot is itself reached over the black North Gully Escape.
  Every level agrees with the map. Tomahawk (black) is on the map and missing on ours.
- **Montage Mountain (the resort's map of winter 2026, read 2027-01-01):** it draws both links blue. The app counts 23 runs instead of 22. The green link from the foot of Switch to the lodge (44670054) and the one between Lower Runaway and Cannonball (45777671, 61 m) are not on the map and stay as they are.
- **Muju Deogyusan (the resort's Slope Map, read 2027-01-01):** it draws Eastern blue from the top of the Yacht lift to the top
  of the Boat lift, and green below. The typed list counts the whole run as beginner, so the two disagree and the harder level
  holds. Green skiers keep the lower part, from the Boat lift.

## Eight European mountains from the open rows (2027-01-01)

| Mountain | Live before | Copy | Rows | New node on a run | Trips, both kinds of directions |
| --- | --- | --- | --- | --- | --- |
| Tignes - Val d'Isère (`tignes-val-disere`) | 85c50b7b6da0 | e2b67cd307c7 (`-chk3`) | 1564 | none | 47,124: 48 with less hard ground, 183 with a little more (see below), none over 5 minutes longer |
| Saas-Fee (`saas-fee`) | b7e78666d3ca | 8370088681a7 (`-chk2`) | 1575 | none | 5,724: 25 with less red (23 with v.1.3.0), 22 over 5 minutes longer |
| Ratschings-Jaufen (`ratschings-jaufen`) | 8bc5772d7943 | 8cf29b56f9e1 (`-chk`) | 64 | 299, where Enzian I is cut | 924: 10 with less red, the same 10 over 5 minutes longer |
| Lélex (`lelex`) | a8dad9814fa3 | f145f1d76eb7 (`-chk`) | 251 | none | 760, nothing changed |
| Bolshoy Vudyavr (`resort-murmansk`) | ca6305421ee9 | dca318fbc2f6 (`-chk`) | 156 | none | 924, nothing changed |
| Makov (`makov`) | a140e1e0d133 | d4abd8eff82d (`-chk`) | 861 in part | 61, where run 1 is cut | 60, nothing changed |
| Zadní Telnice (`zadni-telnice`) | e504858c5dd9 | dba9fa2ef40b (`-chk`) | 1562 | none | 264: 12 with more black, see below |
| Javorový Vrch (`javorovy-vrch`) | 7e9ab999976d | 2a3924bb151b (`-chk`) | 260 | none | 60, nothing changed |

On every copy: 0 trips lost, no shown run lost but the ones hidden on purpose; tests/resorts, tests/connections and tests/run-ends pass. Cards: Tignes 179 to 171 runs, Lélex 21 to 20, Ratschings 19 to 20; the others stay the same.
Live since 2027-01-01: Saas-Fee, Bolshoy Vudyavr, Javorový Vrch and Zadní Telnice. The other four follow after this record is merged.

- **Tignes:** the eight runs that an owner approved on 2026-12-30 are hidden (11 lines). The last 84 m of 89751998 ended nowhere after that and are cut off; a walking link of 117 m along the same line replaces them. Without the link, 231 trips from the top of the Grande Motte would get up to 1,471 m more red.
  The little more, all for green skiers: 154 trips from the tops of Signal 1 and 2 ski the black Signal for 556 instead of 527 m, because the directions used to step across the hidden Col Pers near its end; 29 from the top of the Grande Motte ski 41 m more of a red connector instead of leaving it over the cut piece. Trips down to Val Claret have 84 m less red and 84 m more on foot.
  Accepted on 2027-01-01: it is the same run to its true end, and it follows from the hiding that an owner approved.
- **Ratschings:** the lower 288 m of Enzian I are the blue Enzian III (12b), steepest 30 m 15.3 degrees. The longer trips have up to 311 m less red, with up to 497 m more on foot. The blue part ends on the red Enzian II, so a green or blue skier still has red below it or walks.
- **Saas-Fee:** the Längfluh cable car takes skiers down as well. The longer trips have up to 268 m less red and 200 m less on foot, and take up to about 10 minutes more.
- **Makov:** run 1 is blue for its last 221 m, steepest 30 m 7.5 degrees. Run 2 stays red.
- **Zadní Telnice:** the link from the ridge to the top of the Slalomák slope (165 m) is black, five others blue. Twelve trips from the top of that lift now count up to 478 m of black. Before, the directions led them on foot up that link; the lifts at that top serve only the black slope.
- **Lélex, Javorový:** one line of two drawn on the same ground is hidden.

**Tried, not used:** Sudelfeld (747), Wildhaus (754) and Heutal (755): where skiers let go of the lifts is known from our own lines only, and a resort's map or page has to show it. Abriès (1389): hiding 837 m of Drayette needs a second source of the resort. Their copies in `preview/saved/` are not for the live map.

**Looked at, no copy:** Kals-Matrei (58), L'Audibergue (84), Champorcher (92), Filzmoos (96), Iso-Syöte (122), Ravna Planina (137), Amden (862), Storklinten (870) and Zuoz (1400) keep the harder sign: by today's rules the source is not enough to make a run easier. Kittelfjäll (302) stays, La Fouly (247) was done already, Røldal (753) waits for the directions.

**Sources read again on 2027-01-01, 14:30 UTC:** https://www.ratschings-jaufen.it/media/cc4e171e-9cc9-40f0-aa94-df8a6064c3da/pistenplan-ratschings-jaufen-2026-27.pdf and https://www.skimakov.sk/app_userfiles/mapa-2021-full.jpg. Lélex: aerial photo of the IGN (data.geopf.fr).

**Not checked:** no other map was opened again; those copies rest on the readings of December. Nothing was tried on a real phone.

## Easy runs that began on a harder one: groups 1 and 2 (2027-01-01)

Found with `tools/harder_way_in.py`. A piece gets easier only when the resort's current map draws that exact piece in the
easier colour, its list has the run at that level, a second reader with only the picture says the same, our fork is the
map's fork, and its steepest 30 m fit the easier level. Every copy: 0 trips and 0 runs lost, none over 5 minutes longer.
All are merged first, then pushed.

| mountain | change | copy | build | trips with less hard ground, today / v.1.3.0 |
| --- | --- | --- | --- | --- |
| Arosa Lenzerheide | 30421543 (249 m, 20.3°), 574761845 (104 m, 13.1°): black to red 22a | `arosa-lenzerheide-chk2` | 413dc20ac524 | 220 / 220 |
| Elm | 1035416205 (147 m, 16.2°): red to blue, 6a Verbindungspiste | `elm-chk` | 080d675b60ae | 24 / 24 |
| Les Arcs | 1080055023 (105 m, 12.3°), 42838061 (828 m, 12.0°): red to blue Dents du Peigne | `les-arcs-chk` | 2eb0d222afbb | 3 / 3 |
| Grand Massif | about 425 m Labérieu (8.3°): red to blue Doina; Saphir 55792206 blue to red | `le-grand-massif-chk2` | 235f4376b795 | 2 / 1 |
| Montgenèvre | 652720904, 44398748: black to red Chauvet; first 321 m of 44398743: red to black Chauvet | `montgenevre-chk4` | c495aaa50fba | 0 / 0 |

Left alone. The map starts the easy run on the harder one: Planai (4 places), Hauser Kaibling, Espace Diamant (Petit
Tétras), Snow Space, Hafjell, Werfenweng, San Domenico. Unclear or not drawn: Steinplatte, Sainte-Foy (Les Combes),
Schnalstal, Hinterstoder, Nassfeld. No usable map: Bukovel, La Bresse, Serfaus, Carezza, 4 Vallées. The list is harder than
the map: Obertauern 10a and 15b. Blue on the map but no run list could be read: Tignes Génépy, Alpe d'Huez Chevreuils,
Val Cenis La Forestière (first 182 m of 1419355002). Elm: the lower parts of 6 and 7 carry blue number signs on the map,
the list has both runs red; a sign on the map is the map again, so red stays. Králičák: the lower 156 m of Magistrála
(1447719589, below Spojka) are blue on the map, but the resort's list gives no colours; red stays (copy b4dcf617ea36 is
not used).

**Brandnertal (224cbda6330f, above):** the first 210 m of run 8 were read by a blind second reader on 2027-01-01, after
the record was written: blue, clear. Steepest 30 m 10.7°.

## Easy runs that began on a harder one: groups 3 and 4 (2027-01-01)

The same conditions, and for every copy again 0 trips and 0 runs lost, none with more ground above the level, none over
5 minutes longer, both with today's directions and with v.1.3.0. No new junctions. All are merged first, then pushed.

| mountain | change | copy | build | trips with less hard ground, today / v.1.3.0 |
| --- | --- | --- | --- | --- |
| Madonna di Campiglio (`campiglio-dolomiti-di-brenta`) | Boch gets its own first 124 m from the lift top (drawn, 13.1°); it crosses Nube d'oro | `-chk3` | 81ef4486399f | 236 / 230 |
| Pizol (`pizol`) | 906998659 (47 m, 1.4°) is the start of blue Täli | `-chk` | 4ca72e274bac | 0 / 0 |
| Tignes - Val d'Isère (`tignes-val-disere`) | Diebold: its 42 m gap is closed; 17 wrong "not on the list" marks are gone as well | `-chk5` | 788b1ec253f1 | 0 / 0 |
| Rinerhorn (`rinerhorn`) | blue 8 Standard starts at the top of the Nüllisch lifts (drawn, 142 m, 14.8°), no longer 146 m down red 9; it crosses red 9 | `-chk2` | a2ec2695b184 | 24 / 24 |
| Saint-Luc - Chandolin (`saint-luc-chandolin`) | the blue parts of the two-colour runs 13 (882 m, 17.9°), 15 (1,221 m, 9.0°), 17 (762 m, 15.1°) and 25 (847 m, 11.1°): red to blue | `-chk2` | af5bdfc4bc04 | 200 / 200 |

Left alone. The map starts the easy run on the harder one: Chamrousse (Liaison Roche), Campiglio (Clump), Alpe Cermis
(Via del Bosco), Isola 2000 (Clairière). The picture is too small: Gstaad 80. An easy way already lies beside it: Val
Thorens (Boulevard de la Lance). No map could be read: Serre Chevalier (Col du Vent), Fellhorn. Not clear: Saint-Luc
(Cabane Bella-Tola). Les Arcs, Bois de Saule: the run has a gap of about 218 m (822092032 to 819377314). The IGN photo
(data.geopf.fr, read 2027-01-01) shows closed forest there and no hairpin, so nothing was drawn.

## Easy runs that began on a harder one: group 5 (2027-01-01)

| mountain | change | copy | build | trips with less hard ground, today / v.1.3.0 |
| --- | --- | --- | --- | --- |
| Le Melette (`lemelette`) | the old black "7 Nera 3 Pali" (755636800) is gone: its first 224 m (12.8°) are red 2, its last 340 m (21.2°) blue 5, the 280 m between are hidden. The chair Busa Fonda - Meletta also carries people down (price list 2026-27: "risalita pedoni, andata e ritorno") | `-chk` | 7ced3bdc122f | 31 / 30 |
| Courchevel - Méribel (`courchevel-meribel`) | see the note in its config (`rebuild_note`); Chandon is hidden as well (#1118) | `-chk5` | 3170b4644d31 | 2,217 / 2,165 (v.1.3.0 counted before Chandon was hidden) |

Le Melette: of 264 trips none is lost. 18 trips of green skiers ride down instead: 821 to 1,069 m less red each, 7 to 14 minutes
longer, at most 205 m more on foot. With v.1.3.0 one green trip gets 60 m more red (997 to 1,057 m); with today's
directions the same trip has 100 m less. Merged first, then pushed. The price list names the ride
down for people on foot ("pedoni"): check this again if the resort says that skiers may not use it.

Courchevel - Méribel: no trip is lost. With today's directions 6 trips of green skiers, from the tops of Saulire 2, Saulire
and Pas du Lac 2 to the bottoms of Rhodos 1 and the Magic carpet, get more hard ground: 202 m one level above becomes 242
or 258 m, or 0 becomes 77 or 93 m; none of it is black. With v.1.3.0 no trip gets more. 17 trips (v.1.3.0: 3) are more than
5 minutes longer, all with less hard ground. Accepted so on 2027-01-01.

Left alone. Himos (Himmin rinne) and Hochwang (Los): the map gives the run its own start, but no trip changes, so nothing
was drawn. Bürchen (24) and Vemdalsskalet (Till Pers): the map starts the run on the harder one. Brunni-Haggenegg: its map
has no names or numbers and there is no list. Ancelle (Écureuils): green on its map, but no list could be read. La Norma
(Retour Granges): which piece is Grange 1 is not settled. Gréolières: only crossings, and the 150 m link is red.

## Easy runs that began on a harder one: group 6 (2027-01-01)

| mountain | change | copy | build | trips with less hard ground, today / v.1.3.0 |
| --- | --- | --- | --- | --- |
| Rauland (`rauland-skisenter-2`) | 10 Holtarbakken below Fjelløypa (388 m, 9.3°) and 16 Støylsrenna below Skileiken (365 m, 10.7°): blue; 11b Nordsia (386 m, 11.3°), 4a (454 m, 9.4°) and 4c (1,875 m, 6.5°) Skiløypa: green; the last 196 m before the lifts are called Silkedalen (red) | `-chk` | 9ca5c2a6bde1 | 0 / 0 |
| Branäs (`branas`) | 10 Säterbacken between Mattesstigen and Säterdalen (351 m, 13.5°) and the last part of 11 Ekorrbacken (233 m, 9.0°): red to blue. Use this folder only: `-chk` and `-chk2` hold versions that were not accepted | `-chk3` | 03cf1546d4de | 0 / 0 |

Rauland: of 924 trips none is lost and none is longer. 3 trips of green skiers now ski 74 m of flat red instead of walking
1,326 m. Branäs: of 8,580 trips none is lost, longer or harder; only the colours change. Merged first, then pushed.

Left alone. Branäs 16: the map draws its lower part blue and so does the list, but two links into it carry no number (queue
row 1582). Rauland 7a stays black as a whole: the second reader called its top 340 m only "probably" red. 7b, 7c and
676215324: not clear. Bellwald: its list has 1 half blue and half red and 10 half red and half black, but the map draws each
in one colour, so nobody can tell which half. Hemavan: the host of its new map refuses our client. Zillertal Arena: no run
list could be read.

## Runs the resort's map draws harder than ours (2027-01-01)

Found by reading the resorts' own maps for runs printed in two colours (`docs/TWO_COLOUR_CHECK.md`).

| mountain | change | copy | build |
| --- | --- | --- | --- |
| Alta Badia (`alta-badia`) | see its ratings file; live since 2027-01-01 | `-chk` | a4a9206ae433 |
| Lindvallen (`lindvallen`) | 32 Oskar: green to blue, as on SkiStar's list; live since 2027-01-01 | `-chk` | fc10f7211d89 |
| Hirmentaz - Les Habères (`hirmentaz-les-haberes`) | Le Pély (261 m) is the plan's 5 La 1964: blue to red; Liaison Les Crêtes (858 m) and Liaison La Frastaz (261 m) are 8 Les Routes and 9 La Forêt: green to blue; live since 2027-01-01 | `-chk` | 89b38e0fdfeb |
| Ylläs (`yllas-akaslompolo`) | 51 Kulkurinrinne (544 m) is a sledge run on the resort's list and maps, we had it as a green ski run: no longer shown; the crest link 32 gets its right name, Yhdysyläreitti | `-chk` | 3a6353fdc736 |
| Zermatt and Cervinia (`zermatt`) | 16 Chamois, 17 Marmotte, 18 Arbzug, 32 Grieschumme and 33 Triftji (7,446 m) are ungroomed ski routes on the 2026-27 map and on the operator's live piste map: red to ski route; names and numbers stay | `-chk` | 7f421fc6e50f |
| Val Gardena (`val-gardena-groden-gherdeina`) | Sanon 1 (584 m, steepest 30 m 13.3 degrees): blue to red. The resort's German and Italian lists say medium, only the English page says easy for it | `-chk2` | 289fbd473e48 |
| Sierra Nevada (`estacion-de-esqui-y-montana-de-sierra-ne`) | Variante Loma Dílar (416 m, steepest 30 m 18.4 degrees): blue to red. The run table printed on the 2026-27 map gives it a red triangle, the painted line is blue; the harder is kept | `-chk` | 78dd9d75b8e8 |
| 4 Vallées (`4-vallees-verbier-la-tzoumaz-nendaz-veys`) | the itinerary from the bottom of the Drus lift to Les Mayens (822 m, without a name or number) is shown as a ski route; Les Esserts is called Planards - Esserts; the works cable car at Champsec is no longer shown (rows 713 and 882) | `-chk` | e96919c13db8 |

Hirmentaz: of 2,812 trips none is lost, longer or harder, with today's directions and with v.1.3.0.
Ylläs: of 1,984 trips none is lost, longer or harder, with today's directions and with v.1.3.0.
Sierra Nevada: of 4,140 trips none is lost, longer or harder, with today's directions and with v.1.3.0.
4 Vallées: of 44,700 trips none is lost, longer or harder, 256 cross less ground above the skier's level, with today's
directions and with v.1.3.0.
Val Gardena: of 54,780 trips none is lost, longer or harder, with today's directions and with v.1.3.0.
Zermatt: of 34,584 trips none is lost. Trips that used the five routes as red runs now count them as ski routes or go round
them: 307 get more ground above the skier's level (33 with v.1.3.0, all blue skiers), and every one of them already had some
before. 31 trips (v.1.3.0: 33) are more than 5 minutes longer. The same five routes are in the ratings file since #1117.
Second copy after this one is live: Kelle's upper part (22941637) red, its lower part (53764523) called Kelle Schwarz, and
Gobba di Rollin (44334079, 803858804) marked as a guess (#1118). The printed map has 29 on the black part and 29a on the
red one. The operator's live map gives both parts the number 29 and has no 29a: "Kelle" red, "Kelle Schwarz" black. The
names and colours follow the live map.

## Runs the resort draws easier than ours (2027-01-01)

The resort's map, its list and a second, blind reader agree on each; merged first, then pushed.

| mountain | change | copy | build |
| --- | --- | --- | --- |
| Himos (`hiihtokeskus-himosvuori`) | 25 West Park (570 m, steepest 30 m 15.5 degrees): red to blue | `-chk` | 038327864712 |

Himos: of 924 trips none is lost, longer or harder, 33 cross less ground above the skier's level, with today's directions and with v.1.3.0.

## Open rows in Europe where a run may be shown too easy (2027-01-01)

All open rows in Europe that wait for the resort were read for a run that may be too easy. Twelve were looked at on today's live maps.

| Mountain | Live before | Copy | Rows done |
| --- | --- | --- | --- |
| Guzet-Neige (`guzet-neige`) | fc345e4f41c6 | d8d553c6fc82 (`-chk`) | 1342 in part |

- **Guzet-Neige:** the unnamed line 149923529 (598 m, from the foot of the Col d'Escot chair to the top of Picou) turns from green to blue. The resort's map draws the blue Les Crêtes there and nothing green. Green and blue are one level in the directions, so no trip changes. Read by one reader. 48 runs, 0 lost; tests/resorts, tests/connections and tests/run-ends pass.
- **Right as they are, closed:** Disentis (229), Adelboden-Lenk (239), Kreischberg (261), Saalbach (263), 4 Vallées (265), Le Grand Domaine (266), Anzère (270), Hafjell (271). Port Ainé (1358): the piece in question is red on ours already.
- **Didveli (189):** Half Pipe 1 stays green. The blue Half Pipe 2 is missing on ours and waits for a new extract.

**Maps read on 2027-01-01:** Hafjell (www.alpinco.com), Valmorel (www.valmorel.com, 2026-27), Bakuriani (mta.ski) and Guzet (www.guzet.ski, 2025). The others rest on the readings of December. Nothing was tried on a real phone.

## Evening of 2027-01-01: the end of the two-colour list outside Europe

| Mountain | Live build before | Copy | What changed |
| --- | --- | --- | --- |
| Altay Alps (`altay-alps`) | 1f2f63502f60 | 7947a93a74e7 (`-eu`) | 542759159 gets the guess mark its two neighbours already have: one of the three is the black Могул (row 1834) |
| Hida Nagareha (`hida-nagareha`) | 608efb81cbd2 | b52ea7514fd6 (`-eu`) | the resort's map lets people ride down the 1st quad and the 10th pair lift; the resort's lift names |
| Tateyama Sanroku (`tateyama-sanroku`) | e0ce6b5b6ff2 | 420de6ffb132 (`-eu`) | 627383003 above 527 m and the link 627383004 are black, not red (row 1895) |

Trips with today's directions and with v.1.3.0, the same result for both: Altay Alps 112, Hida Nagareha 264, Tateyama Sanroku 264; none lost, none with more ground above the skier's level. At Hida Nagareha 36 trips have less hard ground, and 26 of them take over 5 minutes longer for it. The three map test suites pass. Nothing was tried on a real phone.

## Night of 2027-01-01: two lines moved by the aerial photo

| Mountain | Live build before | Copy | What changed |
| --- | --- | --- | --- |
| Cannon Mountain (`cannon-mountain`) | ba918d9b356a | 3f88f377366d (`-air`) | The Saddle (463133959, blue) on its real cut, and the 315 m of it that climb 28 m are a walk, not skiing (row 1943) |
| Adelboden-Lenk (`adelboden-lenk`) | 134308c83be1 | b96ed6b92cac (`-air`) | Lägerpiste (148806213, black) round a pond instead of over its edge, at most 13.9 m; steepest 30 m 31.5 to 31.4 degrees, climb 0.2 m as before (row 1939) |

Trips with today's directions and with v.1.3.0, the same result for both: Cannon 612, Adelboden 3,444; none lost, none with more ground above the skier's level. At Cannon one trip takes 5.8 minutes longer for blue, black and expert skiers, from the bottom of Cannonball Quad to the top of Mittersill Double (13.0 to 18.8 minutes, by the lift, 0 m on foot): the old way skied the climb. No run lost its way in or out (115 and 192 checked). The three map test suites pass. Nothing was tried on a real phone.

The Lägerpiste crosses open meadow, where there is no cut to follow: it was moved because of the water, with a written exception. The resort's own map (www.infosnow.ch, read 2027-01-01, 23:11 UTC) draws run 50 black in the same place, too coarsely to show the pond.

## 2027-01-02: one gap closed, two lines moved by the aerial photo

| Mountain | Live build before | Copy | What changed |
| --- | --- | --- | --- |
| Zermatt-Cervinia (`zermatt`) | 7f99fa891723 | 01c2ee22b12f (`-air`) | 22 m of road that the map lacked are a walk in the directions, from (8959, 13477) to (8939, 13487) (row 1941); card: 150 runs |
| Elsigenalp (`elsigenalp`) | 08a5524032fb | 5db72a57a738 (`-air`) | 126 Talabfahrt (949455813, blue) on its road for about 580 m just below the top station, at most 43 m moved; steepest 30 m from 27 to 15 degrees, climb 5.1 m as before |
| Hunter Mountain (`hunter-mountain`) | 1a97a7abbd90 | 9ca8c0a004cf (`-air`) | KMC Drive (9000000006, green) on the path behind the hotel instead of over its roof, at most 45 m moved; steepest 30 m from 5.1 to 8.3 degrees, climb from 0 to 1.0 m |

Trips with today's directions and with v.1.3.0: Elsigenalp 924, Hunter 924; none lost, none with more ground above the skier's level, none over 5 minutes longer, and one at Elsigenalp with less. Zermatt with today's directions: 34,584, none lost, none with more ground above the level, none over 5 minutes longer; with v.1.3.0 the same. No run lost its way in or out (383, 38 and 78 checked).

The two moved lines are exceptions to the light/dark test, whose score does not rise (0.24 to 0.22 and 0.26 to 0.22): the Talabfahrt's road lies in deep shade, and the KMC path is no forest cut. Corrected 2027-01-02: the scores first written here were 0.00 because the check had asked the wrong photo source; measured again on the right photo.

The three map test suites pass. Nothing was tried on a real phone.

## 2027-01-02, later: six lines led off buildings, trees and a pond

| Mountain | Live build before | Copy | What changed |
| --- | --- | --- | --- |
| Gstaad-Saanen-Rougemont (`gstaad-saanen-rougemont`) | 99550baa4fd5 | 1778071e2202 (`-air`) | 80 on its forest road, at most 22.3 m moved; 83, 82, 46 and 70 round the buildings they crossed, at most 15.3 m |
| Rinerhorn (`rinerhorn`) | a2ec2695b184 | 5ff42cd32bc2 (`-air`) | 4b Spina round the shore of the Nülli See instead of over it, at most 26.7 m moved |

Climb and steepest 30 m of each line are in `aerial-check-swiss-2.md`. No level, colour or guess mark changed.

Trips with today's directions and with v.1.3.0, the same result for both: Gstaad 760, Rinerhorn 364; none lost, none with more or less ground above the skier's level, none over 5 minutes longer. No run lost its way in or out (37 and 43 checked). The three map test suites pass. Nothing was tried on a real phone.

All six are exceptions to the light/dark test, whose score does not rise by the 0.05 it asks: five cross open ground or water, where there is no cut, and the forest road of 80 lies in shade.

## 2027-01-02, third group: three lines led off a barn, a tarn and a stream

| Mountain | Live build before | Copy | What changed |
| --- | --- | --- | --- |
| Wildhaus (`wildhaus`) | 070deca87ada | 860fe7c3e4c7 (`-air`) | Galferroute beside the barn it crossed, at most 7.4 m moved |
| Madrisa (`madrisa`) | 1ed17c570398 | c24675bf926b (`-air`) | 4 past a small tarn and 10 over its road bridge, at most 12 m moved |

Climb and steepest 30 m of each line are in `aerial-check-swiss-2.md`. No level, colour or guess mark changed.

Trips with today's directions and with v.1.3.0, the same result for both: Wildhaus 612, Madrisa 1,104; none lost, none with more ground above the skier's level, none over 5 minutes longer. No run lost its way in or out (49 and 26 checked). The three map test suites pass. Nothing was tried on a real phone.

All three are exceptions to the light/dark test, whose score does not rise: they cross open ground, or a road in shade.

## 2027-01-02, fourth group: two lines led off two roofs

| Mountain | Live build before | Copy | What changed |
| --- | --- | --- | --- |
| La Berra (`la-berra`) | 2f8b90d5b68f | 1335a8a5407f (`-air`) | Le Brand and Les Pointes clear of the buildings at the valley station, at most 7.1 m and 3.9 m moved |

Climb and steepest 30 m of each line are in `aerial-check-swiss-2.md`. No level, colour or guess mark changed.

Trips with today's directions and with v.1.3.0, the same result for both: 180; none lost, none with more ground above the skier's level, none over 5 minutes longer. No run lost its way in or out (15 checked). The three map test suites pass. Nothing was tried on a real phone.

Both are exceptions to the light/dark test, whose score does not rise: they cross open ground beside buildings.

## 2027-01-02, fifth group: three lines led off three buildings

| Mountain | Live build before | Copy | What changed |
| --- | --- | --- | --- |
| Nara (`nara`) | 160ac5381e35 | 900d951dad94 (`-air`) | 7 Monti and 6 Pian Di clear of two buildings, at most 13 m and 10 m moved |
| Stoos (`stoos`) | 6f2eb88c251d | 644439d35c31 (`-air`) | an unnamed blue run clear of the hotel's porch, at most 5.5 m moved |

Climb and steepest 30 m of each line are in `aerial-check-swiss-2.md`. No level, colour or guess mark changed.

Trips with today's directions and with v.1.3.0, the same result for both: Nara 364, Stoos 1,512; none lost, none over 5 minutes longer. Stoos: none with more ground above the skier's level. Nara: 21 trips with 8 m more, because 7 Monti, the only way to the valley, is itself 8 m longer now. No run lost its way in or out (27 and 32 checked). The three map test suites pass. Nothing was tried on a real phone.

7 Monti and the Stoos run are exceptions to the light/dark test, whose score does not rise: they cross open ground beside buildings. 6 Pian Di passes it (0.14 to 0.29).

## 2027-01-02, sixth group: six lines led onto a road and off three roofs, a pond and a tennis court

| Mountain | Live build before | Copy | What changed |
| --- | --- | --- | --- |
| Meiringen-Hasliberg (`meiringen-hasliberg`) | 232288ca4873 | ec5389742006 (`-air`) | an unnamed red onto its forest road, two blue runs clear of a barn and a gondola station, 8 off a small pond, at most 12.6 m moved |
| Saint-Cergue (`saint-cergue`) | dccff184b57b | 2aeba4151edb (`-air`) | Corps de Garde round the corner of a tennis court, at most 8.4 m moved |
| Brunni-Haggenegg (`brunni-haggenegg`) | fb7e08bbfc9b | 89c2704d4437 (`-air`) | an unnamed blue run between a hut and the restaurant, at most 7.4 m moved |

Climb and steepest 30 m of each line are in `aerial-check-swiss-2.md`. No level, colour or guess mark changed.

Trips with today's directions and with v.1.3.0, the same result for both: Meiringen-Hasliberg 1,984, Saint-Cergue 180, Brunni-Haggenegg 180; none lost, none with more ground above the skier's level, none over 5 minutes longer. No run lost its way in or out (62, 12 and 11 checked). The three map test suites pass. Nothing was tried on a real phone.

All six are exceptions to the light/dark test, whose score does not rise: five cross open ground, and the forest road lies in shade.

## 2027-01-02, seventh group: five lines led off four roofs and out of a clump of trees

| Mountain | Live build before | Copy | What changed |
| --- | --- | --- | --- |
| Amden-Arvenbüel (`amden-arvenbuel`) | f13049f0e9dd | fe3d10dd7a0e (`-air`) | two unnamed blue runs clear of a house and a hut, at most 10.1 m moved |
| Sarn-Heinzenberg (`sarn-heinzenberg`) | 12eda7672e8b | f0cc9a3791f0 (`-air`) | an unnamed blue run clear of a hut, another onto the grass strip beside a clump of spruce, at most 24.4 m moved |
| Fideriser Heuberge (`fideriser-heuberge`) | fb3e481aa037 | 8371767ce82b (`-air`) | an unnamed blue run clear of a hut, at most 5.9 m moved |

Climb and steepest 30 m of each line are in `aerial-check-swiss-2.md`. No level, colour or guess mark changed.

Trips with today's directions and with v.1.3.0, the same result for both: Amden-Arvenbüel 60, Sarn-Heinzenberg 24, Fideriser Heuberge 60; none lost, none with more ground above the skier's level, none over 5 minutes longer. No run lost its way in or out (11, 13 and 9 checked). The three map test suites pass. Nothing was tried on a real phone.

All five are exceptions to the light/dark test, whose score does not rise: they cross open ground.

## White Pass and Eldora, lines only (2027-01-02, #837)

| Mountain | Live build before | Copy | What changed |
| --- | --- | --- | --- |
| White Pass (`white-pass`) | 37507010c222 | f8931373dddf (`-air`) | Base Area Access (green) onto its lane, at most 13.3 m moved |
| Eldora (`eldora`) | 28d14b5ace85 | 1da01090b89e (`-air`) | Alpenhorn (black) onto its cut, at most 19.3 m moved |

Climb, steepest 30 m and photo score of each line are in `aerial-check-us-1.md`. No level, colour or guess mark changed.

Trips with today's directions and with v.1.3.0, the same result for both: White Pass 480, Eldora 760; none lost, none with more ground above the skier's level, none over 5 minutes longer. No run lost its way in or out (72 and 73 checked). The three map test suites pass. Nothing was tried on a real phone.

Both are exceptions to the light/dark test, whose score rises by less than 0.05: the old line lay in trees and the lane is seen as one strip, half of it in shade.
