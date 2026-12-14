# Resume note (single coordinator session, from 2026-12-14)

Owner's way of working (2026-12-14): one session only, one task at a time, push after each, keep this note current.
The task list and owner decisions are in the handoff prompt; the order is: 1 preview keeps features, 2 squares off the
preview, 3 rating/fix branches into main, 4 Alta+Snowbird, 5 names by language, 6 Park City, 7 gate holds, 8 ratings.

## State
- Item 1: issue #458, branch claude/preview-keeps-features (deploy.yml job test-site-build + tools/preview/features.sh,
  deploy.mjs --prebuilt). Standing branch for unmerged preview features: claude/preview-features.
- Item 2 (squares): done by starting claude/preview-features fresh from main + the names branch, instead of reverting
  squares out of claude/preview-dec13 (all of its other content was the names work, now rebuilt). preview-dec13 retired.
- Item 5 (names) done early: issue #459, branch claude/names-by-language (tools/place_names.py, fetch_names.py,
  names_i18n.json, src/mountainnames.js).
- Next: full tests, PRs for #458 and #459, then claude/preview-features = main + names, then the rating branches.
