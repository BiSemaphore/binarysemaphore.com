#!/usr/bin/env bash
# Static gate for UI work: lint, types, tests, then rules read off the diff
# against origin/main (copy, security, hygiene). FAIL blocks, WARN needs a reason.
#   bash .claude/skills/ui-iterate/check.sh          # per-item gate
#   bash .claude/skills/ui-iterate/check.sh --full   # also build, and audit when deps changed
set -uo pipefail
cd "$(git rev-parse --show-toplevel)" || exit 2

FULL=0; [ "${1:-}" = "--full" ] && FULL=1
fails=0; warns=0
fail() { echo "FAIL  $*"; fails=$((fails + 1)); }
warn() { echo "WARN  $*"; warns=$((warns + 1)); }
step() { echo; echo "== $*"; }

run() { # run <label> <cmd...>: keep the tail of the output only when it fails
  local label=$1; shift
  local out; out=$("$@" 2>&1); local code=$?
  if [ $code -eq 0 ]; then echo "ok    $label"; else fail "$label"; echo "$out" | tail -40; fi
}

step "errors"
run "lint" npm run -s lint
run "typecheck" npm run -s typecheck
run "unit tests" npm run -s test
[ $FULL -eq 1 ] && run "build" npm run -s build

BASE=$(git merge-base origin/main HEAD 2>/dev/null || echo HEAD)
# Added lines in tracked files (committed or not) plus whole untracked files.
# Generated notebook MDX and lockfiles are not ours to police.
EXCLUDE=(':!src/content/notebooks/**' ':!package-lock.json' ':!*.png' ':!*.jpg' ':!*.webp' ':!*.svg')
added() { # added <pathspec...>: "file:+line" for every added line
  git diff -U0 "$BASE" -- "$@" "${EXCLUDE[@]}" | awk '/^\+\+\+ b\//{f=substr($0,7)} /^\+[^+]/{print f": "substr($0,2)}'
  git ls-files --others --exclude-standard -- "$@" "${EXCLUDE[@]}" | while read -r u; do
    [ -f "$u" ] && grep -nH '' "$u" 2>/dev/null | sed 's/^\([^:]*\):[0-9]*:/\1: /'
  done
}
ALL=$(added .)
changed=$( (git diff --name-only "$BASE"; git ls-files --others --exclude-standard) | sort -u)

step "copy"
# Dashes and emojis everywhere except the owner's editorial MDX.
hits=$(echo "$ALL" | grep -v '\.mdx: ' | perl -CS -ne 'print if /[\x{2013}\x{2014}]/')
[ -n "$hits" ] && { fail "em or en dash in added lines"; echo "$hits" | head -20; } || echo "ok    no dashes"
hits=$(echo "$ALL" | perl -CS -ne 'print if /[\x{1F000}-\x{1FAFF}\x{2600}-\x{27BF}\x{2B50}\x{2B55}\x{FE0F}]/')
[ -n "$hits" ] && { fail "emoji in added lines"; echo "$hits" | head -20; } || echo "ok    no emojis"
hits=$(added src public | grep -v 'what-local-first-buys-you' | grep -i 'local[- ]first')
[ -n "$hits" ] && { fail "\"local-first\" in copy"; echo "$hits"; } || echo "ok    no local-first"

step "design"
hits=$(added 'src/components/**/*.tsx' 'src/app/**/*.tsx' | grep -E '#[0-9a-fA-F]{3,8}\b' | grep -v 'src/components/field/figures' | grep -v 'data-backdrop-light')
[ -n "$hits" ] && { warn "hex colour in a component (use a token)"; echo "$hits" | head -10; } || echo "ok    no hex in components"
hits=$(added 'src/components/**/*.tsx' 'src/app/**/*.tsx' | grep -E '>[[:space:]]*[A-Za-z][^<{}]{24,}[[:space:]]*<' | grep -v 'src/lib/site')
[ -n "$hits" ] && { warn "long literal text in JSX (copy belongs in src/lib/site.ts)"; echo "$hits" | head -10; } || echo "ok    copy in site.ts"

step "security"
hits=$(echo "$ALL" | grep -E 'dangerouslySetInnerHTML|\.innerHTML[[:space:]]*=|\beval\(|new Function\(' | grep -vE '^\.(claude|agents)/')
[ -n "$hits" ] && { fail "raw HTML or eval added"; echo "$hits"; } || echo "ok    no raw HTML or eval"
hits=$(echo "$ALL" | grep -v '^tests/' | grep -E 'target="_blank"' | grep -v 'noopener')
[ -n "$hits" ] && { warn "target=_blank on a line without rel=noopener (check the element)"; echo "$hits" | head; } || echo "ok    external links"
hits=$(echo "$ALL" | grep -E '(sk-[A-Za-z0-9]{20,}|eyJ[A-Za-z0-9_-]{30,}\.|SUPABASE_SERVICE_ROLE_KEY[[:space:]]*=|-----BEGIN [A-Z ]*PRIVATE KEY)')
[ -n "$hits" ] && { fail "something that looks like a secret"; echo "$hits" | cut -c1-120; } || echo "ok    no secrets"
echo "$changed" | grep -E '(^|/)\.env' | grep -v '\.env\.example$' && fail ".env file in the change"
for f in $(echo "$changed" | grep -E '\.(ts|tsx)$'); do
  [ -f "$f" ] || continue
  if head -3 "$f" | grep -q '"use client"' && grep -qE "from \"@/utils/supabase/(admin|server)\"|from \"server-only\"" "$f"; then
    fail "$f is a client component importing server-only code"
  fi
done
hits=$(echo "$ALL" | grep -oE 'https?://[a-zA-Z0-9.-]+' | sort -u \
  | grep -vE '//(localhost|([a-z0-9-]+\.)?binarysemaphore\.com|github\.com|www\.w3\.org|discord\.gg|www\.(instagram|linkedin)\.com|fonts\.googleapis\.com)$')
[ -n "$hits" ] && { warn "new external origins (each needs a reason)"; echo "$hits"; } || echo "ok    no new origins"
sens=$(echo "$changed" | grep -E '^(src/app/admin/|src/utils/supabase/|src/lib/learn/|supabase/migrations/|src/proxy\.ts|middleware\.ts|next\.config\.ts)')
[ -n "$sens" ] && { warn "access-sensitive paths touched (must be deliberate)"; echo "$sens"; } || echo "ok    no sensitive paths"
if echo "$changed" | grep -qx 'package.json'; then
  warn "package.json changed (new dependency needs the user's ok)"
  [ $FULL -eq 1 ] && run "npm audit (high)" npm audit --omit=dev --audit-level=high
fi

step "hygiene"
stray=$(git ls-files --others --exclude-standard | grep -vE '^(public|\.claude|\.agents)/' | grep -E '\.(png|jpe?g|gif|webp|log|tmp)$|(^|/)(shoot|probe|scratch|tmp)[^/]*$')
[ -n "$stray" ] && { warn "untracked scratch files (keep them in the scratchpad)"; echo "$stray"; } || echo "ok    no scratch files"
# A stash pop or rebase that conflicts leaves markers behind, and lint only
# catches them in files it parses (2026-12-13: one reached a commit in an .mjs).
markers=""
while IFS= read -r f; do
  [ -f "$f" ] || continue
  case "$f" in *.png|*.jpg|*.jpeg|*.webp|*.gif|*.woff2|*.pdf) continue ;; esac
  hit=$(grep -nE '^(<{7}|={7}|>{7}|\|{7})( |$)' "$f" 2>/dev/null) && markers="$markers$f: $hit
"
done <<< "$changed"
[ -n "$markers" ] && { fail "merge conflict markers left in"; printf '%s' "$markers"; } || echo "ok    no conflict markers"
gen=$(echo "$changed" | grep '^src/content/notebooks/')
[ -n "$gen" ] && fail "generated notebook MDX edited by hand"

echo
echo "$fails fail, $warns warn"
[ $fails -eq 0 ]
