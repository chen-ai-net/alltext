#!/usr/bin/env bash
# ============================================================================
# AllText — CloudPanel Git Pull & Deploy Script
# Usage (run via SSH as the CloudPanel Site User):
#   bash ~/htdocs/alltext.co.il/cloudpanel/deploy.sh
# ============================================================================
set -euo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$REPO_DIR"

echo "==> Pulling latest changes from Git (origin/main)..."
git pull --ff-only origin main

# Rebuild & verify if Node.js >= 20 is installed on the server; otherwise use prebuilt dist/ from Git
if command -v node >/dev/null 2>&1; then
  NODE_MAJOR="$(node -p 'process.versions.node.split(".")[0]')"
  if [ "$NODE_MAJOR" -ge 20 ]; then
    echo "==> Node.js v$(node -v) detected — running build & verification..."
    npm run build
    npm run verify
  fi
fi

if [ ! -f "$REPO_DIR/dist/index.html" ]; then
  echo "ERROR: dist/index.html is missing!" >&2
  exit 1
fi

echo "==> Deployment complete! Static files are ready in: $REPO_DIR/dist"
echo "    (Note: If legacy 301 redirects in cloudpanel/nginx-alltext.conf changed, reload nginx via CloudPanel UI or 'sudo systemctl reload nginx')"
