#!/bin/sh
# C10.4: test a development package the way Mr. Bennett receives it. Extracts the ZIP into a new empty folder and, from
# that copy only: checks the files every page needs, runs the unit tests, serves the extracted site/ and opens it in a
# browser, failing on any missing file (HTTP 404) or page error.
#   sh tests/tools/package-check.sh PACKAGE.zip
set -eu
ZIP=$(cd "$(dirname "$1")" && pwd)/$(basename "$1")
HERE=$(cd "$(dirname "$0")" && pwd)
WORK=$(mktemp -d); trap 'rm -rf "$WORK"' EXIT
cd "$WORK" && unzip -q "$ZIP"
TOP=$(ls -d */ | head -1); cd "$TOP"
echo "== extracted $(find . -type f | wc -l) files into a new folder"
for f in site/index.html site/js/build.js site/js/learn.js site/js/narration.js site/css/app.css site/data/access.json \
         site/data/narration.json site/data/learn/index.json package.json tests/tools/learn-lib.mjs tools/review/serve.pl; do
  [ -e "$f" ] || { echo "MISSING $f"; exit 1; }
done
[ ! -e site/data/preview.json ] || { echo "site/data/preview.json must not be in a package"; exit 1; }
echo "== unit tests (extracted copy)"
node --test tests/*.test.mjs 2>&1 | grep -E "^# (pass|fail)"
node --test tests/*.test.mjs >/dev/null 2>&1 || { echo "unit tests failed"; exit 1; }
echo "== browser smoke (extracted copy)"
python3 -I "$HERE/package-smoke.py" "$(pwd)/site"
