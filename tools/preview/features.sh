#!/bin/bash
# The test site is main plus every feature still being tried there (#458, owner 2026-12-14; "Test site" in
# docs/DEVELOPMENT_PROCESS.md). A feature is on the test site while its pull request into main is open and carries the
# label "test-site". Once it is merged it is part of main, and the rest are built on top of the new main.
#
#   features.sh check   in the required "Checks / lint" job of every pull request: the pull request (already combined
#                       with main by GitHub) must combine cleanly with every other test-site feature, or the check fails
#                       and names the clash. So a clash is fixed before a merge, never found after one.
#   features.sh build   in the Deploy workflow's job "test-site-build", WITHOUT the deploy token: combines main with
#                       every test-site feature. A feature is never left out (owner, 2026-12-14). Should two still
#                       clash (both changed after the last check), the clash is solved by keeping the feature's version
#                       of those lines, and an issue asks for a proper fix. If even that fails, or the result does not
#                       build, the job fails and the test site keeps its previous version, every feature still on it.
# Needs the whole history (fetch-depth: 0) and GH_TOKEN (read access to pull requests; issues for build).
set -u
MODE=${1:-}
R=${GITHUB_REPOSITORY:-Built-By-Roger/WeSki}
LABEL=test-site
TITLE="Test site: a clash between features needs a look"
say() { echo "$1"; [ -n "${GITHUB_STEP_SUMMARY:-}" ] && echo "$1" >> "$GITHUB_STEP_SUMMARY"; return 0; }
git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"

# open pull requests into main with the label, from this repository (never a fork), oldest first: "number branch title"
FEATURES=$(gh api "repos/$R/pulls?state=open&base=main&per_page=100" --jq "[.[] | select(any(.labels[]; .name == \"$LABEL\")) | select(.head.repo.full_name == \"$R\")] | sort_by(.number) | .[] | \"\(.number) \(.head.ref) \(.title)\"") || { echo "could not list the pull requests"; exit 1; }
SELF=${PR_NUMBER:-}

combine() {   # combine <number> <branch>: merge that feature into the checkout; prints the clashing files on failure
  git fetch -q origin "+refs/pull/$1/head:refs/feature/$1" || return 2
  if git merge -q --no-edit -m "Test site: #$1 ($2)" "refs/feature/$1" >/dev/null 2>&1; then return 0; fi
  git diff --name-only --diff-filter=U
  git merge --abort
  [ "$MODE" = build ] || return 1
  # building the test site: never leave a feature out. Combine it anyway, its own version winning on the lines that
  # clash (return 3); only if even that fails (a file deleted on one side, say) is it not combined (return 1).
  if git merge -q --no-edit -X theirs -m "Test site: #$1 ($2), clash solved by keeping its version" "refs/feature/$1" >/dev/null 2>&1; then return 3; fi
  git merge --abort
  return 1
}

if [ "$MODE" = check ]; then
  # GitHub checks out the pull request combined with main (two parents: main, then the pull request). Start from main,
  # add the other features as the test site would, then this pull request: only its own clashes fail it.
  [ -z "$SELF" ] && { echo "not a pull request: nothing to check"; exit 0; }
  ME=$(git rev-parse HEAD^2) || { echo "expected GitHub's combined checkout of the pull request"; exit 1; }
  git checkout -q --detach HEAD^1
fi
BASE=$(git rev-parse HEAD)
FAILED="" ADDED="" SOLVED=""
while read -r N B T; do
  [ -z "${N:-}" ] && continue
  [ "$N" = "$SELF" ] && continue
  OUT=$(combine "$N" "$B"); RC=$?
  if [ $RC = 0 ]; then say "- with #$N $T ($B)"; ADDED="$ADDED $N"; continue; fi
  if [ $RC = 3 ]; then say "- with #$N $T ($B): clash in $(echo $OUT) solved by keeping its version"; ADDED="$ADDED $N"
    SOLVED="$SOLVED
- #$N $T (branch \`$B\`), in: $(echo $OUT)"; continue; fi
  FAILED="$FAILED
- #$N $T (branch \`$B\`), in: $(echo $OUT)"
done <<< "$FEATURES"

if [ "$MODE" = check ]; then
  [ -n "$FAILED" ] && say "Note: these features already clash with each other, not with this pull request:$FAILED"
  if git merge -q --no-edit -m "this pull request" "$ME" >/dev/null 2>&1; then
    say "Combines cleanly with every feature on the test site (the checkout is now that combination: the next step builds it)."; exit 0
  fi
  FILES=$(git diff --name-only --diff-filter=U); git merge --abort
  WHO=$(while read -r N B T; do [ -z "${N:-}" ] || [ "$N" = "$SELF" ] && continue
    case " $ADDED " in *" $N "*) ;; *) continue;; esac
    [ -n "$(git diff --name-only "$(git merge-base "$BASE" "refs/feature/$N")" "refs/feature/$N" -- $FILES)" ] && echo "- #$N $T (branch \`$B\`)"
  done <<< "$FEATURES")
  say "This pull request clashes with features still being tried on the test site, in: $(echo $FILES)
${WHO:-(the files above)}
Fix it before merging: bring the newest main and that feature into this branch, solve the clash, push. Merging now
would take that feature off the test site."
  exit 1
fi

[ "$MODE" = build ] || { echo "usage: features.sh check|build"; exit 1; }
N=$(gh api "repos/$R/issues?state=open&per_page=100" --jq ".[]|select(.title==\"$TITLE\")|.number" | head -1)
if [ -z "$FAILED$SOLVED" ]; then
  say "Test site: main plus every feature above."
  [ -n "$N" ] && gh api -X PATCH "repos/$R/issues/$N" -f state=closed -f state_reason=completed --jq '"closed #\(.number)"'
  exit 0
fi
RUN="${GITHUB_SERVER_URL:-https://github.com}/$R/actions/runs/${GITHUB_RUN_ID:-?}"
if [ -n "$FAILED" ]; then
  BODY="The Deploy run $RUN could not combine these features with main and the other features, even by keeping their version of the lines that clash:$FAILED

So the test site was NOT updated: it still shows its previous version, with every feature on it. Bring the newest main and the other features into that branch, solve the clash, push, then run Actions → Deploy → Run workflow on main. This issue closes itself once everything combines."
else
  BODY="The Deploy run $RUN found clashes it solved by itself, so every feature is still on the test site:$SOLVED

On the lines that clashed, the feature's own version was kept, so the change just merged into main is not on the test site at those lines. Bring the newest main into that branch, solve the clash properly, push. This issue closes itself once everything combines cleanly."
fi
if [ -n "$N" ]; then gh api "repos/$R/issues/$N/comments" -f body="$BODY" --jq '"commented on #\(.number)"' || true
else gh api "repos/$R/issues" -f title="$TITLE" -f body="$BODY" --jq '"opened #\(.number)"' || true; fi
if [ -n "$FAILED" ]; then say "::error::Not combined, so the test site keeps its previous version:$FAILED"; exit 1; fi
say "Clashes solved by keeping each feature's version:$SOLVED"
exit 0
