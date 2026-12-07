# Overnight build: 8 December 2026

Built by Claude while the owner slept, following `AGENTS.md`. Each task is on its own branch and merged to `main` with a `Merge Txx` commit, so `git log --oneline --graph` shows them one by one.

## Done

| Task | What | How it was checked |
| --- | --- | --- |
| T01 | Next.js scaffold, lint, types, Vitest, Playwright | All five checks pass |
| T02 | Database: every table, constraints, seed data | 6 database tests on Postgres |
| T03 | Sign-in, roles, Row Level Security | 7 security tests act as two contractors, staff and an anonymous visitor; opening a policy on purpose makes them fail |
| T04a | Design system and `/staff/styleguide` | Contrast tests for every text pair and both glass styles; a test fails on raw colours; screenshots in `docs/screenshots/T04a` |
| T04 | Home, How it works, Membership, Contact with the six scroll moments | Browser tests at phone and desktop, with reduced motion and with JavaScript off; Lighthouse phone: Performance 90 to 94, Accessibility 100 (`docs/lighthouse`) |
| T05 | `/services` and `/services/[handle]` from Shopify | Unit tests on a product fixture; browser test checks the Book link |

Totals: 79 unit tests, 13 database tests, 29 browser tests passing here.

## Not proven here, will be proven by CI

This machine could not run Docker, so local Supabase (and Supabase Auth) could not start. The database tests ran on plain Postgres with a small stand-in for Supabase (`supabase/tests-shim`). These run for real the first time CI runs on GitHub:

- `supabase db reset` with the migrations and seed.
- The 5 signed-in browser tests (contractor refused at `/staff`, staff console, wrong password, style guide at 375 and 1440 px).

If CI fails on any of these, open a Claude Code or Cursor chat and paste the failure: "Fix only this CI failure."

## Please review before going further

1. **T03 security**: `supabase/migrations/20261208000100_roles_and_rls.sql`. Contractors are read-only for now; their actions will go through server code in T12 and T13.
2. **Two design deviations** (DESIGN.md not edited; your call):
   - Dark glass opacity 0.62 instead of 0.5, because white text on 0.5 glass over a light photo measured 3.5:1, below AA.
   - The "Pay when it's done." words dim to 50% instead of 20% before brightening, to keep 3:1 contrast.
3. **Needs the owner (T05)**: the webhook expects an `estate` attribute on each order. The Book link does not set one yet. Options: a required estate picker on the service page, or a checkout field in Shopify. Until then T06 will flag those orders for staff.

## Still yours

- H1: push this repository to GitHub (instructions below), protect `main`.
- H2 to H4c: Shopify development store, Supabase project, commission and guarantee numbers, brand name, accent colour, home page wording, and downloading the 30 images from `ASSETS.md` into `public/media/`. Photos appear on the site automatically once the files are there; until then a dark placeholder shows the file name.
- All wording is in `content/site.ts`. Prices and contact details show "to be confirmed" until you fill them in.

## Push to GitHub

```bash
cd estate-home-care
gh repo create estate-home-care --private --source . --push
```

Then follow `SETUP.md` from "Protect the main branch". The next task is **T06 Order-paid webhook**.

## Run it locally

```bash
npm ci
cp .env.example .env.local
npm run dev            # http://localhost:3000
npm run test:e2e       # needs Docker for local Supabase
```
