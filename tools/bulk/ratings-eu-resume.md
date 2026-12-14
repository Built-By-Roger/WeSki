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
