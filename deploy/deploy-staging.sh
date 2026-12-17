#!/usr/bin/env bash
# Baut die Web-Version und spielt sie per SSH auf den Staging-Server.
# Nutzung: ./deploy/deploy-staging.sh [user@host] [port]
set -euo pipefail
TARGET="${1:-root@84.46.252.198}"
PORT="${2:-8080}"
cd "$(dirname "$0")/.."

echo "→ Code auf $TARGET kopieren"
rsync -az --delete --exclude node_modules --exclude dist --exclude .expo --exclude .git ./ "$TARGET:/opt/rosemary-app/"

echo "→ Docker-Image bauen und Container starten (Port $PORT)"
ssh "$TARGET" "cd /opt/rosemary-app && docker build -t rosemary-app . && \
  (docker rm -f rosemary-app 2>/dev/null || true) && \
  docker run -d --name rosemary-app --restart unless-stopped -p $PORT:80 rosemary-app"

echo "✓ Fertig: http://${TARGET#*@}:$PORT"
