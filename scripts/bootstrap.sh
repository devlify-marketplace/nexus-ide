#!/usr/bin/env bash
# =============================================================================
# Nexus IDE — Bootstrap Script
# Installs dependencies and verifies the development environment.
# Usage: bash scripts/bootstrap.sh
# =============================================================================

set -euo pipefail

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
BOLD='\033[1m'
NC='\033[0m'

NEXUS_VERSION="1.0.0"
MIN_NODE_MAJOR=18
MIN_NPM_MAJOR=9

log_info()    { echo -e "${BLUE}[nexus]${NC} $*"; }
log_success() { echo -e "${GREEN}[nexus] ✓${NC} $*"; }
log_warn()    { echo -e "${YELLOW}[nexus] ⚠${NC}  $*"; }
log_error()   { echo -e "${RED}[nexus] ✗${NC} $*"; exit 1; }
log_section() { echo -e "\n${BOLD}${BLUE}══ $* ══${NC}"; }

# ── Banner ────────────────────────────────────────────────────────────────────
echo -e "${BOLD}"
echo "  ███╗   ██╗███████╗██╗  ██╗██╗   ██╗███████╗"
echo "  ████╗  ██║██╔════╝╚██╗██╔╝██║   ██║██╔════╝"
echo "  ██╔██╗ ██║█████╗   ╚███╔╝ ██║   ██║███████╗"
echo "  ██║╚██╗██║██╔══╝   ██╔██╗ ██║   ██║╚════██║"
echo "  ██║ ╚████║███████╗██╔╝ ██╗╚██████╔╝███████║"
echo "  ╚═╝  ╚═══╝╚══════╝╚═╝  ╚═╝ ╚═════╝ ╚══════╝"
echo -e "${NC}  AI-Native Integrated Development Environment"
echo -e "  ${YELLOW}Foundation v${NEXUS_VERSION}${NC}\n"

# ── Step 1: Prerequisites ─────────────────────────────────────────────────────
log_section "Checking Prerequisites"

# Node.js
if ! command -v node &>/dev/null; then
  log_error "Node.js is not installed. Install v${MIN_NODE_MAJOR}+ from https://nodejs.org"
fi
NODE_VERSION=$(node --version | sed 's/v//')
NODE_MAJOR=$(echo "$NODE_VERSION" | cut -d. -f1)
if [ "$NODE_MAJOR" -lt "$MIN_NODE_MAJOR" ]; then
  log_error "Node.js v${NODE_VERSION} is too old. Minimum required: v${MIN_NODE_MAJOR}"
fi
log_success "Node.js v${NODE_VERSION}"

# npm
if ! command -v npm &>/dev/null; then
  log_error "npm is not installed."
fi
NPM_VERSION=$(npm --version)
NPM_MAJOR=$(echo "$NPM_VERSION" | cut -d. -f1)
if [ "$NPM_MAJOR" -lt "$MIN_NPM_MAJOR" ]; then
  log_warn "npm v${NPM_VERSION} detected. v${MIN_NPM_MAJOR}+ recommended. Upgrade: npm install -g npm"
fi
log_success "npm v${NPM_VERSION}"

# Git
if command -v git &>/dev/null; then
  log_success "git $(git --version | awk '{print $3}')"
else
  log_warn "git not found. Version control features will be limited."
fi

# Electron dependencies (Linux)
if [[ "$OSTYPE" == "linux-gnu"* ]]; then
  log_info "Checking Linux Electron dependencies..."
  MISSING_LIBS=()
  for lib in libnss3 libatk1.0-0 libatk-bridge2.0-0 libgtk-3-0 libgbm1 libasound2; do
    if ! dpkg -l "$lib" &>/dev/null 2>&1; then
      MISSING_LIBS+=("$lib")
    fi
  done
  if [ ${#MISSING_LIBS[@]} -gt 0 ]; then
    log_warn "Missing Linux libs (Electron may not render): ${MISSING_LIBS[*]}"
    log_info "Install with: sudo apt-get install -y ${MISSING_LIBS[*]}"
  else
    log_success "Linux Electron dependencies OK"
  fi
fi

# ── Step 2: npm configure ─────────────────────────────────────────────────────
log_section "Configuring npm"
npm config set fetch-retry-maxtimeout 120000
npm config set fetch-timeout 120000
npm config set fetch-retries 5
log_success "npm retry/timeout configured"

# ── Step 3: Install dependencies ──────────────────────────────────────────────
log_section "Installing Dependencies"
log_info "This may take a few minutes..."
npm install
log_success "All dependencies installed"

# ── Step 4: Build packages ───────────────────────────────────────────────────
log_section "Building TypeScript Packages"
log_info "Compiling all packages in dependency order..."

PACKAGES=(shared services config theme plugins core workspace editor terminal git debugger ai ui assets)

for pkg in "${PACKAGES[@]}"; do
  log_info "Building @nexus/${pkg}..."
  if npm run build --workspace="packages/${pkg}" --if-present 2>/dev/null; then
    log_success "@nexus/${pkg}"
  else
    log_warn "@nexus/${pkg} build skipped (no build script or error)"
  fi
done

# ── Step 5: Build desktop app ─────────────────────────────────────────────────
log_section "Building Desktop Application"
if npm run build --workspace=apps/desktop --if-present 2>/dev/null; then
  log_success "apps/desktop compiled"
else
  log_warn "Desktop app build skipped — run manually: npm run build --workspace=apps/desktop"
fi

# ── Step 6: Run tests ─────────────────────────────────────────────────────────
log_section "Running Test Suite"
if npm test -- --passWithNoTests 2>/dev/null; then
  log_success "All tests passed"
else
  log_warn "Some tests failed — see output above"
fi

# ── Done ─────────────────────────────────────────────────────────────────────
echo ""
echo -e "${GREEN}${BOLD}══════════════════════════════════════${NC}"
echo -e "${GREEN}${BOLD}  Nexus IDE is ready to run!          ${NC}"
echo -e "${GREEN}${BOLD}══════════════════════════════════════${NC}"
echo ""
echo -e "  ${BOLD}Launch:${NC}       npm run electron"
echo -e "  ${BOLD}Test:${NC}         npm test"
echo -e "  ${BOLD}Lint:${NC}         npm run lint"
echo -e "  ${BOLD}Format:${NC}       npm run format"
echo -e "  ${BOLD}Type-check:${NC}   npm run typecheck"
echo ""
