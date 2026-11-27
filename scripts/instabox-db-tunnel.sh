#!/usr/bin/env bash
set -euo pipefail

INSTABOX_BIN="/home/dimskuyy/.local/share/fnm/node-versions/v26.13.1/installation/lib/node_modules/instabox/cli/instabox-linux-amd64"
BOX_NAME="dimskuyy"

# 1. Pastikan sandbox Running (auto-resume jika sempat auto-pause)
STATE=$("$INSTABOX_BIN" ls --json 2>/dev/null | grep -o '"state":"[^"]*"' | head -n1 || true)
if [[ "$STATE" != *'"Running"'* ]]; then
  "$INSTABOX_BIN" resume "$BOX_NAME" || true
fi

# 2. Pastikan container Postgres aktif di /data/nexora-db
"$INSTABOX_BIN" exec "$BOX_NAME" -- bash -lc 'cd /data/nexora-db && docker compose up -d' >/dev/null 2>&1 || true

# 3. Buka TCP tunnel 127.0.0.1:5432 -> dimskuyy:5432 (dikelola systemd)
exec "$INSTABOX_BIN" port-forward "$BOX_NAME" 5432:5432
