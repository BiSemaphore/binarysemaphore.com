#!/bin/bash
# Checks an assembled chapter: no dashes or clock words, every figure it names
# exists, every python block runs (in chapter order), and the body compiles as
# the site compiles it. On success it writes <chapter>.verified (the file's
# sha256), which publish.sh requires, so only a verified body is published.
#   bash verify.sh <chapter.mdx> <scratch dir> [python]
set -o pipefail
HERE=$(cd "$(dirname "$0")" && pwd)
ROOT=$(git -C "$HERE" rev-parse --show-toplevel)
F=$(cd "$(dirname "$1")" && pwd)/$(basename "$1")
SCRATCH=$(mkdir -p "${2:?scratch dir}" && cd "$2" && pwd)
PY=${3:-python3}; case "$PY" in /*) ;; */*) PY=$(cd "$(dirname "$PY")" && pwd)/$(basename "$PY") ;; esac
D=$(mktemp -d "$SCRATCH/run.XXXX")
rm -f "$F.verified"
fail=0
python3 - "$F" "$D" "$ROOT" <<'PYEOF' || fail=1
import re, sys
s = open(sys.argv[1]).read(); d = sys.argv[2]; root = sys.argv[3]
bad = 0
# Python blocks: ```python or ```py exactly (not pycon, pyi or python-repl).
names = []
for i, b in enumerate(re.findall(r"```(?:python|py)(?![\w-])[^\n]*\n(.*?)```", s, re.S)):
    m = re.match(r"# file: (\S+\.py)", b)
    name = m.group(1) if m else f"b{i:02d}.py"
    if name in names:
        print(f"FAIL two blocks are both {name}"); bad = 1
    names.append(name)
    open(f"{d}/{name}", "w").write(b)
open(f"{d}/.order", "w").write("".join(n + "\n" for n in names))
dashes = len(re.findall("[\u2013\u2014]", s))
# A study clock fails (no weeks, hours or schedules for the reader). Other
# time words are listed to check by eye: "what the user said last week" in
# a chapter about memory is content, "the first week you learn" is not.
clock = re.findall(r"\b(?:\d+|one|two|three|four|six|twelve|twenty)[- ]weeks?\b|\b(?:week|day|month) \d+\b|\bhours? a (?:day|week)\b", s, re.I)
check = re.findall(r"\bweeks?\b|\bfor hours\b|\bhalf an hour\b|\b(?:first|second|next|last) (?:week|day|month)\b", s, re.I)
if check:
    print("time words to check by eye:", check)
print("words", len(s.split()), "| dashes", dashes, "| clock words", clock)
# Every <Diagram name> must be a drawn diagram or a section figure.
diagrams = open(f"{root}/src/components/ai-stack/diagrams/index.tsx").read()
block = diagrams[diagrams.index("export const DIAGRAMS = {"):]
block = block[: block.index("} as const;")]
known = set(re.findall(r'^\s*"?([\w-]+)"?:\s*\w+,', block, re.M))
known |= set(re.findall(r'^  "([\w-]+)": \{', open(f"{root}/src/lib/section-figures.ts").read(), re.M))
used = re.findall(r'<Diagram name="([^"]+)"', s)
unknown = [n for n in used if n not in known]
print("diagrams", used, "| unknown", unknown)
sys.exit(1 if bad or dashes or clock or unknown else 0)
PYEOF
while IFS= read -r name; do
  [ -n "$name" ] || continue
  echo "=== $name"
  (cd "$D" && "$PY" "$name" 2>&1 | tail -25) || { echo "FAIL $name"; fail=1; }
done < "$D/.order"
node "$HERE/compile.mjs" "$F" || fail=1
if [ $fail -eq 0 ]; then shasum -a 256 "$F" | cut -d' ' -f1 > "$F.verified"; echo "verified"; else echo "NOT verified"; fi
exit $fail
