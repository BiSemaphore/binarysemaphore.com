#!/bin/bash
# Publishes one chapter body to Postgres, after backing up the live one.
#   bash publish.sh <slug> <chapter.mdx> <scratch dir>
# Needs SUPABASE_ACCESS_TOKEN (exported from ~/.zshenv) and .env.local.
set -e
slug=$1; F=$2; SCRATCH=${3:?scratch dir}
ROOT=$(git rev-parse --show-toplevel)
REF=yqtycashmmvyoqxilgrn
source ~/.zshenv
set -a; source "$ROOT/.env.local"; set +a
mkdir -p "$SCRATCH/backups"
B="$SCRATCH/backups/$slug.$(date +%Y%m%d-%H%M%S).json"
curl -s "$NEXT_PUBLIC_SUPABASE_URL/rest/v1/documents?collection=eq.chapter&scope=eq.ai-stack&slug=eq.$slug&select=slug,body_mdx" \
  -H "apikey: $NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY" > "$B"
python3 -c "import json,sys;r=json.load(open(sys.argv[1]));assert len(r)==1 and len(r[0]['body_mdx'])>1000,'no backup';print('backed up',len(r[0]['body_mdx']),'chars to',sys.argv[1])" "$B"
python3 - "$F" "$slug" > "$SCRATCH/q.json" <<'PYEOF'
import json, sys
b = open(sys.argv[1]).read(); slug = sys.argv[2]
assert "$chapterbody$" not in b
print(json.dumps({"query": f"update public.documents set body_mdx = $chapterbody${b}$chapterbody$, updated_at = now() where collection='chapter' and scope='ai-stack' and slug='{slug}' returning slug, reading_minutes, length(body_mdx) as len;"}))
PYEOF
curl -s -X POST "https://api.supabase.com/v1/projects/$REF/database/query" \
  -H "Authorization: Bearer $SUPABASE_ACCESS_TOKEN" -H "Content-Type: application/json" --data @"$SCRATCH/q.json"; echo
