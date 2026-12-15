# Converting the approved HTML homepage to Elementor v4 (Novamira)

Practice A (Nov 2026) took five review rounds to reach PASS. Everything below is something that cost a round.

## 0. Connection and checks
- Novamira may be installed on the site but not connected as an MCP in this session. Don't stop for that: the WordPress Abilities REST API (`/wp-json/wp-abilities/v1/abilities/<name>/run`) exposes the same abilities to the signed-in WP admin tab. Paste `../../scripts/nm-browser-helpers.js` into that tab (set `window.PID` and `window.CORS` first).
- Run, in this order:
  - `rg('novamira/elementor-check-setup')`. It needs `atomic.runtime_available` plus global classes, variables and interactions all true.
  - `rg('novamira/agent-context')`.
  - `rg('novamira/skill-get', {slug:'elementor-build-page'})`. Read it once; its styling hierarchy applies.
- Keep the WP admin tab for API calls and use a second tab to view the page. A tab reload wipes the helpers, so paste them again.

## 1. Tokens, then classes
- **Variables** (`elementor-create-variable`): name them exactly like the HTML's CSS variables (`navy`, `fs-h2`, `section-y`, `r-md`, …). They render as `--navy` etc., so the custom CSS can use the same names.
  - Size values accept `clamp()`.
  - Add a variable for every text colour on dark panels (`navy-copy`, `footer-text`, `utility-text`), not just the brand colours.
- **Kit (v3 globals)**: map Primary/Secondary/Text/Accent colours and the four system fonts to the brand, plus extra custom colours. Then **check the kit for starter-site typography**:
  - Look for `h1_typography_*` … `h6_typography_*` and `body_typography_*` in `_elementor_page_settings` of the kit.
  - Starter kits ship clamp() heading sizes. These silently shrank the live HTML preview's H1 from 78px to 56px.
  - Delete the heading keys.
  - Set body to the brand body font, 1rem, line-height 1.7, ink colour.
- **Global classes** (`elementor-create-global-class`): one per shared component. The label becomes the CSS class name.
  - **Layout:** `wrap`, `section-pad`, `split`, `grid-2/3/4`, `section-head`.
  - **Type:** `h-display`, `heading-2/3/4`, `lead`, `eyebrow`, `body-text`, `card-text`.
  - **Buttons:** `btn-primary`, `btn-outline`, `btn-light`, `btn-ghost-light`, `link-arrow`.
  - **Components:** cards, reviews, stats and so on.
  - **Modifiers:** `on-navy`, `text-muted`, `card-featured`, `hide-*`, `only-mobile`.
- Carry the HTML's fluid values over **exactly**:
  - `gap: clamp(2rem, 6vw, 6rem)`, `padding: clamp(1.75rem, 3vw, 2.5rem)`, stat `clamp(2.4rem, 4vw, 3.4rem)`, written as `CU('clamp(…)')`.
  - Do not replace a clamp with fixed desktop/tablet/mobile variants. Tablet then drifts 3–6%.
- **Class priority:** stored order index 0 is the HIGHEST priority, and new classes go to the bottom. A modifier created after its base class therefore loses, e.g. `only-mobile` showed on desktop because `btn-primary` beat it. After creating classes, run `prioritize([...modifiers])`.
- **Editing a class:** `edit-global-class` replaces only the base variant; breakpoint and hover variants persist.
  - To drop a variant, delete and recreate the class, then **rebuild the elements that use it** (they reference the class id, not the label).
  - `delete-global-class` is a POST. A DELETE call fails without saying so, which left two `split` classes in use with stale values.
  - `refresh()` warns about duplicate labels: check it after every recreate.
- Every `e-button` needs an explicit `background` in its class (transparent for outline and ghost buttons). Elementor's default is blue `#375efb`.

## 2. Structure: grid first
- Use `e-div-block` with `display: grid` for every multi-column or stacked layout: split, card grids, hero top, footer columns, footer base row, location list, plan cards.
  - Use `e-flexbox` only for genuine single rows: button rows, the marquee track, legal links, utility links.
- **Atomic containers ship with `padding:10px`.** The helper `node()` sets `padding:0` unless a class in `PADDED` or the element's own styles give padding. Add any new padded class to `PADDED`. A missed one (`ba-caption`) lost its padding.
- In grid, `align-self:start` doesn't shrink a button's width. Put buttons that must hug their text in a flex column (`plan-card` is `flex; column`) with `align-self:flex-start`.
- `justify-self` isn't a style prop; `sanitize()` swaps it for `align-self`. `grid-column` takes a string (`'span 2'`). A two-value gap is `{$$type:'layout-direction', value:{row, column}}`.
- `attributes` (data-*, aria-*) save but **don't render** on this licence. Don't build behaviour on them:
  - read element text instead (e.g. the map query is built from each location card's address);
  - match hrefs (`a[href="#cherry-apply"]`);
  - set aria in the behaviours script.
- `e-paragraph` keeps `<br>`, `<em>`, `<b>` and `<span>` but strips `class`, so give stars and labels their own paragraph and class.
  - For inline text runs (e.g. the announcement bar), use `tag:'span'` paragraphs inside a `display:block` container.
- `e-image` takes its `alt` from the media library, so set `alt_text` on every attachment before building.
- SVG icons:
  - Write the files and attachments with `execute-php`; WP blocks SVG uploads over REST.
  - Use `e-svg`, then force `fill:none; stroke:currentColor; 28px` in the site CSS. Otherwise they render as solid shapes.
- Images that set a card's height in the HTML (in-flow image, natural height): keep them **in flow** (`position:static`) in Elementor too. Absolute-positioned images left the contact card 92px short.
- The HTML's inline-span eyebrows sit 9px down inside their line box. Give the `eyebrow` class `padding-top:9px`, not margin, because margins collapse through padding-0 containers.
- Build section by section with `add(tree)`. `set-content` is a DELETE with the whole tree in the query string, which is too long.
  - To redo a section: `delete-element` (DELETE), then `add(tree, position)`.
  - Keep each section's builder as a function on `window.SEC` so a rebuild is one call.
- Give every element with a natural name a kebab-case `id`. It becomes `data-id` on containers, `data-interaction-id` on widgets, and the local class `s-<id>`.
  - `s-<id>` only exists if the element has local styles, so add a no-op style (`{cursor:'pointer'}`) to anything the CSS or JS targets.

## 3. What goes in code (and only that)
- **Site Settings → Custom CSS** (kit `custom_css`, via `pushCss`): only pseudo-elements, keyframes, JS states, and `backdrop-filter`. Reference copy: `../../reference/example-practice/elementor/site-custom.css`.
  - The kit CSS prints **before** Elementor's base, class and local CSS, so any rule that must beat a class needs higher specificity: `.elementor .x .y`, `a.nav-link`, or `:not(#ld)` for reveal states.
  - Use literal `→` and `✦` characters rather than `\2192` escapes, and always save with `wp_slash()` (built into `pushCss`).
  - Include a `:focus-visible` ring and a guard against Hello's pink `#c36` (set explicit colours on anchors and buttons).
  - The Google Maps HTML widget needs `.map-frame > .elementor-widget-html { position:absolute; inset:0 }`, or the iframe is 0px tall.
  - Elementor's `.e-con::before` overlay rule hijacks pseudo-elements on containers. Give list ticks `position:absolute; left:0; width:14px` explicitly.
- **Elementor → Custom Code** (`pushJs`, code in `_elementor_code` meta). One behaviours file that finds elements by global class or semantic id. Reference: `../../reference/example-practice/elementor/site-behaviors.js`. It covers:
  - the hero slider (dots and Ken Burns);
  - review "Read more";
  - the map location switch;
  - stat count-up;
  - sticky header (only the main bar sticks; `--ld-topbars`);
  - the mobile menu;
  - the Cherry panel;
  - logo aria-label and `rel=noopener`;
  - scroll reveals.
- **Motion:** do NOT use Elementor's native Interactions to reproduce the HTML's fade-ups.
  - Their slide is a global 100px with no fade.
  - On scroll the element shows, jumps down, then slides up.
  - The fill state overrides hover transforms.
  - Instead, use the HTML's own `.reveal` / `.is-in` with IntersectionObserver (32px, 1s, `cubic-bezier(.2,.7,.2,1)`, 90ms stagger) and CSS keyframes for the hero.
  - Remove the reveal classes after they play so card hover lift works.

## 4. Header and footer
- Always build new Theme Builder templates (`elementor-create-template` type `header` / `footer`). Never reuse the starter site's.
- **Header:**
  - announce bar, utility bar, main bar (logo / nav / CTAs / burger) and an absolutely positioned menu panel;
  - sticky main bar via CSS on `.elementor-location-header` with `top: calc(admin-bar - var(--ld-topbars))`.
- **Footer:** columns (grid), the bottom row (grid `1fr auto`), the floating financing widget, and the phone call/book bar.
- While building, assign both templates to the new page only: `set-template-conditions` (DELETE) with `{type:'include', name:'singular', sub_name:'page', sub_id:'<id>'}`.
- At swap time:
  - new templates → `include/general`;
  - old starter templates → status `draft` (`elementor-edit-template`). An empty conditions list sent as a DELETE query doesn't register.

## 5. Independent review loop (required)
Publish the build at an unlinked URL so a reviewer can load it without signing in. Then run the plugin's **`site-reviewer`** agent (Agent tool, `subagent_type: "energize-websites:site-reviewer"`) with both URLs, the project paths, the section list and any accepted exceptions. Never self-grade.
- Use the HTML preview (the current front page) as the source of truth, cross-checked with `site/index.html`.
- Fix everything, then send the same agent back with a numbered list of what changed (SendMessage keeps its context). Repeat until `GRADE: PASS`.
- Expect 3–5 rounds. Before fixing anything the reviewer reports, measure the original and the rebuild yourself, element by element (`getBoundingClientRect` offsets inside the section). Several "differences" were a measuring artefact.

## 6. Swap it in (on the user's go-ahead)
1. Copy the SEO title, description and OG/Twitter fields: `yoast-get-post-seo` on the old front page, then `yoast-edit-post-seo` on the new one. Rename the page "Home".
2. Header/footer conditions → site-wide; old templates → draft.
3. `POST /wp/v2/settings {page_on_front: <new id>}`. Keep the old preview page published as the rollback.
4. Verify signed out: header/page/footer ids, title, description, `og:image`, favicon, and an inner page showing the new header.
