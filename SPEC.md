# Estate Home Care: Platform Spec (version 1)

This file is the source of truth for what to build. Agents must not edit it; propose changes in a pull request description instead.

## 1. What this is

A home maintenance platform for residents of gated estates in South Africa, starting with Midstream (Gauteng).

- A resident buys a fixed-price service on our website and pays on a Shopify checkout.
- Our platform turns the paid order into a job, lets staff assign a contractor who is allowed into that estate, records the work with photos, and tracks what the contractor is owed.
- The contractor is paid only after the resident signs off.

Shopify is used for selling only (catalogue, prices, checkout, order record). Everything else is our own platform.

## 2. Architecture

| Part | Choice |
| --- | --- |
| App | One Next.js app (App Router, TypeScript, strict mode) |
| Database, auth, file storage | Supabase (Postgres with Row Level Security, Supabase Auth, Supabase Storage) |
| Selling | Shopify: Storefront API to read products, checkout URL to pay, Admin API to create draft orders, `orders/paid` webhook |
| Payments | Paystack, configured inside Shopify. The app has no direct payment code in version 1 |
| AI | Claude API, used by one staff button ("Suggest scope") |
| Styling | Tailwind CSS with the tokens in `DESIGN.md`; shadcn/ui components |
| Motion | GSAP with ScrollTrigger and Lenis on public pages only; CSS transitions in the app |
| Look and feel | Defined in `DESIGN.md` |
| Validation | zod on every input that crosses a boundary (forms, webhooks, API responses) |
| Tests | Vitest for unit tests, Playwright for browser tests |

One app serves four audiences: the public website, customer pages (by secret link, no login), the contractor app (login), and the staff console (login).

## 3. Roles

| Role | Signs in | Can do |
| --- | --- | --- |
| staff | Yes | Everything in `/staff` |
| contractor | Yes | See and act on jobs assigned to their own company only |
| customer | No. Uses a secret link per job and per home | Add job details, see status, sign off, rate, view the home record |

A `profiles` row links each signed-in user to a role and, for contractors, to a contractor company.

## 4. Data model

Money is stored as integer cents in South African rand. Timestamps are stored in UTC and displayed in Africa/Johannesburg time. All tables have `id uuid primary key default gen_random_uuid()` and `created_at timestamptz default now()` unless stated.

**estates**: `name`, `work_days int[]` (1 = Monday), `work_start time`, `work_end time`

**homes**: `estate_id`, `address`, `stand_number`, `access_notes`, `shopify_customer_id`, `customer_name`, `customer_phone`, `customer_email`, `member_until date null`, `home_token text unique`

**contractors**: `company_name`, `trades text[]`, `phone`, `email`, `bank_name`, `bank_account`, `bank_branch`, `status` (`applied`, `active`, `suspended`), `rating numeric null`

**technicians**: `contractor_id`, `full_name`, `phone`, `active boolean`

**profiles**: `user_id` (Supabase auth user, unique), `role` (`staff`, `contractor`), `contractor_id null`

**credentials**: `contractor_id`, `technician_id null`, `estate_id null`, `type` (`insurance`, `trade_registration`, `gate_registration`), `reference`, `expires_on date`, `document_path null`, `verified_by null`, `verified_at null`
- `insurance` and `trade_registration` belong to the contractor (no technician, no estate).
- `gate_registration` belongs to one technician at one estate.

**jobs**: `ref text unique` (format `HC-` plus a running number), `shopify_order_id text`, `shopify_line_item_id text`, `shopify_order_name`, `home_id`, `estate_id`, `trade`, `title`, `scope text`, `price_cents int`, `status`, `contractor_id null`, `technician_id null`, `slot_start timestamptz null`, `slot_end timestamptz null`, `customer_token text unique`, `customer_notes text null`, `preferred_time text null`, `rating int null`, `rating_comment text null`, `completed_at null`, `signed_off_at null`, `guarantee_until date null`, `parent_job_id null`
- Unique on (`shopify_order_id`, `shopify_line_item_id`) so a repeated webhook never creates a second job.

**job_photos**: `job_id`, `kind` (`customer`, `before`, `after`), `path`

**job_events**: `job_id`, `from_status null`, `to_status`, `actor_type` (`system`, `staff`, `contractor`, `customer`), `actor_id null`, `note null`

**payouts**: `job_id unique`, `contractor_id`, `job_price_cents`, `commission_cents`, `amount_cents`, `status` (`due`, `paid`), `paid_at null`, `batch_ref null`

### Configuration values

Read from environment variables, never hard-coded in logic. Both defaults are placeholders the owner will change.

| Variable | Default | Meaning |
| --- | --- | --- |
| `COMMISSION_RATE` | `0.14` | Share of the job price the platform keeps |
| `GUARANTEE_DAYS` | `90` | Length of the workmanship guarantee |
| `AUTO_SIGNOFF_HOURS` | `48` | Hours after completion before automatic sign-off |

## 5. Job statuses

| Status | Meaning |
| --- | --- |
| `new` | Created from a paid Shopify order |
| `offered` | Staff assigned a contractor; waiting for the contractor to accept |
| `accepted` | Contractor accepted |
| `in_progress` | Contractor checked in on site |
| `awaiting_extra_payment` | Extra work was quoted; waiting for the customer to pay it |
| `completed` | Contractor finished and uploaded after-photos |
| `disputed` | Customer reported a problem before sign-off |
| `signed_off` | Customer confirmed, or the automatic sign-off time passed |
| `cancelled` | Cancelled by staff |

### Allowed transitions

| From | To | Who |
| --- | --- | --- |
| `new` | `offered` | staff |
| `offered` | `accepted` | contractor |
| `offered` | `new` | contractor (decline) or staff (unassign) |
| `accepted` | `in_progress` | contractor |
| `in_progress` | `awaiting_extra_payment` | contractor |
| `awaiting_extra_payment` | `in_progress` | system (extra work paid) or staff (extra work declined) |
| `in_progress` | `completed` | contractor |
| `completed` | `signed_off` | customer or system |
| `completed` | `disputed` | customer |
| `disputed` | `completed` | staff |
| `new`, `offered`, `accepted` | `cancelled` | staff |

Every other transition is refused. Every status change goes through one function, `transitionJob`, which checks this table, writes a `job_events` row and applies the side effects in section 6.

## 6. Rules

These are enforced on the server and each has tests.

1. **Jobs come only from paid orders.** A job is created only by the verified `orders/paid` webhook, or as a guarantee call-back (rule 8).
2. **Eligibility.** A contractor can be assigned to a job only if `isEligible` returns true (section 7).
3. **Time slot.** The slot must fall inside the estate's `work_days`, `work_start` and `work_end`.
4. **Completion needs evidence.** `in_progress` to `completed` requires at least one `after` photo.
5. **Extra work is paid first.** Extra work creates a Shopify draft order. The job waits in `awaiting_extra_payment` until that order is paid.
6. **Sign-off.** On `signed_off`: set `signed_off_at`, set `guarantee_until` to the sign-off date plus `GUARANTEE_DAYS`, and create one `payouts` row with status `due`.
7. **Payout amount.** `commission_cents = round(price_cents * COMMISSION_RATE)`; `amount_cents = price_cents - commission_cents`. A job with `price_cents = 0` creates no payout.
8. **Guarantee call-back.** While today is on or before `guarantee_until`, staff or the customer can open a call-back: a new job with `parent_job_id` set, `price_cents = 0`, the same home and trade, offered to the same contractor.
9. **Automatic sign-off.** A scheduled task signs off any job that has been `completed` for longer than `AUTO_SIGNOFF_HOURS`.
10. **Contractors see only their own work.** Enforced by Row Level Security, not only by the user interface.

## 7. Eligibility function

`isEligible({ contractor, technician, credentials, job, date })` returns `{ eligible: boolean, reasons: string[] }`. It is a pure function with no database access. All of these must hold:

- The contractor's `status` is `active`.
- `contractor.trades` includes `job.trade`.
- The contractor has an `insurance` credential with `expires_on` on or after `date`.
- The contractor has a `trade_registration` credential with `expires_on` on or after `date`.
- The technician is `active` and belongs to the contractor.
- The technician has a `gate_registration` credential for `job.estate_id` with `expires_on` on or after `date`.

When not eligible, `reasons` lists every failed check in plain words, for example "Insurance expired on 2026-11-30".

### Credential status colour

`credentialStatus(expires_on, today)`: `red` if expired or missing, `amber` if it expires within 30 days, otherwise `green`.

## 8. Screens and routes

**Public website**
- `/` home
- `/services` list of services, read from Shopify
- `/services/[handle]` one service with a Book button that goes to the Shopify checkout
- `/how-it-works`, `/membership`, `/contact`

**Customer, by secret link**
- `/job/[token]` add photos, preferred time and access notes; see status; sign off or report a problem; rate
- `/home/[token]` the home's record: past jobs, guarantee dates, membership status

**Staff console**
- `/staff` job board grouped by status
- `/staff/jobs/[id]` job detail, timeline, assign, cancel, resolve dispute, create extra-work or quote link, "Suggest scope"
- `/staff/contractors`, `/staff/contractors/[id]` contractors, technicians, credentials with status colours
- `/staff/payouts` amounts due, mark a batch as paid, CSV export
- `/staff/homes`, `/staff/homes/[id]`

**Contractor app (phone first)**
- `/contractor` my jobs
- `/contractor/jobs/[id]` accept or decline, check in, before and after photos, request extra work, complete
- `/contractor/earnings`

**API**
- `POST /api/webhooks/shopify/orders-paid`
- `POST /api/cron/auto-signoff` (protected by a secret header)

## 9. Shopify integration

**Product conventions (set up by the owner in Shopify)**
- A service product has the tag `service`. Its product type is the trade (for example `Plumbing`).
- The membership product has the tag `membership`.

**Reading the catalogue.** The services pages read products tagged `service` through the Storefront API. The Book button sends the buyer to a Shopify checkout URL for that product.

**Webhook `orders/paid`.**
- Verify the `X-Shopify-Hmac-Sha256` header against the raw request body using `SHOPIFY_WEBHOOK_SECRET`. Reject with 401 if it does not match.
- For each line item tagged `service`, create one job (status `new`). Find or create the home from the order's customer and shipping or billing address. The estate comes from an order attribute named `estate`.
- For a line item tagged `membership`, set `homes.member_until` to one year from today.
- If the order has an attribute `job_ref`, it is payment for extra work on that job: move the job from `awaiting_extra_payment` to `in_progress` and add the amount to `price_cents`.
- The handler is idempotent. Receiving the same order twice changes nothing.

**Draft orders.** Staff create quotes and extra-work payment links through the Admin API. An extra-work draft order carries the attribute `job_ref`.

**Tests never call Shopify.** All Shopify calls go through `lib/shopify`, which tests replace with fixtures.

## 10. AI: "Suggest scope"

A staff-only button on the job detail page.

1. A fixed keyword list is checked first: gas, burning, smoke, sparks, exposed wire, flood, burst, shock, fire. On a match, show a safety warning and do not call the model.
2. Otherwise send the customer's notes, photos and the list of service products to Claude.
3. The response must match a zod schema: `{ productHandle: string | null, scope: string, urgency: "routine" | "within 24 hours" }`. Invalid responses are discarded with an error message.
4. The suggestion is shown to staff. Nothing is saved until staff click Apply.

Tests mock the model call.

## 11. Security

- Row Level Security is on for every table. Policies are tested.
- The Supabase service role key is used only in server code.
- Customer and home tokens are at least 32 random bytes, URL-safe.
- Photos and documents are in private storage buckets and served through signed links that expire.
- No secrets in the repository. `.env.example` lists every variable with a dummy value.
- Tests use dummy keys and never reach a live service.
- The app never sees or stores card details.

## 12. Environment variables

`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SHOPIFY_STORE_DOMAIN`, `SHOPIFY_STOREFRONT_TOKEN`, `SHOPIFY_ADMIN_TOKEN`, `SHOPIFY_WEBHOOK_SECRET`, `ANTHROPIC_API_KEY`, `CRON_SECRET`, `COMMISSION_RATE`, `GUARANTEE_DAYS`, `AUTO_SIGNOFF_HOURS`

## 13. Not in version 1

Do not build these: escrow, automatic bank payouts, monthly membership billing, automatic WhatsApp messages, route planning, an HOA portal, native phone apps, per-estate price lists, multi-language support.
