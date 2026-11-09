#!/usr/bin/env bash
# Uso: apply_migrations.sh <DATABASE_URL>  — DB VACÍA y desechable. Aplica el stub y 0001–0015 con psql.
set -euo pipefail
url="$1"; here="$(cd "$(dirname "$0")" && pwd)"; mig="$here/../../../supabase/migrations"
psql "$url" -v ON_ERROR_STOP=1 -q -f "$here/supabase_stub.sql"
for f in "$mig"/00{01..15}_*.sql; do echo "-> $(basename "$f")"; psql "$url" -v ON_ERROR_STOP=1 -q -f "$f" >/dev/null; done
