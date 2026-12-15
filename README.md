# Energize website build kit

How Energize Group builds dental practice websites on WordPress + Elementor v4: from the onboarding call's spec doc to a live, reviewed site. Written so **any coding agent** (Claude, GPT/Codex, Gemini, etc.) can pick it up and build a site, not just Claude Code.

Everything here was learned on real builds (real Energize client builds, Oct–Dec 2026; client names are anonymized as Practice A and Practice B). The gotchas are things that each cost a review round or a client complaint. Don't skip them.

---

## Quick start: hand this repo to your agent

Give your agent (Claude Code, Codex, Gemini CLI or any other) access to this repo, open it in the practice's project folder, and paste this prompt. Fill in the angle brackets.

```text
You're building a dental practice website with Energize's build kit:
https://github.com/mjenergizegroup/energize-web-design-builds
Clone it (or pull it if you already have it), then read AGENTS.md and
README.md in full before doing anything else.

Practice: <practice name>, <city, state>
Project folder: <path> (onboarding spec doc, call transcript, photos and logo are here)
Current website: <url, or "none">
WordPress install: <WP admin URL>. I'm signed in to WP Admin in the browser.

Follow the page-by-page cadence in the README:
1. Start with plugins/energize-websites/skills/first-draft/SKILL.md.
   Write requirements.md and verify the facts, then design the homepage in HTML.
2. Stop and show me the HTML page (preview link, QA summary, open questions).
3. When I approve it, convert it to Elementor v4 (skills/elementor-build) and
   run the site-reviewer loop until PASS.
4. Stop again and wait for me to tell you which page is next.
Don't write a client email and don't contact the client. Never invent facts.
```

For a page after the homepage, the next prompt is just: "Approved. Next page: `<page>`." For service pages, the agent switches to `skills/service-pages/SKILL.md` itself.

---

## 1. What's in this repo

```
.claude-plugin/marketplace.json          Claude Code marketplace manifest (name: "energize")
plugins/energize-websites/
  skills/
    first-draft/SKILL.md                 Phase 1: spec doc → HTML homepage → WP preview → QA → developer review
      references/qa-checks.md            Layout / facts / interaction checks (JS you paste into the page)
      references/wordpress-browser-snippets.md   REST snippets: upload media, create page, Yoast, verify
    elementor-build/SKILL.md             Phase 2: approved HTML page → native Elementor v4 (once per page)
      references/elementor-v4-conversion.md      THE procedure + every Elementor gotcha. Read it fully.
    service-pages/SKILL.md               Phase 3: one shared service-page design, then one content file per service
  agents/site-reviewer.md                Independent PASS/FAIL reviewer prompt + fixed 1–10 scoring rubric
  scripts/
    nm-browser-helpers.js                Novamira + Elementor v4 helpers (paste into the signed-in WP admin tab)
    service-page-builder.js              Service-page kit, template, hub and generic buildPage()
    brand_assets.py                      Logo → transparent/light/horizontal logos, favicon, 1200×630 share image
    build_wp_snippet.py                  site/index.html → one self-contained HTML block for WordPress
    cors_server.py                       Serves a local folder to the WP admin tab (for uploads without a file picker)
  reference/example-practice/                     Finished worked example: HTML homepage, design system, CSS, Elementor CSS + JS
```

**Start with:** this README → the `SKILL.md` for your phase → `elementor-v4-conversion.md` before touching Elementor.

Paths inside each `SKILL.md` are relative to that skill's folder (`../../scripts/` = `plugins/energize-websites/scripts/`).

---

## 2. Which skill for which job

| The job | Read | Output |
|---|---|---|
| New practice: "here's the onboarding doc" | `skills/first-draft/SKILL.md` | design system page, HTML homepage, WP preview, QA report, review note to the developer |
| Turn an approved HTML page into Elementor | `skills/elementor-build/SKILL.md` + `references/elementor-v4-conversion.md` | native v4 homepage, new header/footer templates, site CSS + JS, live swap |
| Service / treatment / inner pages | `skills/service-pages/SKILL.md` | Services hub, Theme Builder single template, one page per service |
| Grade any rebuilt page | `agents/site-reviewer.md` | `GRADE: PASS/FAIL — x.x/10` + numbered findings |

Order on a real project: **page by page, each one approved by the web developer before the next starts.**

1. Design the page in HTML (homepage first, using `first-draft`; inner pages using `service-pages` or the homepage's components).
2. **Stop.** Show it to the web developer.
3. On approval, convert it to Elementor v4 (`elementor-build`) and run `site-reviewer` until PASS.
4. **Stop.** Wait for the developer to name the next page. Repeat.

The client sees the finished site once the whole site is built; the web team sends it. **Agents never write or send client emails.**

---

## 3. What you need before starting

1. **A WordPress site** (Energize hosts on **WP Engine**; never Netlify) with Elementor + Elementor Pro (v4 atomic editor on), the Hello Elementor theme, Yoast SEO, and **Novamira Pro** (the plugin that exposes Elementor/WordPress "abilities" to agents).
2. **A way to call Novamira.** Either:
   - Novamira's MCP server connected in your agent client, **or**
   - no MCP at all: a browser tab signed in to WP Admin, with `scripts/nm-browser-helpers.js` pasted into it. It calls the same abilities through the WordPress Abilities REST API (`/wp-json/wp-abilities/v1/abilities/<name>/run`) with the logged-in cookie + nonce. This is how most builds were actually done.
3. **A browser automation tool that can run JavaScript in a page** (Playwright, Chrome DevTools, a built-in browser pane, etc.). Most work is JS run inside the WP admin tab.
4. **Python 3 with Pillow** (for `brand_assets.py`) and macOS `sips` (or ImageMagick) for photo exports.
5. **A second, independent agent/session** to act as `site-reviewer`. The builder never grades its own work.

### Tool translation (the skills name Claude tools; use your equivalent)

| Skill text says | Means | Use in other agents |
|---|---|---|
| `mcp__Claude_Browser__*`, "in-app browser", "browser pane" | the browser tab the user is signed in to | any browser tool where WP Admin is logged in |
| `mcp__Claude_Browser__javascript_tool` | run JS in that tab | Playwright `page.evaluate`, DevTools `evaluate_script`, etc. |
| `mcp__Claude_Browser__resize_window` | set viewport | `page.setViewportSize` |
| `mcp__claude-in-chrome__*`, "Claude in Chrome" | the user's own Chrome | same as above; prefer a dedicated automation browser |
| `mcp__plugin_playwright_playwright__*` | headless Playwright | Playwright, **headless** |
| "Agent tool, `subagent_type: energize-websites:site-reviewer`" | spawn the reviewer | a separate agent/session given `agents/site-reviewer.md` as its system prompt |
| "SendMessage to the same agent" | continue the reviewer with its context | reply in the same reviewer session with a numbered change list |
| `ToolSearch` | load deferred tools | ignore |
| `novamira/<ability>` via `rg()` / `run()` / `del()` / `call()` | Novamira ability calls | MCP tool of the same name, or the REST helpers in `nm-browser-helpers.js` |
| Higgsfield `outpaint_image` | AI photo extension (costs credits, uploads the client photo) | ask the user first, or skip |

---

## 4. House rules (Energize / Mark's standards — non-negotiable)

**Content and facts**
- **Never invent specifics.** No plan perks, "same-day", "free consult", "accepts most PPO", years/generations, stats, or treatment details that aren't in a source. When unsure, write it generically and list it for the client to confirm.
- **Real reviews only**, quoted verbatim (typos included). Never write placeholder testimonials as if real.
- **Facts come from live sources:** Google Business listing for each location (name, address, phone, rating, count), the current site for bios, photos and membership plan details.
- **Before/afters are anonymous** — no patient names even if filenames have them; no treatment details on them.
- **No stock photos of people**, and no stock photos presented as the practice. Use the practice's own photos; placeholders otherwise. Stock imagery made Practice A look "AI-made" and was rejected.
- **No filler sub-copy, badges or decorative labels.** These read as AI giveaways. Prefer text links ("Learn more →") over pill buttons inside cards.

**Design**
- Lots of white space: sections 80–144px tall, one idea per section, body copy ≤ ~640px wide.
- Eyebrow labels are plain tracked caps with **no decorative line** before/after.
- Hero headline max 78px desktop, sized to two clean lines; hero image tall (16:7.8) with a Ken Burns crossfade slider.
- Count-up on every stat; subtle reveal-on-scroll and hover motion; all motion off under `prefers-reduced-motion`.
- Arrows never wrap away from their link text (`white-space: nowrap`).
- Vertical photo in a wide frame: crop waist-up or drop it. **Never** side panels, blurred fill, or color strips.
- Google Fonts only (they exist in Elementor).

**Elementor**
- **v4 atomic widgets only** (e-heading, e-paragraph, e-button, e-image, e-svg, e-div-block, e-flexbox). The only HTML widget allowed is a third-party embed (map iframe, form iframe).
- **Global Variables for every token, Global Classes for every shared component.** Variables are named exactly like the HTML's CSS variables.
- **CSS grid wherever it fits**; flexbox only for genuine single rows.
- **Always build new Theme Builder header/footer.** Never reuse the starter site's.
- **The HTML is the source of truth.** Carry `clamp()` values over exactly.

**Process**
- **Independent review is required.** A separate, critical reviewer grades every rebuilt page PASS/FAIL against its approved design. Iterate until PASS. Never self-grade.
- **Reviewers run headless.** Never open a visible browser window on the user's machine.
- **Look before you overwrite.** Read existing pages and settings first; create new pages and switch to them (reversible) instead of overwriting.
- **Go-live swaps happen only on the user's go-ahead**, and you tell them how to roll back.

**Site scope**
- Every service on the practice's **current** site gets its own page (not just the homepage cards).
- Every service page links inline to 2–5 related service pages (in body copy, never a "related" list), and every page has inbound links.
- Legal set: Terms of Service, Privacy Policy, Cookie Policy, and an Accessibility Statement **generated by Elementor (Ally)** — don't hand-build one. **No Notice of Privacy Practices.**
- Footer legal bar: `© YEAR Practice. All Rights Reserved. | Dentist Websites by Energize Group (→ https://energize-group.com/) | Privacy Policy | Accessibility Statement | Terms of Service | Cookie Policy`.

---

## 5. The build, end to end (short version)

Each step below is detailed in the named skill. This is the map.

### Phase 1 — First draft (`first-draft`)
1. Read **every** file in the project folder. Write `requirements.md`: one line per must-have, with a source quote. "I definitely want…" items are the ones most often missed.
2. Verify facts from Google Maps listings and the current site.
3. Design system page + CSS: tokens as CSS variables that map 1:1 to Elementor Global Colors/Fonts.
4. HTML homepage: copy `reference/example-practice/` and adapt (swap tokens, rewrite copy, drop sections that don't apply).
5. Photos and logo: `brand_assets.py` for logos, favicon, share image; `sips` exports (hero ~2000px, portraits ~1200px).
6. Verify locally at 1440, 1280, 1024, 768, 375 with `references/qa-checks.md`.
7. Put it on WordPress as a preview page (`references/wordpress-browser-snippets.md`): upload media via REST, build the snippet with `build_wp_snippet.py`, create the page, set front page, favicon, Yoast.
8. QA: facts, copy, claims, requirements ("meets / gap"), layout at all widths, real-hover on live WP.
9. Stop: post a review note to the web developer and wait for approval. No client email.

### Phase 2 — Elementor v4 (`elementor-build` + `elementor-v4-conversion.md`)
1. Apply the developer's feedback to the HTML first (only after they approve it).
2. Connect (MCP or paste `nm-browser-helpers.js`), run `novamira/elementor-check-setup`, read Novamira's own `elementor-build-page` skill.
3. Kit cleanup (delete starter heading typography, set body font, link color — see gotchas).
4. Variables → global classes → `prioritize()` modifiers → `refresh()`.
5. Media with alt text; SVG icons via `execute-php`.
6. Build section by section on a new draft page with `add()`.
7. Push site CSS (`pushCss`) and the behaviors script (`pushJs`), starting from `reference/example-practice/elementor/`.
8. New header/footer templates, assigned to the draft page only.
9. Review loop with `site-reviewer` until PASS, then stop and wait for the developer to name the next page.
10. Swap in on go-ahead: copy Yoast, rename "Home", templates → site-wide, old templates → draft, `page_on_front`, verify signed out.

### Phase 3 — Service pages (`service-pages`)
1. List every service on the current site.
2. One content file per service (`services/<slug>.md`) with a **source for every claim**, ~800 useful words.
3. Design the first service page (master) in HTML; get approval.
4. Services parent page; Theme Builder single template (hero with dynamic title/excerpt/featured image + Post Content + cloned shared sections) for children of Services.
5. `buildServicePage(id, spec)` per page; Yoast per page; purge WP Engine cache; lighter reviewer pass.
6. Interlink audit; point homepage cards, header and footer at the pages.

---

## 6. Gotchas that will bite any agent

These are the highest-cost ones. The full lists are in each skill (`first-draft` "Gotchas", `elementor-v4-conversion.md`, `service-pages` "Gotchas").

### WordPress / theme / hosting
- **Hello Elementor pink (`#c36`).** `reset.css` sets `button:hover/:focus { background:#c36 }` and wins over `all: unset`. Every custom button turns pink on hover **only on WordPress**. Keep the "WordPress theme guard" block from `reference/example-practice/assets/css/example.css`, and test a *real mouse hover* on the live page.
- **Kit link colours:** set `link_normal_color` to the brand primary (or Hello's pink shows on every text-editor link). **Leave `link_hover_color` empty** — it prints as `.elementor-kit-N a:hover` and overrides atomic buttons' text colour (navy text on navy button = invisible).
- **Starter kits ship h1–h6 `clamp()` typography** that silently shrinks your headings (78px → 56px). Delete those kit keys.
- **WordPress renames EXIF-rotated uploads** to `-rotated.jpg`. Always use the `source_url` the upload returns; never guess paths.
- **SVG uploads are blocked over REST.** Write them with Novamira `execute-php`.
- **Yoast fields aren't in core REST.** Use Novamira `yoast-edit-post-seo` (inputs: `seo_title`, `meta_description`, `focus_keyphrase`, `opengraph:{title,description,image_id}` — it rejects `title`/`description`), or the block editor's `yoast-seo/editor` store.
- **WP Engine page cache serves stale HTML** after a push. Purge (`WpeCommon::purge_varnish_cache()` via execute-php) before every review round.
- **Replacing a photo: upload under a new filename.** Overwriting a file keeps the old image in the CDN and browsers.
- **Don't use `?m=` as a cache buster** — it's a WordPress date query and 404s.
- **Novamira Pro licence can drop to "inactive"** and every `elementor-*` ability disappears. Fix: Novamira → License → Save and activate.
- **Legal pages from a duplicated template** contain the previous practice's name, domain, host and state. Fill the Shortcoder entries (`practice-name`, `contact-info`, `phone`, `email`) and grep the saved content for leftovers.

### Novamira / Abilities API
- The HTTP method comes from each ability's annotations: read-only → **GET** (input as `input[a][b]=…` query), most writes → **POST** (JSON body), some destructive ones → **DELETE with input only in the query string** (a JSON body is ignored): `delete-element`, `set-content`, `set-template-conditions`. `call()` in the helpers tries POST then DELETE on 405.
- **Some failures return 200.** Always check the result, and after any build compare the saved top-level element ids with what you meant to build. Logs that say "ok" have been wrong.
- `delete-global-class` is a **POST**. A DELETE silently does nothing.
- `set-content` sends the whole tree in a query string — too long. Build section by section with `add()`.
- Read accepted Theme Builder condition names from the ability's error list, not from memory.
- A tab reload wipes the pasted helpers; paste again. Don't name your own loader `L` (the helpers define `window.L`).
- Browser tool calls often time out around 45s. Start long builds as un-awaited async functions that write progress to `window.CHK`, then poll.
- Fetch your scripts with `{cache: 'no-store'}` or you'll run a stale builder.

### Elementor v4 atomic
- **Atomic containers default to `padding:10px`.** The helpers zero padding unless the class is in the `PADDED` set. Add every new class that sets padding to `PADDED`.
- **Every `e-button` needs an explicit background** in its class (transparent for outline). Default is blue `#375efb`.
- **Global class priority: index 0 is HIGHEST, new classes go to the bottom.** A modifier created after its base loses. Run `prioritize([...modifiers])`. Stored in kit meta `_elementor_global_classes_order` as `['order' => [ids]]` — a flat array empties the class list.
- **`edit-global-class` only replaces the base variant.** To change breakpoint/hover variants: delete (POST), recreate, then **rebuild the elements that use it** (they reference the id, not the label). Check `refresh()` for duplicate labels.
- **Breakpoint margins beat later classes** even after `prioritize()`. Repeat overrides in every breakpoint variant.
- **`attributes` (data-*, aria-*) save but don't render.** Build behaviour on classes, element text, or hrefs; set aria in the behaviours script.
- `e-paragraph` strips `class` from inner HTML; a paragraph with a link puts the class on `<p>` and renders `a.e-paragraph-link-base`.
- An element only gets its `s-<id>` class if it has local styles. Add a no-op style (`cursor:pointer`) to anything CSS/JS targets, or target `[data-id]` / structure.
- `e-image` alt comes from the media library — set `alt_text` before building.
- `e-svg` rewrites `fill="none"` to `currentColor` and fills its box: force `fill:none; stroke:currentColor` and size `.e-svg-base` in CSS.
- **Style schema rejects** (often silently): `background-color` (use `background`), `place-items`, `align-items: baseline`, explicit grid lines (use `{ $$type:'span', value:N }`), `text-align: left/right` (use `start/end`), `max-height:auto` (use `none`), `tag:'ul'/'li'` on divs. Local styles silently drop `white-space`, `flex-grow`, and `clamp()` in `gap` — put those in the site CSS. Switch controls take `''`/`'yes'`, never `'no'`.
- v4 `transition` has no easing; write easing in the site CSS.
- **Kit custom CSS prints BEFORE Elementor's class and local CSS.** Anything that must win needs higher specificity (`.elementor .x .y`, `:root …`, `:not(#id)`).
- **Don't use Elementor's native Interactions for fade-ups** (100px jump, no fade, breaks hovers). Use the HTML's own `.reveal` / `.is-in` + IntersectionObserver in the behaviours script; remove reveal classes after they play.
- Google Maps in an HTML widget needs `.map-frame > .elementor-widget-html { position:absolute; inset:0 }` or the iframe is 0px tall.
- Images that set a card's height must stay in normal flow, not absolute, or the card collapses.

### Theme Builder / service pages
- **Pages using the Single template must have the default page template.** With "Elementor Full Width" the Theme Builder template never renders.
- **Clear Elementor's CSS cache** (`files_manager->clear_cache()`) after a template starts applying, or global-class CSS is missing.
- Featured-image dynamic tag on `e-image` must be written directly (`{$$type:'dynamic', value:{name:'post-featured-image', …}}`).
- Post Content is a v3 widget inside an atomic div — tell the reviewer it's an accepted exception.
- Header/footer links like `#about` only work on the homepage; on inner pages use `/#about`.

### Local tooling
- `python3 -I` (isolated mode) hides Pillow — run `brand_assets.py` without `-I`; use `-I` for scripts that read untrusted downloads.
- macOS blocks app-launched Python from reading Desktop folders — serve a copy from a temp/scratch folder.
- `sips -g pixelWidth` reports pre-rotation size for EXIF-rotated photos.
- A hidden/background browser tab freezes animations and returns blank screenshots. **Measure with JS** (`getBoundingClientRect`, `getComputedStyle`, `getAnimations()`), don't trust a blank screenshot.
- Keyless Google Maps embeds show one place at a time and can't hide neighbouring businesses; two pins need an API key.

---

## 7. Running the reviewer with a non-Claude agent

Give a separate agent the full text of `plugins/energize-websites/agents/site-reviewer.md` as its instructions, plus:
- the ORIGINAL (approved) URL and/or local HTML path,
- the REBUILD URL (published at an unlinked URL so no login is needed),
- the project CSS/JS paths,
- the section list and accepted exceptions (e.g. "Post Content is a v3 widget").

It must use a **headless** browser, never log in, never change the site, and compare at 1440×900, 1024×1366 and 390×844. Its first line is `GRADE: PASS — x.x/10` or `GRADE: FAIL — x.x/10`; PASS needs ≥ 9.0 with no Blocker and no Major. After fixes, reply in the same session with a numbered list of changes; it re-measures everything. Expect 3–5 rounds. Before fixing a finding, measure both pages yourself — some "differences" are measuring artefacts (paused animations, stale cache; ask for a fresh browser context each round).

---

## 8. Installing in Claude Code

```bash
claude plugin marketplace add mjenergizegroup/energize-web-design-builds
claude plugin install energize-websites@energize
```

Skills then appear as `/energize-websites:first-draft`, `/energize-websites:elementor-build`, `/energize-websites:service-pages`, and the reviewer as the `energize-websites:site-reviewer` agent. Update with `claude plugin marketplace update energize`.

The repo is private: the machine needs a GitHub login with access.

---

## 9. Keeping this current

When a build teaches you something that cost time, add it to the relevant skill's Gotchas (and here if it's cross-cutting), then commit and push. Record new template/page ids in the skill only if they're reusable as an example.
