#!/bin/bash
# runs every suite (pass names to run only those); prints failures and the tally of each
cd "$(dirname "$0")"; export NODE_PATH=/opt/npm-tools/node_modules
for f in ${@:-$(ls *.test.js | sed 's/.test.js//')}; do
  out=$(timeout 300 node $f.test.js 2>&1); echo "== $f: $(echo "$out" | grep -E '^[0-9]+/[0-9]+ passed' | tail -1)"; echo "$out" | grep -E '^FAIL' | cut -c1-700
done
echo ALLDONE
