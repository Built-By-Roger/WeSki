# Project log

**This is history, not instructions.** It says what was done, found and decided on the dates given, and what was planned
then. Some of it has been replaced since. For what holds now read `CLAUDE.md` and the document for the job.
Newest first. Day-to-day changes are in the git history and the merged pull requests.

## 2026-12-23: directions measure the links the build made up (#657)

Rule: "Ski joins" in `docs/MAPS.md`. Compared with the directions on `main` on 1,351 live maps (copied 13:57 UTC): up to 60
trips a map from a lift's top to another lift's bottom, 54,487 at each limit, both measured by the new rule. "Km above" is
the distance on runs, links and walks above the skier's limit, all trips together; "unwarned" the part nobody was told of.

| Limit | Km above | Unwarned km | Trips with some unwarned | No route any more | Much longer | Much shorter |
| --- | --- | --- | --- | --- | --- | --- |
| Green | 18,624 → 17,857 | 1,462 → 0 | 11,057 → 0 | 3 | 416 | 629 |
| Blue | 1,808 → 1,642 | 147 → 0 | 1,901 → 0 | 3 | 107 | 28 |
| Black | 281 → 237 | 13 → 0 | 177 → 0 | 0 | 41 | 0 |
| Double black | 1 → 0 | 1 → 0 | 23 → 0 | 0 | 34 | 0 |

"Much longer" or shorter: by half and by 5 minutes; the average trip takes the same time. 399 trips have over 30 m more
above the limit and nothing easier in return, most of them for a much quicker way; in 46 the old way was closed or really
climbs more than was told. The trips without a route all lead to the lift Ried at Kronplatz (35 of all its trips at each of
the two limits). Chair 6 at Crystal Mountain has only a walk of 1,218 m over black ground that nobody confirmed. It and
the 1,014 m at Mount Washington Alpine (Eagle Express to Gold Digger) come first among the links to replace by the real way.

The hillside across a link was measured and left out. Held over 40 m, over 25° was found on 8.9% of confirmed green run
(104 m pieces), 9.4% of blue, 28.7% of black: it does not tell green from blue. It would raise 938 of 87,331 links.

Three things were tried and changed on the way: a short steep link priced so high that green skiers got more real runs
above their level, then a rule that never let runs get harder and so sent green skiers over black links to save metres of
blue (a review found it; now both count alike), and blue links over 150 m closed to green skiers (now 300 m).

## 2026-12-20: Sign in with Apple and Google, a backup email sender (#625)

Owner decision: one sign-in card everywhere (Apple, then Google, then "Use email instead"); a confirmed email that
matches opens the existing account; a Hide My Email address that matches nothing offers "Link an existing account" once.
Built on the server, the website and both phone apps (iPhone: Apple's and Google's own sign-in; Android: Google's, and
Apple's web sign-in). Cloudflare's own email sending needs Workers Paid for any recipient, so Brevo's free plan (300 a
day) is the backup when Resend refuses. Sign-ins already lasted 180 days without use; now every visit renews the cookie.
Terms (`TERMS_V` 2026-12-20) and privacy policy updated. Owner's steps: `docs/SIGN_IN_SETUP.md`. Not tried on a real phone.

## 2026-12-17: phone sensors on by default

Owner decision (Connor): every phone sensor of #552 (compass, barometer and motion activity, battery saver, the "battery
low" warning to the group) is on from the start, each switchable off in More, so skiers get the accuracy without
hunting for a setting. The two-button motion question went: the phone's own permission question comes by itself the
first time the map tracks the skier. The first-start terms screen, the terms and the privacy policy say so. Rule for
skiers who had the earlier default: "Phone sensors and the battery flag" in `docs/PRIVACY_DATA.md`. Not tried on a real
phone.

## 2026-12-15: audit of runs hidden in the hand checks

The owner opened Verbier's interactive map and found La Meina and Les Chottes, hidden that day as "(abandonné)", drawn
there as closed red runs. Every run the 2026-12-15 hand checks hid or cut back was then looked up in the resort's own
interactive map data (infosnow for Verbier, Lumiplay for Tignes – Val d'Isère, Courchevel and Méribel, itinemap for
Les 3 Vallées) or its list. La Meina, Les Chottes and Greppon Blanc 3 were drawn again (config `way_tags`); Kadjar at
Tignes, on no resort source, was hidden in full; the rest stayed as they were. Rule recorded in `docs/MAP_CONFIG.md`.

## 2026-12-15: resort ratings come first

Owner decision: the resort sets its own trail ratings, so its published list, interactive piste map or trail map is the source, in that order of efficiency ("Where ratings come from" in `docs/TRAIL_RATINGS.md`).

## 2026-12-13: a release goes live, not a merge (#433)

Until then every merge to `main` also updated the live site and uploaded an iPhone build to TestFlight. `CLAUDE.md` was split
into current rules, documents by subject and this log the same day (#327).

## 2026-11-30: clean-up

- Ten scripts in `tools/dev/` that nothing referred to were removed; the old Cloudflare Worker `weski` was gone.
- The Android app was started (#229); Google Play billing was built on 2026-12-01.

## 2026-11-25: trees and land cover

The 210 land-cover files (`landcover.z8`) were uploaded to R2 `preview/data/<id>/` only, waiting for the owner's approval.
They have since gone live with the trees and the edge blend (a sample checked on the live site on 2026-12-13).

## 2026-11-24: batch 2 of the automatic builder

**Batch 2 (2026-11-24), the owner's list of 50** (Mountain Creek to Niseko United; Courchevel and Méribel as one map,
Chamonix as three, Val Gardena and Alta Badia as two, Boston Mills and Brandywine as two): 54 maps, 40 publish, 14 held.
Table, matching notes and the builder fixes it needed (umbrella outlines such as Les 3 Vallées and Ski Arlberg,
avalanche ropeways, canopy memory, forecast catalog folding): `tools/bulk/batch-2.md`. Maps are on disk in that
session only, not on R2 or the preview; the committed index lists the 40, so they must be built again (or fetched) and
pushed before the branch reaches `main`. `build_globe.py` needs `GLOBE_NPM_DIR` here (cdn.jsdelivr.net is not reachable).

## 2026-11-23: first automatic batch of 100 (#45, #104-#106)

100 US and Canadian mountains were built with no hand edits (`tools/bulk/run_batch.py`: `autoconfig.py` config from
OpenSkiMap, terrain by country, rule-based joins, steepness check) and scored by `tools/bulk/gate.py`: 79 publish, 21
held (`"hold"` in the config keeps a mountain out of the committed index). Table, timings, storage and the free-plan
estimate: `tools/bulk/batch-1.md`; how-to: "Building a batch" in `docs/ADDING_MOUNTAINS.md`. The maps are on the
preview only (R2 `preview/data/<id>/`); they go live only after the owner approves: `node tools/preview/maps.mjs fetch
<ids>` (copies them back from the preview if not on disk), `node tools/maps_r2.mjs push <ids>`, then merge. The index
must not reach `main` before that push. Their ratings come from OpenStreetMap (3 from resort feeds) and the app says
"not yet checked against the resort's own list"; 17 sit on 30 m terrain (British Columbia, Alberta) with a note.
Rule-based fixes run only for configs with `"auto": true`; the 60 hand-checked maps are unchanged.

## 2026-11-23: rebuild of all 60 maps and joins

All 60 maps were rebuilt with the full method (#82 northeast, #86 west/Alps/Japan, merged via #87) and pushed live after
the owner approved the preview. `tools/check_connections.py`, the allow-lists and the new join rules date from this (see
"Joins" in `docs/MAP_CONFIG.md`): 1,868 + 726 automatic ski joins that climbed had let directions ski uphill. Missing runs were
traced at Big Sky, Snowbird, Telluride and Alta (#87) from the trail map tied to the ground, the canopy map and terrain.
Doubled runs (hand-drawn `extra_trails` that OSM later mapped itself, e.g. 17 at Keystone's Outback, and OSM drawing a
run twice) are being removed in a follow-up branch, with an automatic rule and a "doubled" check.

## 2026-11-23: emergency numbers (#92)

Numbers came from the resorts' own pages found by web
search (the pages themselves could not be opened from the container); 54 of 60 have one. No number for Geto Kogen,
Mount Southington, Ski Sundown, Pizol (resort uses the EchoSOS app), Saalbach and SkiWelt (report at lift stations).

## 2026-11-21 to 11-23: the whole resort, first time

**Whole resort, first time (2026-11-21):** the pipeline widens the OpenStreetMap download until nothing joined to
the resort reaches its edge (`tools/extent.py`), the build keeps everything joined to the resort even outside its
OSM outline, and every official json carries the resort's `"lifts"` (feed, or read off the trail map); the card
blocks on any listed chair or gondola missing from the map. Palisades had lost its Sherwood bowl and Snowshoe its
Silver Creek area before this. The search never crosses into a neighbour: it passes a lift outside the outline only
when the lift is on the resort's list. `tools/whole_check.py <ids>` checks built maps without rebuilding (run on all
50 on 2026-11-21: Pizol, Val Thorens, SkiWelt and La Plagne had lifts missing, now added). Lift lists were added to 35
more official jsons on 2026-11-22 (#79) and to the last eight on 2026-11-23 (#59: Zermatt, Pizol, Magic Mountain, Les
Contamines, La Plagne, Les Arcs, Tignes – Val d'Isère, Val Thorens), so every official json now has one. That check found
Tignes – Val d'Isère's two underground funiculars (Funival, Perce-Neige) missing: OSM tags them `railway=funicular`,
which the build only takes from the config's `extra_lifts` (as Zermatt's Sunnegga Express and Les Arcs' Express).
See "Getting the whole resort" in `docs/ADDING_MOUNTAINS.md`.

## 2026-11-21 and 11-22: how we work

The process in `docs/DEVELOPMENT_PROCESS.md` was agreed on 2026-11-21. The earlier working branch
`claude/ecstatic-hamilton-2gsp2q` was folded into `main` and deleted on 2026-11-22.

## 2026-11-19: runs no source placed

Replaced by the table in `docs/MOUNTAIN_CHECKLIST.md`.

- Still missing after the 2026-11-19 pass (no source placed them): Stratton "Stevek" (new, not on any map found),
  Sugarbush "Rob Roy" (Mt. Ellen), Zermatt Paradise (10), Mittelritz (30) and Platte (31, orange ski routes below
  Hohtälli), Pre de Veau-Pirovano; SkiWelt 8, La Plagne Croes and Jarsey, Tignes Combe du Géant and Les Champions,
  Geto C4.

## 2026-11-18: open items and feeds

Not checked again when this log was made (2026-12-13).

- Known open items: Saddleback "Morning Glory" is not reachable from the base in the routing graph; Les Arcs has a
  loose "Droset" piece; Zermatt's planned Breitboden to Rosenritz chair was removed and should return if it opens;
  a few dead-end runs remain at several resorts (see each build's connectivity report).
- US resort feeds: only the four Alterra resorts answer on `mtnpowder.com`. Future Alterra resorts on the list
  (check which of the next ten are Alterra-owned) may work the same way: try
  `official_ratings.py fetch mtnpowder <resortId> <id>` with nearby ids before reading a map by hand.

## 2026-11-17: logo rounds

- History: round 1 mixed concepts; round 2 less minimalist; round 3 two directions the owner asked for, a chairlift
  seen from behind with a mountain view (A1 to A4) and off-angle twin peaks with three skiers' crossing tracks (B1 to
  B4); the owner picked "Bluebird" (taken to mean the twin peaks; the chairlift version shared the name, so confirm).
  Round 4 (current file) is six more realistic twin-peak versions: 1 Tracks in the snow, 2 Closer in, 3 One colour
  each, 4 Route to a friend, 5 Meet here, 6 Your line. The owner then supplied their own logo instead (see `docs/NAME_AND_LOGO.md`).

## 2026-11-17: screens restyled

The start screen then had a painted thumbnail for every resort (`thumbSvg`, generated, not photos); built mountains have had
their own picture since 2026-11-24 ("Mountain cards" in `docs/ADDING_MOUNTAINS.md`).

Not yet confirmed with the owner:
which Group mock-up they prefer, and putting test mode under Appearance & advanced rather than at the top of More.

## 2026-11-17: the plan for the paid web app

The full plan is in the launch plan document. In order: one-page website; sign-in by email link; checkout
through a seller-of-record service (handles sales tax; the owner chose this over raw Stripe on 2026-11-17). Checked live
on 2026-11-17: Lemon Squeezy closed new sign-ups on 2026-11-16 and shuts down 2027-03-31 (moving to Stripe Managed
Payments: 3.5% on top of Stripe's 2.9% + 30¢, plus Billing and +1.5% international cards, Checkout or Payment Links only).
Paddle: 5% + 50¢ all-in, no monthly fee, monthly payouts (minimum $100), asks for bespoke pricing under $10, reviews the
website and business before going live. Recommended Paddle. The owner was also advised to form one LLC first and open the
payment account and file the trademark in its name; paywall
(the map stays free; which features sit behind the plan is set out in the launch plan document, confirm with the owner); manage-plan screen; safety notice
shown before first use (the app is a guide, not a substitute for resort signs and ski patrol); terms and privacy
policy (location data is the sensitive part: say what is stored, for how long, who sees it); credits for OpenStreetMap
and terrain sources; a weather source licensed for commercial use; a "report a map mistake" button; an
add-to-home-screen guide for iPhone. Accounts and payments need the owner to create the outside accounts themselves;
keys go in through the credential form, never chat.

## The "What is next" list as it stood on 2026-12-13

**Forecast section: built (2026-11-22); full view behind the pass since 2026-11-23 (#115).** Issues #2 to #11, #15, #19 and #34 are merged; #12 is the acceptance test and `docs/FORECAST.md`.
Left: #17 (allow pinch-zoom, needs a real iPhone and both owners), #42 (Connor: `IP_SALT` secret, R2 `push --all`, optional
`ARCHIVE_ADMIN_SECRET`), follow-up issues #50 (resorts out of season) and #51 (very cold days), and a season of archived
forecasts plus skier feedback before the scores can be calibrated for real. A published release reaches both the live site
and, as a TestFlight build (`.github/workflows/ios-beta.yml`, `ios-beta/`), testers' phones; a merge reaches neither.

1. Rating check: all 50 done, including Val Thorens's Orelle side and the sixteen northeast mountains added on 2026-11-18.
2. (Done) Rename to SkiWithMe and new icons. The old `weski` Worker is gone from the Cloudflare account (seen 2026-11-30).
3. Paid web app: built 2026-11-20, then switched off (live since the Paddle go-live switch, #165; see `docs/PAID_TIER.md`). Remaining: the owner's
   accounts (LLC, domain, Resend, Paddle) and secrets, contact details in the legal pages, the one-page website,
   a report-review script, and a real purchase tested end to end.
4. Next US resorts (use `docs/ADDING_MOUNTAINS.md`; batches of ten). Built on 2026-11-18: eight northeast ones (Killington, Sunday River, Sugarloaf, Okemo, Mount Snow,
   Stratton, Loon, Whiteface), then eight Indy Pass northeast ones (Waterville Valley, Bolton Valley, Burke, Magic Mountain,
   Berkshire East, Catamount, Ragged, Pats Peak), then Mohawk, Powder Ridge, Ski Sundown, Mount Southington, Bretton Woods,
   Hunter, Windham and Wachusett. Small Connecticut hills have thin OpenStreetMap data (Southington mapped 9 of 14 runs;
   the rest were traced by hand, see `extra_trails`);
   the trail-count test now only asks for more than 7 runs where the index lists fewer than 30. Built 2026-11-21 with the new pipeline (the owner asked to work up toward 2,000+):
   Palisades Tahoe, Deer Valley, Solitude, Crystal Mountain, Snowshoe, Big Sky, Jackson Hole, Snowbird, Alta, Telluride
   (60 in all). Next: Aspen Snowmass, Beaver Creek, Northstar, Tremblant, Blue Mountain, Bear Mountain, June, Taos,
   Brighton, Sun Valley. On 2026-11-24 the owner approved a list of 50 picked by a score, and
   waived the preview check for it. The score and the conditions: "Choosing which mountains to add next" in
   `docs/ADDING_MOUNTAINS.md`.
5. Native wrapper (Capacitor) for the stores: background GPS, in-app purchases, demo mode for reviewers.
6. Trademark: the owner intends to file "SKIWITHME" (one word) themselves at the USPTO; Claude drafts, the owner files.
7. Open questions from the owner's phone: frame rate dropped from 120 to 30 fps at times; motion is now capped
   at 60 fps by default ("120 fps motion" in More). Awaiting their retest. The speed work of 2026-11-23 (#88, see
   `docs/PERFORMANCE_PLAN.md` "Built") cut the drawing per frame to a fifth to a third: simpler run lines, ground in
   chunks with distance detail and off-screen culling, lift detail by distance, softer picture while moving, fewer idle
   redraws, ground set-up in a worker, "Smooth edges" switch (on by default again since 2026-11-23, owner's request).
   Not yet measured on a phone.
