#!/bin/sh
# One-shot migration against Supabase Postgres (run locally before first prod deploy).
#
# Option A — from backend/ with Python 3 + deps installed:
#   DATABASE_URL='postgresql://USER:PASS@HOST:5432/postgres?sslmode=require' sh scripts/migrate_remote.sh
#
# Option B — via Docker (no local Python needed), from repo root:
#   docker compose run --rm -e DATABASE_URL='postgresql://...' api sh scripts/migrate_remote.sh
set -e
if [ -z "${DATABASE_URL}" ]; then
  echo "ERROR: set DATABASE_URL to your Supabase Postgres URI (with ?sslmode=require)" >&2
  exit 1
fi
if echo "${DATABASE_URL}" | grep -q '\.\.\.'; then
  echo "ERROR: replace postgresql://... with your real Supabase connection string" >&2
  exit 1
fi

SCRIPT_DIR=$(CDPATH= cd -- "$(dirname "$0")" && pwd)
BACKEND_ROOT=$(CDPATH= cd -- "${SCRIPT_DIR}/.." && pwd)
export PYTHONPATH="${BACKEND_ROOT}${PYTHONPATH:+:${PYTHONPATH}}"

if command -v python3 >/dev/null 2>&1; then
  PYTHON=python3
elif command -v python >/dev/null 2>&1; then
  PYTHON=python
else
  echo "ERROR: python3 not found. Use Docker from repo root:" >&2
  echo "  docker compose run --rm -e DATABASE_URL='...' api sh scripts/migrate_remote.sh" >&2
  exit 1
fi

cd "${BACKEND_ROOT}"
"${PYTHON}" -m app.scripts.migrate_v21
"${PYTHON}" -m app.scripts.migrate_v22
"${PYTHON}" -m app.scripts.migrate_v23
echo "Migration completed against remote database."
