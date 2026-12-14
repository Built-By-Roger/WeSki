# Resume note (single coordinator session, from 2026-12-14)

Owner's way of working (2026-12-14): one session only, one task at a time, push after each, keep this note current.
Order: 1 preview keeps features, 2 squares off the preview, 3 rating/fix branches into main, 4 Alta+Snowbird,
5 names by language, 6 Park City, 7 gate holds, 8 ratings. Drift check: tools/bulk/drift.py (this branch).

## Branches made this session (local work pushed when the full tests pass)
- #458 claude/preview-keeps-features: deploy.yml job test-site-build + tools/preview/features.sh, deploy.mjs --prebuilt.
  Standing branch for unmerged preview features: claude/preview-features (= main + names once #459 is open).
- Item 2 (squares): claude/preview-features starts fresh from main (+ names), so no squares; preview-dec13 retired
  (everything else on it was the names work). claude/map-squares, squares-1..6 abandoned.
- #459 claude/names-by-language: tools/place_names.py, fetch_names.py, names_i18n.json, src/mountainnames.js.
- claude/ratings-north-america: fix-garceau + ratings-ca-1 + ratings-us-1/2 + ratings-us-east-1 + ratings-na-1.
  Conflicts: black-mountain, lutsen, beaver-creek official files: took the us-2 versions (the ones the rebuilt
  preview maps used). index.json: main's, with checked/trails for the 23 rebuilt + 4 Quebec maps.
  Drift (preview vs live) clean for all 23: ratings, short connector pieces, spelling; Mt Rose gains its 5 Chutes.
  To push: node tools/preview/maps.mjs fetch <23 ids>; node tools/maps_r2.mjs push <ids>.
- claude/fixes-held-mountains: the 14 fix-* branches; 14 new mountains (maps on preview R2 only: fetch + push them,
  then empty NOT_UPLOADED in tests/resorts.test.js). hochoetz held as duplicate of hochoetz-kuhtai.
  The 5 'checked' changes from fix branches (saas-fee, obergurgl, kronplatz, kaprun, hinterstoder) were reverted:
  their live maps have no ratings yet (they come with the EU ratings branches).
- Park City (claude/quality-park-city): drift clean (Cabriolet -> Skyway 2 sections; 9 Deer Valley runs out, all on
  the deer-valley map). Ready to push.
- claude/alta-snowbird: tools/resorts/alta-snowbird.json + official merged + emergency entry (Snowbird + Alta in
  "more"). Building. After: hold alta and snowbird as parts of alta-snowbird.
