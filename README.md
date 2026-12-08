# Estate Home Care

The platform described in `SPEC.md`, built task by task from `TASKS.md` under the rules in `AGENTS.md`.

## Run it

```bash
npm ci
cp .env.example .env.local   # dummy values are enough for local work
npm run dev                  # http://localhost:3000
```

## Checks

| Command | What it does |
| --- | --- |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript, strict |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | Browser tests (Playwright); builds and starts the app itself |
| `npm run build` | Production build |

Browser tests need Playwright's Chromium once: `npx playwright install chromium`. To use a Chrome you already have, set `PW_CHROME_PATH`.

## Running the whole platform without Docker

`bash scripts/dev-stack/start.sh --demo` starts Postgres, sign-in (GoTrue), the API (PostgREST)
and a small photo store on Linux, loads the seed plus demo jobs, and prints the values for
`.env.local`. Sign in at `/sign-in` as `staff@example.test` or `contractor1@example.test`
with the password `local-dev-only-password`. On a Mac, use `npx supabase start` (needs Docker Desktop).

The catalogue lives in `content/catalogue.ts`. After changing it, run
`node --experimental-strip-types scripts/catalogue-export.mts` to rewrite the Shopify import file
(`docs/shopify-products.csv`) and the offline fixtures.
