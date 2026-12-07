# Skills in this project

Eleven skills were first selected from the Real Development Skills Pack (616 skills) for this stack: Next.js, Supabase, Shopify, Vitest and Playwright. The rest were left out on purpose: loading many overlapping skills makes each chat larger and the right skill harder to find.

Each folder in `.cursor/skills` is copied unchanged from its source, except that `react-best-practices` is stored as `vercel-react-best-practices` so the folder name matches the name inside the skill.

| Skill | Folder | Source | Commit | Licence |
| --- | --- | --- | --- | --- |
| test-driven-development | workflow/ | [obra/superpowers](https://github.com/obra/superpowers) | 22f0b463e7a5e579904dd6211a520321035526f7 | MIT |
| systematic-debugging | workflow/ | obra/superpowers | same | MIT |
| verification-before-completion | workflow/ | obra/superpowers | same | MIT |
| requesting-code-review | review/ | obra/superpowers | same | MIT |
| receiving-code-review | review/ | obra/superpowers | same | MIT |
| supabase | database/ | [supabase/agent-skills](https://github.com/supabase/agent-skills) | c9be0e931b7930f7d02126d04774d904c381e7d7 | MIT |
| supabase-postgres-best-practices | database/ | supabase/agent-skills | same | MIT |
| supabase-rls-policies | security/ | [github/awesome-copilot](https://github.com/github/awesome-copilot) | 8d5f0a6ce22af2bf95525d1a547fc59793f5cf9e | MIT |
| security-review | security/ | github/awesome-copilot | same | MIT |
| differential-review | security/ | [trailofbits/skills](https://github.com/trailofbits/skills) | 149d7b21f4067765b82e67029730b42d228ef4b4 | CC BY-SA 4.0 |
| vercel-react-best-practices | frontend/ | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | 5a37a6329fbad3666c3207392a6a7c0110e92efb | MIT, as stated in the skill; the pack held no repository licence file |

### Added from the Best Dev + Design pack

| Skill | Folder | Source | Licence |
| --- | --- | --- | --- |
| frontend-design | design/ | [anthropics/skills](https://github.com/anthropics/skills), commit c82f95bc9d46711013adb11f692bcd915f559ce0 | Apache-2.0 |
| web-design-guidelines | design/ | vercel-labs/agent-skills, commit 5a37a6329fbad3666c3207392a6a7c0110e92efb | MIT declared in the repository README; no licence file in the folder |
| scroll-cinematic | design/ | User-created; GSAP install notes updated in the pack | No licence stated: for your own use, do not publish |
| sharp-edges | security/ | trailofbits/skills, commit 149d7b21f4067765b82e67029730b42d228ef4b4 | CC BY-SA 4.0 |

The six skills both packs share were compared file by file and are identical.

`scroll-cinematic` also covers Three.js 3D galleries and product unboxing. `DESIGN.md` limits it to GSAP ScrollTrigger and Lenis on public pages. Its Lenis example removes the animation loop with a new function, which does not actually remove it; `DESIGN.md` section 5 sets the correct rule.

`consistent-brand-generator` and `webapp-testing` from that pack were left out. The brand skill works through an outside image generator in a separate chat, so it is a job for the owner, not the coding agent. The testing skill uses Python, while this project tests with Playwright in TypeScript.

Licence texts are in `docs/skill-licenses/`. The CC BY-SA licence matters only if you share the skill folder itself with others; using it while building your own app does not put your code under that licence.

## Notes

- `requesting-code-review` and `differential-review` can hand work to a separate reviewing agent. If Cursor cannot do that in a given chat, they fall back to reviewing in the same chat. `differential-review` names a helper agent that was not copied; it also works from its own `adversarial.md` file, which was.
- The `supabase` skill describes connecting Supabase's MCP server. `AGENTS.md` forbids connecting it to the production project.
- `systematic-debugging` includes one shell script, `find-polluter.sh`, which runs tests one by one to find which test leaves files behind. It was read and does nothing else.
- The pack's own integrity check passed (4,357 file hashes). That confirms the files are as packaged, not that every instruction is correct.

## Left out, and when to add

| Skill | Add when |
| --- | --- |
| deploy-to-vercel | You deploy to Vercel (task H5) |
| claude-api | Task T20, if the agent struggles with the Claude API. It is 3 MB, so it is not loaded by default |
| frontend-design or web-design-guidelines | You want design help on the public website |
| playwright-generate-test | You connect the Playwright MCP server |
