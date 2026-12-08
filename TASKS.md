# Tasks

Build order for the platform in `SPEC.md`. Rules for working through this file are in `AGENTS.md`.

- Do the first unticked task that is not marked **[HUMAN]**. One task per pull request.
- A task is done only when every "Done when" line is true and all checks pass.
- Tick the box in the same pull request.

## Before any agent starts: owner set-up

These need accounts and decisions only the owner can make.

- [ ] **H1 [HUMAN]** Create the GitHub repository and add these files: `SPEC.md`, `TASKS.md`, `AGENTS.md`, `CLAUDE.md`, `.github/workflows/ci.yml`.
- [ ] **H2 [HUMAN]** Create a Shopify development store. Add three test service products (tag `service`, product type = trade) and one membership product (tag `membership`).
- [ ] **H3 [HUMAN]** Create a Supabase project for production. Agents use a local Supabase for development and tests.
- [ ] **H4 [HUMAN]** Decide `COMMISSION_RATE` and `GUARANTEE_DAYS`. The defaults in `SPEC.md` are placeholders.
- [ ] **H4b [HUMAN]** Make the design decisions in `DESIGN.md` section 10: brand name, accent colour and home page wording.
- [ ] **H4c [HUMAN]** Download all images and the video listed in `ASSETS.md` from Higgsfield into `public/media/` (service images into `public/media/services/`) with the file names given there, commit them, and upload each service image to its Shopify product.

## Phase 1: project and tables

- [x] **T01 Scaffold the project**
  - Build: Next.js (App Router, TypeScript strict), Tailwind, ESLint, Prettier, Vitest, Playwright, zod. npm scripts: `lint`, `typecheck`, `test`, `test:e2e`, `build`. `.env.example` with every variable from `SPEC.md` section 12 and dummy values. A short `README.md` with how to run and test. Exclude `.cursor/` from TypeScript (`tsconfig.json` `exclude`), ESLint, Prettier and Vitest, because the skills folder contains example code that is not part of the app.
  - Done when: all five scripts pass locally and in CI; one sample unit test and one sample browser test exist and pass; `npm run typecheck` does not read any file under `.cursor/`.

- [x] **T02 Database schema**
  - Build: local Supabase (`supabase init`), one migration creating every table in `SPEC.md` section 4 with enums, foreign keys and the unique constraints. Seed data: one estate ("Midlands"), three contractors with technicians and credentials (one fully valid, one with expired insurance, one with no gate registration), two homes. Make `npm run test:e2e` self-contained: it starts local Supabase, loads its keys into the environment, resets the database with seed data, then runs Playwright.
  - Done when: `supabase db reset` succeeds from a clean checkout; a test asserts every table and unique constraint exists; `npm run test:e2e` passes in CI with no manual steps.

- [x] **T03 Sign-in, roles and base security** (signed-in browser tests run only in CI with local Supabase; owner to review)
  - Build: Supabase Auth sign-in page. `profiles` drives the role. `/staff/*` requires `staff`; `/contractor/*` requires `contractor`. Row Level Security enabled on every table with policies for staff (all rows) and contractor (own company only). Seed one staff user and one contractor user per seeded contractor.
  - Done when: browser tests show a signed-out visitor is redirected from `/staff` and `/contractor`; a contractor is refused at `/staff`; a database test shows contractor A cannot read contractor B's jobs, payouts or credentials.

- [x] **T04a Design system** (staff-only screenshot test runs in CI; local screenshots in docs/screenshots/T04a)
  - Build: everything in `DESIGN.md` sections 3, 4 and 9 as code: CSS variables and Tailwind theme for colour, type, spacing, radius, shadow and easing; the three fonts through `next/font`; shadcn/ui installed and restyled with the tokens; light and dark glass as two reusable classes with their fallback. A `/styleguide` page, staff-only, showing every token and component in every state.
  - Done when: the style guide renders at 375px and 1440px with screenshots in the pull request; a test fails the build if a component file contains a raw hex colour; contrast of text on both glass styles is checked and listed in the pull request.

- [x] **T04 Public website pages** (photos show placeholders until H4c; screenshots and Lighthouse report in docs/)
  - Build: `/`, `/how-it-works`, `/membership`, `/contact` with shared header and footer, phone-first, following `DESIGN.md`. The home page has the six signature moments in `DESIGN.md` section 1, built with GSAP ScrollTrigger and Lenis as section 5 describes, using the images and video in `ASSETS.md`. All wording lives in one content file so the owner can edit it. Use plain placeholder wording; do not invent prices, guarantees or claims.
  - Done when: a browser test loads each page at phone and desktop width and finds its main heading and the navigation; a browser test with reduced motion on shows every section's content without scrolling animations; all page content is present with JavaScript turned off; Lighthouse on the home page, phone profile, meets the scores in `DESIGN.md` section 11, with the report in the pull request.

## Phase 2: orders become jobs

- [x] **T05 Services from Shopify**
  - Build: `lib/shopify` with a Storefront client. `/services` lists products tagged `service`; `/services/[handle]` shows one with a Book button linking to the Shopify checkout for that product. Tests use fixtures in place of the network.
  - Done when: a unit test maps a Storefront product fixture to the card data; a browser test shows the fixture services and a Book link with the expected checkout URL.

- [x] **T06 Order-paid webhook**
  - Build: `POST /api/webhooks/shopify/orders-paid` as described in `SPEC.md` section 9: signature check on the raw body, one job per `service` line item, find-or-create home, membership handling, idempotency.
  - Done when: unit tests cover a wrong signature (401, nothing written), a valid order with two service lines (two jobs, one home), the same order sent twice (still two jobs), a membership line (`member_until` set), and a missing `estate` attribute (job created and flagged for staff, not dropped).

- [ ] **T07 Job transitions, staff board and job detail**
  - Build: `transitionJob` implementing the table in `SPEC.md` section 5, writing `job_events`. `/staff` board grouped by status with estate and trade filters. `/staff/jobs/[id]` with order details, customer notes, photos and the event timeline. Cancel action.
  - Done when: unit tests check every allowed transition succeeds and a sample of forbidden ones fail without writing; a browser test sends a webhook fixture and sees the new job on the board and its timeline.

## Phase 3: contractor register

- [ ] **T08 Contractors and technicians**
  - Build: `/staff/contractors` list and `/staff/contractors/[id]` to create and edit contractors and their technicians, including status changes.
  - Done when: a browser test creates a contractor with one technician and suspends it.

- [ ] **T09 Credentials with expiry**
  - Build: add, edit and remove credentials on the contractor page, with document upload to private storage. `credentialStatus` as in `SPEC.md` section 7. Each contractor shows an overall colour: the worst of its credentials.
  - Done when: unit tests cover `credentialStatus` at the boundaries (expired yesterday, expires today, in 30 days, in 31 days, missing); a browser test shows a red contractor from the seed data.

- [ ] **T10 Eligibility function**
  - Build: `isEligible` exactly as `SPEC.md` section 7, pure and fully typed.
  - Done when: unit tests cover one passing case and one failing case for each of the six checks, plus a case with several failures that returns every reason.

## Phase 4: assign

- [ ] **T11 Assign a contractor**
  - Build: on the job detail page, list every contractor of the job's trade with eligible ones selectable and ineligible ones disabled with their reasons. Pick a technician and a time slot. Slot validation against the estate's working days and hours. Moves the job to `offered`. Unassign action. The server re-checks eligibility; the user interface is not trusted.
  - Done when: unit tests cover slot validation (inside hours, outside hours, wrong day); a browser test shows the seeded ineligible contractors disabled with reasons and assigns the eligible one; a server test shows a forged request for an ineligible contractor is refused.

## Phase 5: contractor app

- [ ] **T12 Contractor job list**
  - Build: `/contractor` showing the signed-in contractor's jobs grouped as offered, upcoming, in progress and done. `/contractor/earnings` listing payouts due and paid.
  - Done when: a browser test signs in as a seeded contractor and sees only their own job.

- [ ] **T13 Do the job**
  - Build: `/contractor/jobs/[id]` with accept, decline, check in, before and after photo upload to private storage, and complete. Completion requires at least one after-photo.
  - Done when: a browser test runs offered to completed with photo uploads; a unit test shows completion without an after-photo is refused.

## Phase 6: customer pages

- [ ] **T14 Job page by secret link**
  - Build: `/job/[token]` with a details form (photos, preferred time, access notes) while the job is `new`, and a status view afterwards showing the contractor's name and time slot once accepted. An unknown token shows a plain not-found page.
  - Done when: a browser test submits details with a photo and later sees the status change; a test confirms a wrong token reveals nothing.

- [ ] **T15 Sign-off, dispute, rating and payout creation**
  - Build: on `/job/[token]`, Sign off and Report a problem when `completed`; a 1 to 5 rating after sign-off. Side effects of rule 6 and rule 7. `POST /api/cron/auto-signoff` for rule 9, protected by `CRON_SECRET`. Staff action to resolve a dispute.
  - Done when: unit tests cover payout arithmetic including rounding and the zero-price case, the guarantee date, and automatic sign-off using a fixed clock (47 hours: nothing; 49 hours: signed off, one payout); a browser test signs off and sees the payout appear for staff.

## Phase 7: payments owed and home record

- [ ] **T16 Payouts**
  - Build: `/staff/payouts` with due and paid tabs, totals per contractor, select-and-mark-paid with a batch reference, and CSV export of the selected rows (contractor, bank details, amount, job references).
  - Done when: a unit test checks the CSV content and escaping; a browser test marks a payout paid and sees it move tabs and appear in the contractor's earnings.

- [ ] **T17 Home record**
  - Build: `/home/[token]` and `/staff/homes/[id]` showing past jobs with dates, contractor, photos, guarantee end dates and membership status. `/staff/homes` list with search.
  - Done when: a browser test completes a job and finds it on the home record with the correct guarantee date.

- [ ] **T18 Guarantee call-back**
  - Build: rule 8. A "Report a returning fault" action on the customer job page and the staff job page while inside the guarantee period.
  - Done when: unit tests cover inside the period (child job created at zero price, offered to the same contractor) and outside it (refused); signing off the call-back creates no payout.

## Phase 8: extras

- [ ] **T19 Quotes and extra work**
  - Build: staff can create a Shopify draft order for a quote and copy its payment link. A contractor can request extra work with a description and amount; staff approve it, which creates a draft order carrying `job_ref` and moves the job to `awaiting_extra_payment`. The webhook resumes the job when that order is paid. Staff can decline, returning the job to `in_progress`.
  - Done when: unit tests with a fake Admin API cover draft order creation, the webhook resuming the job and increasing `price_cents`, and decline.

- [ ] **T20 Suggest scope**
  - Build: `SPEC.md` section 10.
  - Done when: unit tests show a safety keyword blocks the model call, a valid model response is shown but not saved until Apply, and an invalid response is discarded with a message. The model is mocked.

- [ ] **T21 Full-flow test and security pass**
  - Build: one browser test covering the whole flow: webhook, customer details, assign, accept, check in, photos, complete, sign off, payout due, mark paid, home record. A Row Level Security test for every table. A check that no secret values appear in the repository.
  - Done when: all of the above pass in CI.

- [ ] **T22 Design review pass**
  - Build: run `web-design-guidelines` over every page. Check every screen against `DESIGN.md` section 11 at three widths, in light and dark, with reduced motion on and off. Fix what fails. Test the contractor app on a real mid-range phone over a slow connection if the owner can provide one; otherwise say so.
  - Done when: the pull request has a table of every page with its screenshots, Lighthouse scores and the findings fixed or explained.

## After the build: owner go-live

- [ ] **H5 [HUMAN]** Deploy the app, set production environment variables and run the migration on the production Supabase project.
- [ ] **H6 [HUMAN]** In Shopify, create the app credentials, register the `orders/paid` webhook to the live URL and install Paystack.
- [ ] **H7 [HUMAN]** Schedule the automatic sign-off call (hourly) with the `CRON_SECRET` header.
- [ ] **H8 [HUMAN]** Make one real purchase end to end with a real contractor before announcing anything.
