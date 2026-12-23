# Whistler Bowl, closed in 2026-27 (2026-12-23)

The resort's 2026-27 map hatches the whole Whistler Bowl below Peak Lookout, with West Cirque, as "Closed for 2027" (read
2026-12-15, #485). OpenStreetMap marked the same runs access=no. The live map (build e4ac2e5d572d) still showed Whistler Bowl
(way 255941587, 1,081 m, black) as open, and directions used it. West Cirque is not on the live map.

**Copy on the preview: build ba72208eb971.** Hidden: the Whistler Bowl line and the outline of the bowl. The line was never
surveyed: OpenStreetMap has only the outline, and the build drew its middle. Nothing else changed. Not live, not merged.

## Not known

The picture of the resort's map was not at hand: skimap and the resort's own site are closed to us. The place was taken from
OpenStreetMap's outline of the bowl and the note of 15 December. Somebody who can see the map has to say:

1. Does the hatching cover these? Inside the outline lie Doom (377 of 377 m), Gloom (428 of 428 m), Grande Finale (the top 477
   of 1,101 m), Escalator (122 of 228 m), Elevator (94 of 208 m), Sunrise (80 of 217 m) and Alley Bear (212 of 597 m, shown as
   not official). The note says Doom is labelled outside the closed area. All of them are still shown.
2. Does the map show an open way from the top of Peak Express to West Ridge, and one to Shale Slope? None is drawn in our data.
   Those two would open most of the runs below. Nothing was drawn by guess.

## What changes for directions

20 runs (8.2 km) lose their way in, the same at every limit:
West Ridge, Everglades, Doom, Gloom, Grande Finale, West Bowl (1174287420), Elevator, Escalator, Sunrise, Everglades Glades,
Bonsai, Bonsai Glades, Frog Hollow; Shale Slope, Shale Chute, Chris's Drop, Monkey's Butt Backside, Key West, Left Hook, Waterfall
Cliffs Drop. Surprise, North Face and Air Jordan Drop had no way in before either.

Trips to the feet of the 26 lifts (without carpets), from the tops of those lifts and of all open runs, 18,928 at each limit;
all are found on both maps:

| Limit | Through the bowl on live | Who |
| --- | --- | --- |
| Green, blue | 52 each | only somebody already at the top of Grande Finale or Gloom |
| Black | 69 | from the top of Peak Express 24, Peak to Creek - Upper 22, Matthew's Traverse 23 |
| Double black | 27 | the same three: 11, 6, 10 |

All 520 trips from a lift top to one of the 20 runs went through the bowl at every limit; the copy finds none of them.
Left: somebody already standing on one of the cut-off runs west of the bowl can still be led over Escalator, Grande Finale, Gloom or
Doom inside the outline (312 trips at black, 130 at green, 26 of each from the top of North Face, whose first 8 m touch it).

## Before it goes live

`tests/connections.test.js` fails on the copy until these 24 names are in `tests/fixtures/connections/whistler-blackcomb.json`
under `unreachable`, in the same pull request: Shale Slope, Grande Finale, Left Hook, Gloom, West Ridge, Elevator, Escalator,
Everglades, Chris's Drop, Monkey's Butt Backside, Key West, Waterfall Cliffs Drop, Air Jordan Drop, Frog Hollow, Doom, Shale Chute,
Sunrise, Alley Bear, West Bowl, Bonsai, Tiger's Terrace, Everglades Glades, Bonsai Glades, Come Chute.

They are ready, with the hide, on the branch claude/whistler-bowl-closed. Decided by the controller: Doom, Gloom and Grande Finale
stay visible. If that branch is not on main at the merge of the hand-check branches, `do_merge.py` writes `drop_ways` in the config
and `hide` with both sources in the ratings file. When the bowl opens again, take out both, and the 24 names.
