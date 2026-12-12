#!/bin/bash
# Checks an assembled chapter: no dashes or clock words, every python block
# runs, and the body compiles as the site compiles it. Exits non-zero on any
# failure, so it can gate a publish.
#   bash verify.sh <chapter.mdx> <scratch dir> [python]
set -o pipefail
HERE=$(cd "$(dirname "$0")" && pwd)
F=$(cd "$(dirname "$1")" && pwd)/$(basename "$1")
SCRATCH=$(mkdir -p "${2:?scratch dir}" && cd "$2" && pwd)
PY=${3:-python3}; case "$PY" in /*) ;; */*) PY=$(cd "$(dirname "$PY")" && pwd)/$(basename "$PY") ;; esac
D=$(mktemp -d "$SCRATCH/run.XXXX")
fail=0
python3 - "$F" "$D" <<'PYEOF' || fail=1
import re, sys
s = open(sys.argv[1]).read()
for i, b in enumerate(re.findall(r"```(?:python|py)[^\n]*\n(.*?)```", s, re.S)):
    m = re.match(r"# file: (\S+\.py)", b)
    open(f"{sys.argv[2]}/" + (m.group(1) if m else f"b{i:02d}.py"), "w").write(b)
dashes = len(re.findall("[\u2013\u2014]", s))
# A study clock (no weeks, days or schedules for the reader), not any
# number of hours: "an outage of 3 hours" is fine, "week 2" is not.
clock = re.findall(r"\b(?:\d+|one|two|three|four|six|twelve|twenty)[- ]weeks?\b|\b(?:week|day|month) \d+\b|\bhours? a (?:day|week)\b", s, re.I)
print("words", len(s.split()), "| dashes", dashes, "| clock words", clock)
print("diagrams", re.findall(r'<Diagram name="([^"]+)"', s))
sys.exit(1 if dashes or clock else 0)
PYEOF
for f in "$D"/*.py; do
  [ -e "$f" ] || continue
  echo "=== $(basename "$f")"
  (cd "$D" && "$PY" "$(basename "$f")" 2>&1 | tail -25) || { echo "FAIL $(basename "$f")"; fail=1; }
done
node "$HERE/compile.mjs" "$F" || fail=1
[ $fail -eq 0 ] && echo "verified" || echo "NOT verified"
exit $fail
