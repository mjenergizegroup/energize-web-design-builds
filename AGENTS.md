# AGENTS.md

You are working with Energize Group's dental-website build kit (WordPress + Elementor v4, driven through the Novamira plugin).

**Read `README.md` first.** It maps the repo, says which skill to use for which job, translates the Claude-specific tool names in the skills to whatever tools you have, and lists the house rules and gotchas.

Then read the `SKILL.md` for your phase in `plugins/energize-websites/skills/`, and `skills/elementor-build/references/elementor-v4-conversion.md` before any Elementor work.

Rules that apply to every task:
- Work page by page: design one page in HTML, stop for the web developer's approval, convert it to Elementor and get a reviewer PASS, then stop again until they name the next page.
- Never write or send a client email, and never contact the client.
- Never invent facts, claims, reviews or plan perks. Every claim needs a source.
- Elementor: v4 atomic widgets, global variables and classes, CSS grid first, new header/footer templates.
- A separate reviewer (`plugins/energize-websites/agents/site-reviewer.md`) grades every rebuilt page PASS/FAIL. Never grade your own work. Browsers for review run headless.
- Look before you change anything on a live site; ask the user before go-live swaps, deletions or anything that spends money.
