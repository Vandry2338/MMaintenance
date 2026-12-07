#!/usr/bin/env bash
# Starts a throwaway plain Postgres on port 54399, applies the Supabase shim, every migration
# and the seed, then prints `export DATABASE_URL=...`. Only for machines that cannot run Docker;
# CI and normal development use local Supabase instead.
set -euo pipefail
cd "$(dirname "$0")/.."
PGBIN="$(ls -d /usr/lib/postgresql/*/bin 2>/dev/null | sort -V | tail -1)"
PGBIN="${PGBIN:-$(dirname "$(command -v pg_ctl)")}"
DATA="${TMPDIR:-/tmp}/ehc-pg"
PORT=54399
# Postgres refuses to run as root; use the postgres user when we are root.
AS=()
if [[ "$(id -u)" == "0" ]]; then AS=(runuser -u postgres --); fi
"${AS[@]}" "$PGBIN/pg_ctl" -D "$DATA" stop -m fast >/dev/null 2>&1 || true
rm -rf "$DATA" "$DATA.log"
mkdir -p "$DATA"
if [[ "$(id -u)" == "0" ]]; then chown postgres "$DATA"; touch "$DATA.log"; chown postgres "$DATA.log"; fi
"${AS[@]}" "$PGBIN/initdb" -D "$DATA" -U postgres --auth=trust >/dev/null
"${AS[@]}" "$PGBIN/pg_ctl" -D "$DATA" -o "-p $PORT -k /tmp" -l "$DATA.log" -w start >/dev/null
URL="postgresql://postgres@127.0.0.1:$PORT/postgres"
run() { psql "$URL" -v ON_ERROR_STOP=1 -q -f "$1" >/dev/null; }
run supabase/tests-shim/supabase-shim.sql
for f in supabase/migrations/*.sql; do run "$f"; done
run supabase/seed.sql
echo "export DATABASE_URL=$URL"
# No auth server in this mode: point the app at an address where nothing listens, so everyone is signed out.
echo "export NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:59999"
echo "export NEXT_PUBLIC_SUPABASE_ANON_KEY=dummy-anon-key"
