#!/usr/bin/env bash
# Resets VulnLab back to its pristine seeded state.
#
# Many challenges (negative-quantity purchase, brute-force lockout counters,
# OTP codes, prototype pollution on the running process, session-fixation
# state, security logs, etc.) intentionally mutate data or in-memory state.
# This wipes the Postgres volume and restarts every container, which is the
# most reliable way to guarantee a clean slate.
set -euo pipefail

cd "$(dirname "$0")"

echo "=============================================================="
echo " VulnLab reset — this will DESTROY current DB data + in-memory"
echo " challenge state and rebuild everything from scratch."
echo "=============================================================="
read -p "Continue? [y/N] " confirm
if [[ "${confirm:-}" != "y" && "${confirm:-}" != "Y" ]]; then
  echo "Aborted."
  exit 0
fi

docker compose down -v
docker compose up -d --build

echo ""
echo "Done. VulnLab is starting back up at http://localhost:5173"
echo "(give the containers a few seconds to become healthy)"
