#!/usr/bin/env bash
# Self-contained browser and database test run (TASKS.md T02).
# 1. Starts local Supabase (Docker) unless USE_PLAIN_POSTGRES=1.
# 2. Resets the database: migrations plus supabase/seed.sql.
# 3. Loads the local keys into the environment.
# 4. Runs the database tests, then Playwright.
set -euo pipefail
cd "$(dirname "$0")/.."

if [[ "${USE_PLAIN_POSTGRES:-0}" == "1" ]]; then
  # For machines without Docker: a throwaway plain Postgres with a small Supabase shim.
  eval "$(scripts/plain-postgres.sh)"
else
  npx supabase start --exclude studio,imgproxy,edge-runtime,logflare,vector,supavisor,mailpit
  npx supabase db reset --yes
  # Status prints API_URL, ANON_KEY, SERVICE_ROLE_KEY and DB_URL as KEY="value" lines.
  eval "$(npx supabase status -o env | grep -E '^(API_URL|ANON_KEY|SERVICE_ROLE_KEY|DB_URL)=')"
  export NEXT_PUBLIC_SUPABASE_URL="$API_URL"
  export NEXT_PUBLIC_SUPABASE_ANON_KEY="$ANON_KEY"
  export SUPABASE_SERVICE_ROLE_KEY="$SERVICE_ROLE_KEY"
  export DATABASE_URL="$DB_URL"
fi

npx vitest run -c vitest.db.config.ts
npx playwright test "$@"
