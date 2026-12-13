#!/bin/bash
# Singgah: jalankan deploy.sh hanya bila origin/main punya commit baru. Dipanggil singgah-autodeploy.timer.
# shortcut: deploy yang gagal setelah git pull tidak diulang otomatis (HEAD sudah = origin/main); cek journal lalu jalankan deploy.sh manual.
set -euo pipefail
cd /opt/singgah
git fetch -q origin main
[ "$(git rev-parse HEAD)" = "$(git rev-parse origin/main)" ] && exit 0
echo "deploy $(git rev-parse --short HEAD) -> $(git rev-parse --short origin/main)"
exec bash infra/laptop/deploy.sh
