#!/bin/bash
# Publishes one verified chapter body to Postgres, after backing up the row.
#   bash publish.sh <slug> <chapter.mdx> <scratch dir>
# The body must be the one verify.sh passed (it checks <chapter>.verified), and
# it compiles again here. Reads and writes through the management API, so a
# draft chapter works too. The token comes from SUPABASE_ACCESS_TOKEN, or from
# ~/.zshenv where this machine keeps it (read by zsh, which wrote it).
set -eo pipefail
HERE=$(cd "$(dirname "$0")" && pwd)
slug=$1; F=$(cd "$(dirname "$2")" && pwd)/$(basename "$2"); SCRATCH=$(mkdir -p "${3:?scratch dir}" && cd "$3" && pwd)
[[ "$slug" =~ ^[a-z0-9]+(-[a-z0-9]+)*$ ]] || { echo "not a slug: $slug"; exit 2; }
[ -f "$F.verified" ] && [ "$(shasum -a 256 "$F" | cut -d' ' -f1)" = "$(cat "$F.verified")" ] \
  || { echo "not verified, or changed since: run verify.sh on $F first"; exit 2; }
node "$HERE/compile.mjs" "$F" >/dev/null
REF=${SUPABASE_PROJECT_REF:-yqtycashmmvyoqxilgrn}
if [ -z "$SUPABASE_ACCESS_TOKEN" ] && [ -f ~/.zshenv ] && command -v zsh >/dev/null; then
  SUPABASE_ACCESS_TOKEN=$(zsh -c '. ~/.zshenv >/dev/null 2>&1; print -r -- "$SUPABASE_ACCESS_TOKEN"')
fi
[ -n "$SUPABASE_ACCESS_TOKEN" ] || { echo "no SUPABASE_ACCESS_TOKEN"; exit 2; }
API="https://api.supabase.com/v1/projects/$REF/database/query"
query() { # $1: a JSON file holding {"query": ...}; prints the JSON rows
  curl -sf -X POST "$API" -H "Authorization: Bearer $SUPABASE_ACCESS_TOKEN" -H "Content-Type: application/json" --data @"$1"
}
mkdir -p "$SCRATCH/backups"
B="$SCRATCH/backups/$slug.$(date +%Y%m%d-%H%M%S).json"
python3 -c "import json,sys;print(json.dumps({'query':f\"select slug, status, body_mdx from public.documents where collection='chapter' and scope='ai-stack' and slug='{sys.argv[1]}'\"}))" "$slug" > "$SCRATCH/q.json"
query "$SCRATCH/q.json" > "$B"
python3 -c "import json,sys;r=json.load(open(sys.argv[1]));assert len(r)==1,f'expected one chapter row, found {len(r)}';print('backed up',r[0]['status'],len(r[0]['body_mdx'] or ''),'chars to',sys.argv[1])" "$B"
python3 - "$F" "$slug" > "$SCRATCH/q.json" <<'PYEOF'
import json, sys
b = open(sys.argv[1]).read(); slug = sys.argv[2]
assert "$chapterbody$" not in b
print(json.dumps({"query": f"update public.documents set body_mdx = $chapterbody${b}$chapterbody$, updated_at = now() where collection='chapter' and scope='ai-stack' and slug='{slug}' returning slug, reading_minutes, length(body_mdx) as len;"}))
PYEOF
R=$(query "$SCRATCH/q.json")
python3 -c "import json,sys;r=json.loads(sys.argv[1]);assert len(r)==1,f'write touched {len(r)} rows: {sys.argv[1][:200]}';print('published',r[0])" "$R"
