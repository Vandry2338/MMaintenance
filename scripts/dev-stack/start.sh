#!/usr/bin/env bash
# A Supabase-like stack without Docker, for machines (and agents) that cannot run `supabase start`:
# Postgres + GoTrue (sign-in) + PostgREST (API) + a small gateway with a file store for photos.
# Binaries are downloaded once from GitHub releases into ~/.cache/ehc-stack.
# Usage: bash scripts/dev-stack/start.sh [--demo]   → prints the env vars for .env.local
set -euo pipefail
cd "$(dirname "$0")/../.."
HERE=scripts/dev-stack
BIN="${HOME}/.cache/ehc-stack"
mkdir -p "$BIN"
if [[ ! -x "$BIN/postgrest" ]]; then
  curl -sL https://github.com/PostgREST/postgrest/releases/download/v12.2.3/postgrest-v12.2.3-linux-static-x64.tar.xz | tar xJ -C "$BIN"
fi
if [[ ! -x "$BIN/auth/gotrue" && ! -x "$BIN/auth/auth" ]]; then
  mkdir -p "$BIN/auth" && curl -sL https://github.com/supabase/auth/releases/download/v2.177.0/auth-v2.177.0-x86.tar.gz | tar xz -C "$BIN/auth"
fi
GOTRUE="$BIN/auth/gotrue"; [[ -x "$GOTRUE" ]] || GOTRUE="$BIN/auth/auth"

PGBIN="$(ls -d /usr/lib/postgresql/*/bin 2>/dev/null | sort -V | tail -1)"
PGBIN="${PGBIN:-$(dirname "$(command -v pg_ctl)")}"
DATA="${TMPDIR:-/tmp}/ehc-stack-pg"; PORT=54398; LOGS="${TMPDIR:-/tmp}/ehc-stack-logs"
mkdir -p "$LOGS"
AS=(); if [[ "$(id -u)" == "0" ]]; then AS=(runuser -u postgres --); fi
pkill -f "$BIN/postgrest" 2>/dev/null || true
pkill -f "$GOTRUE" 2>/dev/null || true
pkill -f "$HERE/proxy.mjs" 2>/dev/null || true
"${AS[@]}" "$PGBIN/pg_ctl" -D "$DATA" stop -m fast >/dev/null 2>&1 || true
rm -rf "$DATA" /tmp/ehc-storage; mkdir -p "$DATA"
if [[ "$(id -u)" == "0" ]]; then chown postgres "$DATA"; touch "$LOGS/pg.log"; chown postgres "$LOGS/pg.log"; fi
"${AS[@]}" "$PGBIN/initdb" -D "$DATA" -U postgres --auth=trust >/dev/null
"${AS[@]}" "$PGBIN/pg_ctl" -D "$DATA" -o "-p $PORT -k /tmp" -l "$LOGS/pg.log" -w start >/dev/null 2>&1 < /dev/null
DB="postgresql://postgres@127.0.0.1:$PORT/postgres"
run() { psql "$DB" -v ON_ERROR_STOP=1 -q -f "$1" >/dev/null; }
run "$HERE/roles.sql"

SECRET="super-secret-jwt-token-with-at-least-32-characters-long"
eval "$(node "$HERE/jwt.mjs" "$SECRET")"

# GoTrue migrates the auth schema on start.
(cd "$BIN/auth" && \
  GOTRUE_DB_DRIVER=postgres DATABASE_URL="postgres://supabase_auth_admin@127.0.0.1:$PORT/postgres?search_path=auth&sslmode=disable" \
  GOTRUE_DB_MIGRATIONS_PATH="$BIN/auth/migrations" \
  GOTRUE_JWT_SECRET="$SECRET" GOTRUE_JWT_EXP=3600 GOTRUE_JWT_AUD=authenticated GOTRUE_JWT_DEFAULT_GROUP_NAME=authenticated \
  GOTRUE_JWT_ADMIN_ROLES=service_role GOTRUE_SITE_URL=http://localhost:3000 API_EXTERNAL_URL=http://127.0.0.1:54321/auth/v1 \
  GOTRUE_API_HOST=127.0.0.1 PORT=9999 GOTRUE_MAILER_AUTOCONFIRM=true GOTRUE_EXTERNAL_EMAIL_ENABLED=true GOTRUE_LOG_LEVEL=warn \
  setsid nohup "$GOTRUE" > "$LOGS/auth.log" 2>&1 < /dev/null &)
for i in $(seq 1 60); do curl -sf http://127.0.0.1:9999/health >/dev/null && break; sleep 0.5; done
curl -sf http://127.0.0.1:9999/health >/dev/null || { echo "GoTrue did not start; see $LOGS/auth.log" >&2; exit 1; }

run "$HERE/after-auth.sql"
for f in supabase/migrations/*.sql; do run "$f"; done
run supabase/seed.sql
if [[ "${1:-}" == "--demo" ]]; then run "$HERE/demo.sql"; fi

cat > "$LOGS/postgrest.conf" <<CONF
db-uri = "postgres://authenticator@127.0.0.1:$PORT/postgres"
db-schemas = "public"
db-anon-role = "anon"
jwt-secret = "$SECRET"
server-port = 3001
server-host = "127.0.0.1"
CONF
setsid nohup "$BIN/postgrest" "$LOGS/postgrest.conf" > "$LOGS/rest.log" 2>&1 < /dev/null &
JWT_SECRET="$SECRET" setsid nohup node "$HERE/proxy.mjs" > "$LOGS/proxy.log" 2>&1 < /dev/null &
for i in $(seq 1 40); do curl -sf -o /dev/null http://127.0.0.1:3001/ && break; sleep 0.5; done

echo "export NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321"
echo "export NEXT_PUBLIC_SUPABASE_ANON_KEY=$ANON_KEY"
echo "export SUPABASE_SERVICE_ROLE_KEY=$SERVICE_ROLE_KEY"
echo "export DATABASE_URL=$DB"
