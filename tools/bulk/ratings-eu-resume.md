# European and Japanese ratings: resume note

Task (2026-12-14, from the coordinator): give the most-visited live mountains outside North America that have no
`tools/official/<id>.json` their resort's own ratings. Typed sources first (Intermaps data, resort piste lists, PDF
text); read the resort's trail map only where none exists. Branches `claude/ratings-eu-<n>`, preview only
(`node tools/preview/maps.mjs <id>`), one push per mountain, no live R2 push.

Candidates, biggest first (live, no official file on main or on the unmerged ratings branches): espace-diamant,
grandvalira, le-grand-massif, les-sybelles, estacio-d-esqui-baqueira-beret, sierra-nevada, serfaus-fiss-ladis,
serre-chevalier, le-grand-domaine, foret-blanche-vars-risoul, galibier-thabor, les-deux-alpes, zillertal-arena, trysil,
la-clusaz, snow-space-salzburg, ...

Intermaps maps that answer (winter.intermaps.com/<map>/data?lang=de): bad_kleinkirchheim, gerlitzen, nassfeld, kronplatz,
kitzsteinhorn, silvretta_arena, soelden. Zillertal maps are on zillertal.intermaps.com, which this session's network
does not reach (a request to the owners would be needed). Many guessed names answer 500: that is "no such map".
`tools/intermaps_ratings.py` now also strips a dot after a run number ("1. FIS-Abfahrt").

Done on `claude/ratings-eu-1`: nassfeld-mokrine, bad-kleinkirchheim. Skipped: gerlitzen-alpe (label "Pisten, sehr leicht"
is not in the script's list; not guessed).

Both maps rebuilt and uploaded to the preview. The gate HOLDS them: the resort's lift list (taken from Intermaps, ski
school lifts, conveyors and some chairs) names lifts the map does not have (Nassfeld: Madritschenbahn, Moessernbahn,
Sonnleitnbahn, Troeglbahn and others; Bad Kleinkirchheim: Bach-Foerderbaender, Skischullift I St. Oswald). The ratings
match now; the missing lifts are a separate map job, so these two stay preview only until the lifts are settled.

## claude/ratings-eu-2 (2026-12-14), all preview only
Intermaps maps used: andermatt_sedrun_disentis (skiarena-andermatt-sedrun and bergbahnen-disentis share it; its lift list is
left out of both files so neither map grows over the other), schladming_dachstein (planai-hochwurzen; four areas, lift list
left out; labels without a clear colour, such as "Pisten", "Pisten, sehr leicht" and "Skirouten, leicht/mittel", are left
out with `--skip-unknown`, those runs keep their OpenStreetMap rating), katschberg (katschberg-aineck).
Results: Andermatt-Sedrun 54 of 162 matched, 5 ratings changed (4 ski routes and Hinter Boerdli now black; Schijenstock
Abfahrt still shows ski route against the resort's red); Disentis 35 matched, Acletta (alt) still ski route against black;
Planai 73 matched; Katschberg 50 of 67 matched, Schwaigabfahrt blue to red. Gate: all pass except Planai-Hochwurzen,
held for "3 runs drawn twice" (already in the quality list; not caused by the ratings).
Intermaps maps that answered but are not used yet: heiligenblut (not in our index), gerlitzen (label "Pisten, sehr leicht"
now skippable with `--skip-unknown`), kronplatz, kitzsteinhorn, silvretta_arena, soelden (all already have official files).
Next candidates: espace-diamant, grandvalira, le-grand-massif, les-sybelles, baqueira-beret, sierra-nevada,
serfaus-fiss-ladis, serre-chevalier (French, Spanish and Tyrol resorts: no Intermaps map found by guessing names; other typed
sources still to look for: Skiinfo-style piste lists, resort piste reports, PDF text).

Blocked (2026-12-14): the resorts' own sites for the big French, Spanish and Andorran candidates (grandvalira.com checked)
are not reachable from this session, and zillertal.intermaps.com is not either. Without a typed source the only route is
reading the resort's trail map (skimap.org), which is slow. Asked the coordinator which to do.

Hostnames that would give typed sources (refused by this session's network, not tested further): `www.grandvalira.com`
(snow report / piste list) and `zillertal.intermaps.com` (Mayrhofen-Hippach, Zillertal Arena, Hochzillertal: the same
Intermaps data as winter.intermaps.com). The French resorts' own sites were not tried (no host was guessed); the pages to
look for are their snow report / piste list, then ask for that exact host. Owners approved trail-map reading (skimap.org)
meanwhile; started with Espace Diamant, Grandvalira, Le Grand Massif.

Espace Diamant (hand-read, preview only, gate passes): skimap 39564 is the whole-area winter map (46132 is a Les Saisies village
map without pistes, 46133 a summer bike map). 97 runs rated, 157 matched; the only change is Alpages blue to red. Runs read
with doubt (both Chevreuil, Rhodos, Sapinette, Ecureuil, Ecureuils) are left unrated. 60 of the map's runs are unrated.
Method that worked: map_read.py tiles at 400 dpi, one helper reads every tile against the sheet, a second helper re-reads
only the runs where it disagreed with OpenStreetMap; keep only "sure" readings.

Grandvalira (hand-read, preview only): skimap 46741 (English edition) has a text layer for summits and lifts but not for runs, so tiles were read.
113 runs rated, 159 matched; Fis black, Isard, Pala Nova and Pardal red now follow the map. Jardi Grau Roig is a beginners
area label, left unrated. Next: le-grand-massif (skimap 805: only summer bike maps listed, look for a winter one), les-sybelles,
baqueira-beret, sierra-nevada, serfaus-fiss-ladis, serre-chevalier.

Baqueira-Beret (hand-read, preview only): skimap 49637 (2026-27, a JPEG). 98 runs rated; Barlongueta (ski route), Dera Reina 2,
Lebre (blue), Orqueta 1, Ta Argulls (red) now follow the map. Next: serfaus-fiss-ladis (skimap 4544), serre-chevalier (692),
les-sybelles (765), le-grand-massif (805, only summer maps seen), sierra-nevada.

Usage limit hit (resets 14:50 UTC). Serfaus-Fiss-Ladis: skimap 47888 downloaded, tiles cut (scratchpad sf/), the reading helper
was cut off before writing notes.txt; redo: `python3 tools/skimap.py get 47888 m.bin`, `map_read.py tiles ... --dpi 400`,
`map_read.py sheet serfaus-fiss-ladis`, one helper reads, a second re-reads only disagreements, keep "sure" readings.

## State at the pause (2026-12-14, owner decision: builders paused)
Done, preview only, pushed: `claude/ratings-eu-1` (nassfeld-mokrine, bad-kleinkirchheim: Intermaps; gate holds both for lifts
the maps lack) and `claude/ratings-eu-2` (Intermaps: skiarena-andermatt-sedrun, bergbahnen-disentis, planai-hochwurzen,
katschberg-aineck; hand-read maps: espace-diamant, grandvalira, estacio-d-esqui-baqueira-beret). Gate passes for all but
Nassfeld, Bad Kleinkirchheim (missing lifts) and Planai-Hochwurzen (3 old doubled runs).
Not done: serfaus-fiss-ladis (the reading helper was stopped before writing notes; the files in scratchpad are gone with the
session, redo the steps above), serre-chevalier (skimap 692), les-sybelles (765), le-grand-massif (805), sierra-nevada, and the
rest of the candidate list. Gerlitzen Alpe can be done with `intermaps_ratings.py gerlitzen gerlitzen-alpe --skip-unknown`.
Both ratings branches also carry `tools/intermaps_ratings.py`, which is not on main.
