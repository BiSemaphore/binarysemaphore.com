#!/bin/bash
# Runs every python block in a chapter and checks the copy rules.
#   bash verify.sh <chapter.mdx> <scratch dir>
# PY picks the interpreter (default python3); give it a venv with numpy when
# the chapter needs it. Never a local language model: stand-ins in plain
# Python or NumPy only (Shahid's rule).
F=$1; SCRATCH=${2:?scratch dir}; PY=${PY:-python3}
HERE=$(cd "$(dirname "$0")" && pwd)
D=$(mktemp -d "$SCRATCH/run.XXXX")
python3 - "$F" "$D" <<'PYEOF'
import re, sys
s = open(sys.argv[1]).read()
for i, b in enumerate(re.findall(r"```python\n(.*?)```", s, re.S)):
    m = re.match(r"# file: (\S+\.py)", b)
    open(f"{sys.argv[2]}/" + (m.group(1) if m else f"b{i:02d}.py"), "w").write(b)
print("words", len(s.split()),
      "| dashes", len(re.findall("[\u2013\u2014]", s)),
      "| escaped $", s.count("\\$"),
      "| clock words", re.findall(r"\b(?:\d+|twelve|twenty)[- ]weeks?\b|\bweek \d|\bhours? a day|\bmonth \d", s))
print("diagrams", re.findall(r'<Diagram name="([^"]+)"', s))
PYEOF
for f in "$D"/*.py; do [ -e "$f" ] || continue; echo "=== $(basename "$f")"; (cd "$D" && "$PY" "$f" 2>&1 | tail -25); done
node "$HERE/compile.mjs" "$F" 2>&1 | tail -3
