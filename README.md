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
