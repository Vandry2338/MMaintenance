# Setup guide: build the platform in Cursor, one task per chat

This guide is for one person building `SPEC.md` with Cursor. It keeps cost down by giving every task its own short chat, and keeps quality up with tests, automatic checks and a set of best-practice skills.

## How it works in one paragraph

`TASKS.md` lists 21 build tasks in order. For each task you open a new chat in Cursor and paste the same short prompt. The agent reads `AGENTS.md`, does that one task, writes tests first, runs every check, and opens a pull request. GitHub runs the checks again. You look, merge, close the chat, and open a new one for the next task. Nothing carries over between chats except the code, `TASKS.md` and the pull requests, which is what keeps each chat cheap.

---

## Part 1: install once on your computer (about one hour)

1. **Git.** Install from git-scm.com.
2. **Node.js LTS.** Install from nodejs.org.
3. **Docker Desktop.** Install from docker.com and start it. Local Supabase runs inside Docker, and the tests need it.
4. **Supabase CLI.** Follow supabase.com/docs/guides/local-development/cli/getting-started.
5. **GitHub CLI.** Install from cli.github.com, then run `gh auth login` in a terminal. This lets the agent open pull requests.
6. **Cursor.** Install and sign in. A paid plan is needed for the agent at this volume.

Check it worked: in a terminal, `git --version`, `node --version`, `docker --version`, `supabase --version`, `gh auth status` should each print without an error.

## Part 2: create the project (about 20 minutes)

1. On github.com, create a new **private** repository, for example `estate-home-care`. Do not add a README.
2. Clone it to your computer: `git clone <repository address>`.
3. Unzip this starter kit into that folder. You should see `SPEC.md`, `TASKS.md`, `AGENTS.md`, `CLAUDE.md`, `SETUP.md`, a `.cursor` folder and a `.github` folder. Folders starting with a dot may be hidden; show hidden files to check.
4. Open `SPEC.md` section 4 and change `COMMISSION_RATE` and `GUARANTEE_DAYS` to your real values if you know them. This is task H4.
5. Commit and push:
   ```
   git add -A
   git commit -m "Project files and agent rules"
   git push
   ```
6. On GitHub, open the **Actions** tab. A run called CI should go green. It does almost nothing until the first task adds code.
7. Tick **H1** in `TASKS.md`, commit and push.

## Part 3: protect the main branch (5 minutes)

On GitHub: **Settings → Branches → Add rule** for `main`.

- Require a pull request before merging.
- Require status checks to pass, and select the three CI checks once they have run at least once.

This stops anything merging that fails the tests, including your own changes.

## Part 4: set up Cursor (10 minutes)

1. **Open the project folder** in Cursor (File → Open Folder).
2. **Check the skills loaded.** Open Cursor Settings and find the Rules or Skills section. The fifteen skills in `.cursor/skills` should be listed. If they are not, restart Cursor.
3. **Check the rules loaded.** Open a new chat and ask: "What are the rules in AGENTS.md about one task per chat?" It should answer from the file. If it does not, start every prompt with `@AGENTS.md`.
4. **Pick one model and keep it.** Choose one capable coding model for build tasks and do not switch models inside a chat. Switching mid-chat makes the new model process the whole history again.
5. **Turn off tools you do not need.** In Cursor's MCP settings, disable any connected servers this project does not use. Each one adds to every message.
6. **Bookmark your usage page:** cursor.com/dashboard, Usage tab. Each agent step shows as a row with the model and cost.

## Part 5: the routine for every task

Do this once per task, 21 times.

1. **Start fresh.** Make sure you are on `main` with the latest code: in the terminal, `git checkout main` then `git pull`.
2. **Open a new chat** with the New Chat button at the top of the Agent panel. Never reuse an old chat for a new task.
3. **Paste this prompt**, exactly:

   > Follow AGENTS.md. Do the next unticked task in TASKS.md that is not marked [HUMAN]. One task only, then stop.

4. **Let it work.** It writes tests, writes code and runs the checks. Approve terminal commands it asks to run, but read them first. Refuse anything that deletes data, touches production or pushes to `main` directly.
5. **When it stops**, read its summary. It should list each check with its result. If it asks a question under "Needs the owner", answer it in the same chat.
6. **Review the pull request** on GitHub. Look at the files changed, check that CI is green, and for screen tasks run `npm run dev` and look at the page yourself.
7. **Merge** the pull request on GitHub.
8. **Close the chat.** Go back to step 1 for the next task.

### If CI fails on the pull request

Open a **new** chat and paste:

> Follow AGENTS.md. CI failed on the pull request for task <id>. Here is the error: <paste only the failing lines>. Fix only this, on the same branch, and push.

### If a chat is getting long

Watch the context ring next to the prompt box. If it is more than about half full and the task is not done, tell the agent:

> Stop here. Commit what works, push, and write in the pull request what is left.

Then open a new chat and paste:

> Follow AGENTS.md. Continue task <id> on branch <branch name>. The pull request description says what is left.

### Before merging a task that touches money, sign-in or the database

Tasks T03, T06, T11, T15, T16, T19 and T21 decide who can see what and how money moves. For these, open one extra new chat and paste:

> Review the pull request for task <id> using the differential-review and security-review skills. Report problems with file and line. Do not change code.

Fix anything serious in another new chat before merging.

## Part 6: keeping cost down

- **One task per chat.** This is the single biggest saving.
- **Short prompts.** The rules are in `AGENTS.md`; you do not need to repeat them.
- **Paste only the failing lines** of an error, never a whole log.
- **Do small edits yourself.** Renaming a word or changing a colour by hand costs nothing.
- **Check the usage page weekly.** If one task cost far more than the others, look at why before the next.
- **Cloud agents later, not now.** Cursor can also run agents on its own servers while your laptop is closed. They are useful once the routine works, but start locally where you can watch each step and cost.

## Part 7: the human tasks

These are in `TASKS.md` and only you can do them:

- **H2** Shopify development store with three test services and one membership product.
- **H3** A Supabase project for production. Never give its keys to the agent.
- **H5 to H8** Deploying, connecting Shopify to the live site, scheduling automatic sign-off, and one real end-to-end purchase before launch.

## What the skills are

The `.cursor/skills` folder holds fifteen skills chosen from the two skills packs for this stack, four of them for design. How the platform looks and moves is set in `DESIGN.md`; make the decisions in its section 10 (task H4b) before task T04a. `AGENTS.md` says when each is used. Where they came from and their licences are in `docs/SKILLS.md`.
