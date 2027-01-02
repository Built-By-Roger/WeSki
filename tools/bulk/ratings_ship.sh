#!/bin/bash
# usage: tools/bulk/ratings_ship.sh [--colour] <id>...   finish + apply + tests; pushes to R2 ONLY if every test passes.
# Prints the apply summary per id (easier must be empty). Restores the map of an id whose tests fail.
cd "$(dirname "$0")/../.."; export RATINGS_WORK=${RATINGS_WORK:-/tmp/weski-ratings}
COL=""; [ "$1" = "--colour" ] && { COL=--colour; shift; }
for i in "$@"; do python3 tools/bulk/ratings_finish.py $i "resort map (skimap.org)" $COL 2>&1 | tail -2; done
rm -rf /tmp/weski-out; python3 tools/bulk/apply_official.py $PWD /tmp/weski-out "$@" 2>&1 | tail -$#
python3 - "$@" <<'P'
import json,sys
for i in sys.argv[1:]:
    try: d=json.load(open(f'/tmp/weski-out/{i}.json'))
    except Exception: print(i,'no summary'); continue
    print(i,{k:(v if not isinstance(v,list) or len(v)<12 else (len(v),v[:6])) for k,v in d.items() if k in('ok','err','harder','easier','hidden','shown','lifts_hidden','lifts_shown','runs_shown')})
P
if npx vitest run tests/resorts tests/connections tests/cards.test.js 2>&1 | tee /tmp/ship-test.txt | grep -qE "FAIL|failed"; then
  echo "TESTS FAILED: not pushed"; grep -E "FAIL" /tmp/ship-test.txt | head; exit 1; fi
echo "tests pass"; node tools/maps_r2.mjs push "$@" 2>&1 | grep -E 'uploaded|WARNING|\{ until'
