#!/bin/bash
# Publishes one chapter body to Postgres, after backing up the live row.
#   bash publish.sh <slug> <chapter.mdx> <scratch dir>
# Run verify.sh first. Needs SUPABASE_ACCESS_TOKEN (exported from ~/.zshenv).
# Reads and writes through the management API, so a draft chapter works too.
set -eo pipefail
slug=$1; F=$2; SCRATCH=$(mkdir -p "${3:?scratch dir}" && cd "$3" && pwd)
[[ "$slug" =~ ^[a-z0-9]+(-[a-z0-9]+)*$ ]] || { echo "not a slug: $slug"; exit 2; }
REF=yqtycashmmvyoqxilgrn
API="https://api.supabase.com/v1/projects/$REF/database/query"
source ~/.zshenv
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
