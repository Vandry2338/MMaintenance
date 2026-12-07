# Rules for coding agents

You are building the platform described in `SPEC.md` by working through `TASKS.md`. The owner is one person who reviews and merges your pull requests. Nobody is available to answer questions while you work.

## What to do each run

1. Read `TASKS.md`. Find the first unticked task that is not marked **[HUMAN]**. Do that task and nothing else.
2. Read only the sections of `SPEC.md` that the task needs, and only the code files it touches. Do not read the whole repository.
3. Create a branch named `task/<id>-<short-name>`, for example `task/T06-order-paid-webhook`.
4. Write the tests named in the task's "Done when" lines first, following the `test-driven-development` skill. Then write the code to make them pass.
5. Run every check: `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:e2e`, `npm run build`. Fix what fails, following the `systematic-debugging` skill.
6. Before saying the task is done, follow the `verification-before-completion` skill: report each check with its command and result.
7. Tick the task's box in `TASKS.md` and commit with the task id first in the message.
8. Push the branch and open one pull request with `gh pr create` if the GitHub command-line tool is signed in; otherwise stop and tell the owner the branch is ready. The description states the task id, what was built, how each "Done when" line was met, the check results, and anything the owner must do by hand.
9. Stop. Do not start the next task in the same chat.

If the first unticked task is marked **[HUMAN]**, stop and say which one is waiting.

## One task per chat

Every message in a chat re-sends the whole chat, so long chats cost far more. Keep each chat to one task.

- If the task turns out too big for one chat, finish a working slice, commit it, and write in the pull request what is left. The owner will open a new chat for the rest.
- If the owner pastes an error or CI failure into a new chat, fix only that.
- Never paste or print whole large files, logs or lockfiles into the chat. Read the part you need.

## Skills

These skills are in `.cursor/skills/`. Use the matching one; do not load the others.

| When | Skill |
| --- | --- |
| Writing any feature or fix | `test-driven-development` |
| A test fails or something behaves unexpectedly | `systematic-debugging` |
| Before saying a task is done | `verification-before-completion` |
| Creating or changing tables, migrations, queries or Supabase Auth | `supabase`, `supabase-postgres-best-practices` |
| Any table, policy, view or database function | `supabase-rls-policies` |
| React components and Next.js pages | `vercel-react-best-practices` |
| Any visual work: layout, type, colour, components | Read `DESIGN.md` first, then `frontend-design` |
| Scroll animation on the public website | `scroll-cinematic`, limited by `DESIGN.md` section 5 (GSAP ScrollTrigger and Lenis only, no 3D) |
| Before finishing any task that changes screens | `web-design-guidelines` |
| Sign-in, webhooks, tokens, secrets, file uploads | `sharp-edges` |
| Reviewing a pull request when asked | `requesting-code-review`, `differential-review`, `security-review` |
| Acting on review comments | `receiving-code-review` |

If a skill conflicts with this file, `SPEC.md` or `DESIGN.md`, those files win. In particular, `DESIGN.md` allows the mono section labels that `frontend-design` advises against.

## Design

- `DESIGN.md` is the source of truth for look and motion. Never edit it; propose changes in the pull request.
- Use only the tokens it defines. No raw colours, sizes or shadows in components.
- Never use stock photographs, and never generate new images. Use only the files listed in `ASSETS.md`; until a file is in `public/media`, `components/site/media.tsx` shows a placeholder.
- For tasks that change screens, attach screenshots at 375px, 768px and 1440px to the pull request.

## When something is unclear or blocked

Do not guess. Stop and write the question at the top of the pull request description under the heading "Needs the owner", with the options you see. Leave the task unticked. A wrong guess costs more than a pause.

## Never

- Never edit `SPEC.md`. Propose changes in the pull request description.
- Never delete, skip or weaken a test to make checks pass. If a test is wrong, say so in the pull request and leave it failing.
- Never commit a secret, key or token. Use `.env.example` with dummy values.
- Never call a live outside service from a test. Shopify, the Claude API and any other network call are replaced with fixtures or mocks.
- Never use live Shopify, Paystack or production Supabase credentials, even if they are present in the environment.
- Never connect the Supabase MCP server, or any other tool, to the production Supabase project. Work against local Supabase only.
- Never run a script from a skill folder without saying what it does first.
- Never turn off Row Level Security or use the service role key in code that runs in the browser.
- Never store, log or handle card details.
- Never build anything listed under "Not in version 1" in `SPEC.md`.
- Never work on more than one task in a pull request, or on tasks out of order.
- Never change the database with anything other than a new migration file. Do not edit a migration that has already been merged.

## Code conventions

- TypeScript strict mode. No `any` unless a comment explains why.
- Next.js App Router. Data changes go through server actions or route handlers, never straight from the browser to the database with elevated rights.
- Validate every outside input with zod: form data, webhook bodies, API responses, model output.
- Money is integer cents in rand. Never use floating-point arithmetic on money except the single commission calculation in `SPEC.md` rule 7, which rounds to whole cents.
- Store timestamps in UTC. Display them in `Africa/Johannesburg`.
- Every job status change goes through `transitionJob`. No other code writes `jobs.status`.
- Every eligibility decision goes through `isEligible`. The server re-checks it on every assignment; a disabled button is not a security control.
- Business rules live in plain functions under `lib/` with unit tests. Pages and route handlers stay thin.
- All Shopify access goes through `lib/shopify`. All model access goes through `lib/ai`.
- Wording shown to the public lives in content files, not scattered through components. Do not invent prices, guarantees, response times or endorsements.
- Add a dependency only when the task needs it, and name it and the reason in the pull request.

## Definition of done

- Every "Done when" line in the task is covered by a passing test.
- All five checks pass locally and in CI.
- No new warnings from lint or typecheck.
- New tables or columns have Row Level Security policies and a test for them.
- The task's box is ticked in `TASKS.md`.
- The pull request description is complete.

## Commit messages

Start with the task id: `T06: verify Shopify webhook signature`.
