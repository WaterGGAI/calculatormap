#!/usr/bin/env bash
#
# scripts/deploy-all.sh — single-command production deploy for CalculatorMap.
#
# Steps (fail-fast, color-tagged output):
#   1. preflight: confirm on main, node/npm versions, wrangler auth
#   2. verify:    lint + typecheck + test
#   3. migrate:   apply D1 migrations to remote (idempotent)
#   4. build+pages: opennextjs-cloudflare build + Pages deploy
#   5. worker:    wrangler deploy the cron worker
#   6. smoke:     6 production routes return expected codes
#   7. tag:       create an annotated local git tag (no push)
#
# Flags:
#   --dry-run   Run preflight + verify only; skip migrate, deploy, smoke, tag.
#   --skip-verify  Skip lint/typecheck/test (NOT recommended; you break prod).
#   --help      Print this header and exit.
#
set -euo pipefail

# --- colors (only when stdout is a tty) ---
if [[ -t 1 ]]; then
  C_BLUE=$'\033[1;34m'
  C_GREEN=$'\033[1;32m'
  C_YELLOW=$'\033[1;33m'
  C_RED=$'\033[1;31m'
  C_DIM=$'\033[2m'
  C_OFF=$'\033[0m'
else
  C_BLUE=""; C_GREEN=""; C_YELLOW=""; C_RED=""; C_DIM=""; C_OFF=""
fi

DRY_RUN=0
SKIP_VERIFY=0
for arg in "$@"; do
  case "$arg" in
    --dry-run) DRY_RUN=1 ;;
    --skip-verify) SKIP_VERIFY=1 ;;
    --help|-h)
      head -n 18 "$0"
      exit 0
      ;;
    *)
      echo "${C_RED}Unknown flag: $arg${C_OFF}" >&2
      exit 64
      ;;
  esac
done

REPO_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$REPO_ROOT"

START_TS=$(date +%s)

# --- pretty step printer ---
step() { printf "\n${C_BLUE}==> %s${C_OFF}\n" "$*"; }
ok()   { printf "  ${C_GREEN}OK${C_OFF}  %s\n" "$*"; }
warn() { printf "  ${C_YELLOW}WARN${C_OFF}  %s\n" "$*"; }
fail() { printf "  ${C_RED}FAIL${C_OFF}  %s\n" "$*" >&2; exit 1; }

# ---------------------------------------------------------------------- preflight
step "Preflight"
BRANCH=$(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo "unknown")
[[ "$BRANCH" == "main" ]] || warn "Not on main (current: $BRANCH) — deploys from other branches are not blocked but are not the supported path."

if [[ -n "$(git status --porcelain 2>/dev/null)" ]]; then
  warn "Working tree is dirty. Continuing, but consider committing first."
else
  ok "Working tree clean"
fi

NODE_VERSION=$(node --version 2>/dev/null || echo "missing")
if [[ -f .nvmrc ]]; then
  EXPECTED_NODE=$(tr -d '[:space:]' < .nvmrc)
  [[ "$NODE_VERSION" == "v$EXPECTED_NODE" ]] || warn "node $NODE_VERSION does not match .nvmrc (v$EXPECTED_NODE)"
fi
ok "node $NODE_VERSION"

NPM_VERSION=$(npm --version 2>/dev/null || echo "missing")
ok "npm $NPM_VERSION"

if ! command -v wrangler >/dev/null 2>&1; then
  fail "wrangler CLI not found in PATH. Install with: npm i -g wrangler"
fi
ok "wrangler $(wrangler --version 2>/dev/null | head -1 | tr -d '\n')"

# ---------------------------------------------------------------------- verify
if [[ $SKIP_VERIFY -eq 0 ]]; then
  step "Verify (lint + typecheck + test)"
  npm run lint      || fail "lint failed"
  ok "lint"
  npm run typecheck || fail "typecheck failed"
  ok "typecheck"
  npm test          || fail "tests failed"
  ok "tests"
else
  warn "Skipping verify (--skip-verify)"
fi

if [[ $DRY_RUN -eq 1 ]]; then
  step "Dry run complete"
  ok "preflight + verify passed; skipping migrate / deploy / smoke / tag"
  exit 0
fi

# ---------------------------------------------------------------------- migrate
step "D1 migrations (remote)"
npx wrangler d1 migrations apply seo_calculator_cms --remote --config wrangler.api.jsonc \
  || fail "D1 migration failed"
ok "migrations applied (idempotent)"

# ---------------------------------------------------------------------- pages
step "Build + deploy Pages (calculatormap.com)"
npm run deploy || fail "Pages deploy failed"
ok "Pages deployed"

# ---------------------------------------------------------------------- worker
step "Deploy cron Worker"
npm run worker:deploy || fail "Worker deploy failed"
ok "Worker deployed"

# ---------------------------------------------------------------------- smoke
step "Live smoke (6 production routes)"
SMOKE_TARGETS=(
  "https://calculatormap.com/                         200"
  "https://calculatormap.com/calculators              200"
  "https://calculatormap.com/llms.txt                 200"
  "https://calculatormap.com/sitemap.xml              200"
  "https://calculatormap.com/admin                    401"
  "https://calculatormap.com/api/og/calculator/loan-payment-calculator?locale=en 200"
)
SMOKE_FAIL=0
for entry in "${SMOKE_TARGETS[@]}"; do
  url="${entry%  *}"
  expected="${entry##*  }"
  code=$(curl -sS -o /dev/null -w "%{http_code}" --max-time 20 "$url" || echo "000")
  if [[ "$code" == "$expected" ]]; then
    ok "$code  $url"
  else
    fail "expected $expected got $code  $url"
    SMOKE_FAIL=1
  fi
done
[[ $SMOKE_FAIL -eq 0 ]] && ok "all smoke targets green"

# ---------------------------------------------------------------------- tag
step "Tag this deploy"
TAG="deploy/$(date -u +%Y%m%d-%H%M%S)"
git tag -a "$TAG" -m "Deploy $(date -u +%Y-%m-%dT%H:%M:%SZ)" || warn "could not create tag (working tree dirty?)"
ok "tag $TAG (local only; not pushed)"

# ---------------------------------------------------------------------- done
END_TS=$(date +%s)
ELAPSED=$((END_TS - START_TS))
printf "\n${C_GREEN}Deploy complete in ${ELAPSED}s${C_OFF}\n"
printf "${C_DIM}Next: git push origin main (if you want the tag/branch live) and visit https://calculatormap.com${C_OFF}\n"
