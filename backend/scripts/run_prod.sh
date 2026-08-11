#!/bin/sh
set -e
python -m app.scripts.migrate_v21
python -m app.scripts.migrate_v22
python -m app.scripts.migrate_v23
exec uvicorn app.main:app --host 0.0.0.0 --port "${PORT:-8000}"
