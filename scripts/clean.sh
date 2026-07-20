#!/usr/bin/env bash
# =============================================================================
# Nexus IDE — Clean Script
# Removes all build artifacts, dist folders, and tsbuildinfo files.
# Usage: bash scripts/clean.sh
# =============================================================================

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

echo "Cleaning Nexus IDE build artifacts..."

# Remove dist directories
find . -type d -name "dist" \
  -not -path "*/node_modules/*" \
  -not -path "*/.git/*" \
  -exec rm -rf {} + 2>/dev/null || true

# Remove TypeScript incremental build info
find . -name "*.tsbuildinfo" \
  -not -path "*/node_modules/*" \
  -exec rm -f {} + 2>/dev/null || true

# Remove test coverage
rm -rf coverage/ 2>/dev/null || true

echo "✓ Clean complete."
