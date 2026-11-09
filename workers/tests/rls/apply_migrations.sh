#!/usr/bin/env bash
# Uso: apply_migrations.sh <DATABASE_URL>  — DB VACÍA y desechable. Aplica el stub y TODAS las migraciones en orden.
set -euo pipefail
url="$1"; here="$(cd "$(dirname "$0")" && pwd)"; mig="$here/../../../supabase/migrations"
psql "$url" -v ON_ERROR_STOP=1 -q -f "$here/supabase_stub.sql"
for name in $(ls "$mig" | grep '\.sql$' | sort); do
  echo "-> $name"; psql "$url" -v ON_ERROR_STOP=1 -q -f "$mig/$name" >/dev/null
done
