#!/bin/bash
# The test site is main plus the preview features not merged yet (#458, "Test site" in docs/DEVELOPMENT_PROCESS.md).
# Run by the Deploy workflow's job "test-site-build", on a checkout of main with its whole history, WITHOUT the deploy
# token: it merges the standing branch claude/preview-features into the checkout. When that merge conflicts it keeps
# plain main and opens (or updates) an issue that names the feature commits touching the clashing files; when it merges
# cleanly it closes that issue. Prints what the test site will hold to $GITHUB_STEP_SUMMARY when set.
set -u
BRANCH=claude/preview-features
TITLE="Test site: the preview features could not be merged with main"
R=${GITHUB_REPOSITORY:-Built-By-Roger/WeSki}
say() { echo "$1"; [ -n "${GITHUB_STEP_SUMMARY:-}" ] && echo "$1" >> "$GITHUB_STEP_SUMMARY"; return 0; }
open_issue() { gh api "repos/$R/issues?state=open&per_page=100" --jq ".[]|select(.title==\"$TITLE\")|.number" | head -1; }

if ! git fetch -q origin "$BRANCH" 2>/dev/null; then say "No branch $BRANCH: the test site gets plain main."; exit 0; fi
git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
FEAT=$(git rev-parse --short FETCH_HEAD)
if [ -z "$(git log --oneline HEAD..FETCH_HEAD)" ]; then say "$BRANCH has nothing that is not on main: the test site gets plain main."; exit 0; fi
if git merge -q --no-edit -m "Test site: main plus $BRANCH" FETCH_HEAD; then
  say "Test site: main plus $BRANCH ($FEAT):"
  say "$(git log --no-merges --format='- %h %s' HEAD^1..HEAD^2)"
  N=$(open_issue)
  [ -n "$N" ] && gh api -X PATCH "repos/$R/issues/$N" -f state=closed -f state_reason=completed --jq '"closed #\(.number)"' \
    && gh api "repos/$R/issues/$N/comments" -f body="Merged cleanly again in run ${GITHUB_RUN_ID:-?}: the test site has the preview features." --jq .id >/dev/null
  exit 0
fi
FILES=$(git diff --name-only --diff-filter=U)
git merge --abort
BODY="The Deploy run ${GITHUB_SERVER_URL:-https://github.com}/$R/actions/runs/${GITHUB_RUN_ID:-?} could not merge \`$BRANCH\` ($FEAT) with main ($(git rev-parse --short HEAD)), so the test site now shows plain main, without the preview features.

Files that clash:
$(echo "$FILES" | sed 's/^/- `/; s/$/`/')

Feature commits that touch them (fix these):
$(git log --no-merges --format='- %h %s' HEAD..FETCH_HEAD -- $FILES)

To fix: \`git switch $BRANCH && git merge origin/main\`, solve the clash, push. The next merge to main (or Actions → Deploy → Run workflow on main) puts the features back, and this issue closes itself."
N=$(open_issue)
if [ -n "$N" ]; then gh api "repos/$R/issues/$N/comments" -f body="$BODY" --jq '"commented on #\(.number)"' 2>/dev/null || true
else gh api "repos/$R/issues" -f title="$TITLE" -f body="$BODY" --jq '"opened #\(.number)"' || true; fi
say "::warning::$BRANCH clashes with main in: $(echo $FILES). The test site gets plain main."
exit 0
