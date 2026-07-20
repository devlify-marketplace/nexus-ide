#!/usr/bin/env bash
# =============================================================================
# Nexus IDE — Build Script
# Compiles all TypeScript packages in correct dependency order.
# Usage: bash scripts/build.sh [--watch]
# =============================================================================

set -euo pipefail

WATCH=false
[[ "${1:-}" == "--watch" ]] && WATCH=true

BLUE='\033[0;34m'
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m'
BOLD='\033[1m'

log() { echo -e "${BLUE}[build]${NC} $*"; }
ok()  { echo -e "${GREEN}[build] ✓${NC} $*"; }
err() { echo -e "${RED}[build] ✗${NC} $*"; exit 1; }

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

# Build order follows the dependency graph (leaves first, root last)
PACKAGES=(
  shared        # no @nexus deps
  services      # depends on: shared
  config        # depends on: shared, services
  theme         # depends on: shared, services
  plugins       # depends on: shared, services
  core          # depends on: shared, services, config, theme, plugins
  workspace     # depends on: shared, services
  editor        # depends on: shared, services, workspace
  terminal      # depends on: shared, services
  git           # depends on: shared, services, workspace
  debugger      # depends on: shared, services, workspace
  ai            # depends on: shared, services
  ui            # depends on: shared, theme
  assets        # depends on: shared
)

if $WATCH; then
  log "Starting watch mode for all packages..."
  for pkg in "${PACKAGES[@]}"; do
    (cd "packages/${pkg}" && npx tsc -p tsconfig.json --watch --preserveWatchOutput &)
  done
  log "Watching all packages. Press Ctrl+C to stop."
  wait
else
  log "Building ${#PACKAGES[@]} packages..."
  START=$(date +%s)

  for pkg in "${PACKAGES[@]}"; do
    log "  @nexus/${pkg}..."
    if (cd "packages/${pkg}" && npx tsc -p tsconfig.json 2>&1); then
      ok "@nexus/${pkg}"
    else
      err "Failed to build @nexus/${pkg}"
    fi
  done

  # Build desktop app
  log "  apps/desktop..."
  if (cd "apps/desktop" && npx tsc -p tsconfig.json 2>&1); then
    ok "apps/desktop"
  else
    err "Failed to build apps/desktop"
  fi

  END=$(date +%s)
  ELAPSED=$((END - START))
  echo ""
  echo -e "${GREEN}${BOLD}Build complete in ${ELAPSED}s${NC}"
  echo -e "Run: ${BOLD}npm run electron${NC}  to launch Nexus IDE"
fi
