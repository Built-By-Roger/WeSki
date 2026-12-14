# Resume note (single coordinator session, from 2026-12-14)

Owner's way of working (2026-12-14): one session only, one task at a time, push after each, keep this note current.
Order: 1 preview keeps features, 2 squares off the preview, 3 rating/fix branches into main, 4 Alta+Snowbird,
5 names by language, 6 Park City, 7 gate holds, 8 ratings. Drift check: tools/bulk/drift.py (this branch).

## State (2026-12-14, late)
- Test site design (owner): features being tried = open PRs labelled `test-site`; the required check combines and
  builds them with each PR; after a merge Deploy rebuilds main + features (clash -> -X theirs + issue; unbuildable ->
  keep previous). PR #463 (issue #458). The standing-branch plan and preview-dec13 are retired; squares abandoned.
- PRs open, all five combined pass the full tests (4244) and lint:
  #463 preview-keeps-features, #464 names-by-language (label test-site), #465 ratings-north-america (#460),
  #466 fixes-held-mountains (#461), #467 alta-snowbird (#462).
- Pushed live to R2 (owner's standing approval, drift checked): 23 NA rebuilt maps + park-city, the 14 fixed
  mountains, alta-snowbird. r2.json updated on the fix and alta-snowbird branches.
- Merging the PRs one by one: the Forecast catalog is one line, so later PRs conflict; re-apply with
  catalog_add.py / the alta row edits and re-merge main.

## Next
- Item 7: Gulmarg (claude/fix-gulmarg; needs hand links, skimap 1117), Shahdag, Nassfeld/Bad Kleinkirchheim/Planai.
- Item 8: lookout-pass ratings (skimap 482, map 37853), then Serfaus-Fiss-Ladis, Serre-Chevalier, Les Sybelles,
  Le Grand Massif, Sierra Nevada; then the quality list.
