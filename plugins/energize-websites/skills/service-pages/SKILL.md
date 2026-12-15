---
name: service-pages
description: Build an Energize dental practice's service pages (Invisalign, Veneers, Implants, Emergency, etc.) from one shared Elementor v4 design, so each new page is a content file plus a build, not a redesign. Covers the master page design, the Theme Builder single template for /services/ child pages, the shared middle-section kit, per-service content files with sourced facts, the build, and the review loop. Use when asked to design or build an inner page, a service page or a treatment page, add a new service, or set up the service-page template.
---

# Service pages

Every service page shares one design. That design is built once, as a Theme Builder template plus a section kit; each service then supplies only its content. Designed with Mark in Nov 2026 for Practice A.

**Status:** built and reviewed. Practice A's Invisalign page (the master) passed `site-reviewer` at 9.9/10 on round 2 (round 1: 4.0, failed on shared header/footer links). Builder: `../../scripts/service-page-builder.js`.

Paths are relative to this skill's folder. Shared scripts are in `../../scripts/`. The Elementor method and its gotchas are in `../elementor-build/references/elementor-v4-conversion.md`, and the same rules apply: v4 atomic, grid first, global classes and variables, `site-reviewer` agent.

## Decisions (agreed with Mark)
- **URLs:** pages are WordPress child pages of a "Services" page: `/services/invisalign/`, `/services/porcelain-veneers/`, …
  - This gives clean URLs, breadcrumbs, and Yoast per page, with no extra plugin.
  - Redirects from the old site's URLs are handled at the end of the whole site build: grab the old sitemap, map old → new, set redirects. **Not part of this skill's work.**
- **One Theme Builder "Single Page" template** with a display condition for children of the Services page. Read the accepted condition names from `elementor-set-template-conditions`' error list, never from memory. It holds everything shared:
  - **Hero:** dynamic tags for the page title, the excerpt (short intro) and the featured image; breadcrumb; CTAs.
  - **Shared bottom sections:** reviews (cloned from the homepage), a closing call to action (`SVC.cta()`, id `contact`, so every `#contact` link lands on it), and locations (cloned). The membership + Cherry section was dropped from service pages in Nov 2026 (client: too repetitive); the homepage keeps it, and cost sections link to `/#membership`.
  - **Middle:** a Post Content area. Each page's own Elementor content renders there.
- **Middle-section kit.** Each page's unique content uses only these section types, built from the existing global classes:
  1. What it is (split: copy + photo)
  2. Who it's for / benefits (grid of 3–4 cards)
  3. How it works (numbered steps)
  4. Results (before/after cards, only if real cases exist)
  5. Cost & financing (short, links to membership/Cherry)
  6. FAQs (question + answer pairs)
  7. Doctor's approach (navy spotlight: copy + quote + photo). **Required on every page**: how the doctor who leads that service approaches it, in their own words. If the doctor's own answers aren't available, Mark's call (Nov 2026) is to draft it from what's known about the doctor and the practice, tagged `[D]` in the content file, and edit later on request. Keep it to approach and general, accurate patient guidance: no new facts (prices, ages treated, which offices, stats). The questions to send the doctor are in `<project>/services/invisalign.md`. Page order: 1 → 7 → 2 → 3 → 4 → 5 → 6.

  Leave out sections 1–6 when they have no real content. Never pad a page with generic filler.
- **Which services:** every service on the practice's CURRENT site gets its own page (it ranks for those URLs and the launch redirects need a target), not just the homepage cards or the brief's priority list. Practice A's current site had 16; the first pass built only 6 and Mark had to point it out. Keep the current slugs where sensible.
- **Interlinking (Mark, Nov 2026):** every page links inline to 2–5 related service pages, in body copy, step text, approach points or FAQ answers (never a "related" list), with descriptive anchors. After building, audit that every page has inbound links too. Homepage service cards and footer service links point at the pages.
- **Length:** aim for ~800 unique words per page (not counting the shared template parts), all of it useful to a patient deciding on the treatment. Source material alone gave Invisalign ~570; the doctor's answers close the gap.
- **One content file per service:** `<project>/services/<slug>.md`, filled in before anything is built. It includes:
  - title, slug and excerpt;
  - featured image, plus the photos for each section;
  - the copy for each kit section, and the FAQs;
  - the SEO title and description;
  - **a source for every factual claim** (spec doc, transcript, current site, Google listing, or the doctor).

  Claims without a source get removed or listed for the client to confirm, following the same no-invented-claims rule as `first-draft`.
- **Design once, review once:**
  - The first service page is the master. Design it in HTML using the homepage's CSS and components, and stop for the web developer's approval. Then build the template and kit in Elementor and have `site-reviewer` grade it PASS against the HTML.
  - Each later page: write the content file → build it with `servicePage(spec)` → `site-reviewer` runs a lighter pass (content, links, facts, images, layout at three widths) against the master.

## Practice A build (Nov 2026)
| What | Id / path |
|---|---|
| Services hub | 237, `/services/`, title "Dental Services", indexed. Template 258 also covers it (`include / singular / page / 237`); content = `hubPage(spec)`. HTML master `<project>/site/services/index.html` (generated by `make_hub.py`), content `services/services-hub.md`, spec `services-hub.spec.js` |
| Invisalign page (master) | 238, `/services/invisalign/`, page template **default** |
| Later pages (Nov 2026) | 290 porcelain-veneers, 291 cosmetic-dentistry, 292 dental-implants, 293 emergency-dentistry, 294 family-dentistry; 334 crowns, 335 bridges, 336 fillings, 337 dentures, 338 periodontal-treatment, 339 tmj-tmd, 340 root-canals, 341 extractions, 342 teeth-whitening, 343 preventive-care, 344 pediatric-dentistry |
| Content brief for later pages | `<project>/services/_content-brief.md` (hand it to each content agent) |
| Theme Builder template | 258, "Service Page (v4)", type `single-page`, conditions `include / singular / child_of / 237` + `include / singular / page / 237` (the hub) |
| Header / footer | 213 / 214 (site-wide; homepage-only anchors now `/#about`, `/#services`, `/#cosmetic`, `/#gallery`) |
| Behaviors snippet | 173 (FAQ accordion + service reveal targets added) |
| Icons | `icon-eye` 239, `icon-utensils` 240, `icon-aligner` 241, `icon-calendar` 242, plus the later pages' icons (named by `uploadIcons`; the first definition of a shared name wins) |
| HTML master | `<project>/site/services/invisalign.html` |
| Content + spec | `<project>/services/invisalign.md`, `<project>/services/invisalign.spec.js` |

Kit global classes (created by `createServiceClasses()`): `svc-hero-grid`, `crumbs`, `crumb`, `step-grid`, `step`, `step-num`, `cost-card`, `faq-wrap`, `faq-head`, `faq-list`, `faq`, `faq-q`, `faq-a`, `approach-item`, `approach-title`. Everything else reuses the homepage classes.

## The builder (`../../scripts/service-page-builder.js`)
Load `nm-browser-helpers.js`, then the builder, then the page's spec, in the signed-in WP admin tab (serve them with `cors_server.py`; load with `fetch` + an `AsyncFunction`).
- `createServiceClasses()`: once per site. `uploadIcons({name: '<path…/>'})`: sets `window.ICON` (call it with every icon the spec names, even ones that already exist, so the ids are loaded).
- **Results** clones the homepage `gallery` section and keeps only the cases whose photo the spec lists (`{photo, title, by}`; a two-image case lists its before file). Set `window.HOME` (front page's parsed `_elementor_data`) first. Two cases → `grid-2`, centered at 760px.
- `servicePage(spec)` / `buildServicePage(pageId, spec)`: wipes the page's content and builds the kit sections in order what → approach → benefits → steps → results → cost → faq. Leave a key out of the spec to skip that section. All element ids start `svc-`.
- `SVC.cta()`: wide photo of the three doctors, heading, copy, "Request an Appointment" (`window.REQUEST_URL`, the GHL form until the Contact page exists) and "Call Our Offices" (`#call-office` opens the office chooser in the footer template).
- `serviceTemplate(home)` / `buildServiceTemplate(tplId, home)`: hero + Post Content + clones of the homepage's `reviews`, `membership`, `contact`, `locations` sections (`home` = the front page's parsed `_elementor_data`). Rebuilds the template and its dynamic tags in one call. Set `window.HERO_PLACEHOLDER` (any media filename) first.
- `patchEl(postId, elementId, phpBody)`: edit one saved element in PHP.
- **Hub:** `createHubClasses()` once per site, then `buildHubPage(237, spec)`. spec = `{ groups: [{ id, eyebrow, heading, intro, bg, items: [{ slug, title, text, icon }] }] }`. It builds a jump bar of pills (tucked under the template hero with a negative top margin), then one section per group: a sticky head plus rows. Each row is an e-div-block with `link`, so it renders `<a>`. Hovers, focus rings and the hidden middle crumb (`.page-id-237`) live in `site-custom.css`. Needs an `icon-arrow-right` upload.

## Gotchas (each cost time on the first build)
- **Page template must be default.** With "Elementor Full Width" (`elementor_header_footer`) the Theme Builder single template never renders; the page shows its own content only. Create service pages with `template: ''`.
- **Clear Elementor's CSS cache after the template starts applying.** Global-class CSS is printed per page (`global-<pageId>-*.css`) and was cached from before the template applied, so the hero grid, crumbs and the cloned reviews/membership/locations classes were missing until `files_manager->clear_cache()`.
- **Featured image dynamic tag:** `elementor-apply-dynamic-tag` refuses `e-image`. Write `image.value.src = {$$type:'dynamic', value:{name:'post-featured-image', group:'post', settings:[]}}` with `patchEl` (done inside `buildServiceTemplate`). Title/excerpt bind normally (`title`, `paragraph`).
- **Post Content** is Elementor Pro's v3 `theme-post-content` inside an atomic div. There is no atomic equivalent; tell the reviewer it's an accepted exception.
- **Cloning homepage sections:** saved `grid-column` already reads `"span 2"`; the old `sanitize()` turned it into `span span 2` (invalid, reviews heading collapsed). Fixed in `nm-browser-helpers.js`; check any other cloned values that `sanitize()` rewrites.
- **Invalid values save silently:** `max-height: auto` saved fine and was dropped by the browser. Use `CU('none')`.
- **Shared header/footer links** that were `#about`-style anchors only work on the homepage. Inner pages need `/#about`. Keep `#contact`, `#membership`, `#locations` as same-page anchors because service pages carry those sections.
- **Breakpoint margins beat later classes:** `section-head`'s mobile margin beat `faq-head`'s base margin even after `prioritize()`. Repeat the override in every breakpoint variant. `edit-global-class` can't add variants: delete (POST), recreate, rebuild the elements that use it.
- **e-paragraph with a link** puts the class on the `<p>` and renders a child `a.e-paragraph-link-base`. Hover CSS must target `.crumb a:hover`, not `a.crumb`.
- **v4 `transition` has no easing.** The kit CSS sets `.elementor .frame .cover-img { transition: transform 1.2s cubic-bezier(.2,.7,.2,1) }`.
- **FAQ:** atomic heading `faq-q` + paragraph `faq-a`; `site-behaviors.js` adds role=button, tabindex, aria-expanded/controls and toggles `.is-open`. `faq-q` needs `min-height: calc(28px + 2.8rem)` so one-line questions match the HTML's `<summary>` with its 28px "+" circle.
- **Dynamic breadcrumb** shows the full post title ("Invisalign® Clear Aligners"); the HTML master was changed to match.
- **WP Engine page cache** served old HTML to the reviewer after a push. Purge with `WpeCommon::purge_varnish_cache()` (execute-php) before every review round.
- **Don't name your loader `L`:** `nm-browser-helpers.js` defines `window.L` (local styles); a loader called `L` is silently replaced and later files "load" without running. Use `LOAD`.
- **Smart quotes vs HTML:** `smart()` used to curl the quotes inside `<a href="…">` too, which 404'd every inline link. It now only touches text between tags.
- **Links inside spec strings:** write `href=\"/services/x/\"`. `\"` is valid in both single- and double-quoted JS strings; a bare `"` breaks double-quoted ones.
- **Kit edge cases the master never hit** (all handled in the builder now):
  - The cloned gallery's top padding is 0 on the homepage; it's reset to the kit value.
  - Approach with no quote gets a 32px gap above its CTA.
  - Three steps get `repeat(3)` (local override repeats the class's tablet/phone values).
  - `what.ctaHref` (e.g. `tel:`) overrides `#contact`.
- **The browser tool's 45s limit:** a build or check of many pages times out. Start it as an un-awaited async function that writes into `window.CHK`, then poll `CHK` in short calls.
- **A div only keeps its padding if its class is in `PADDED`.** The helpers zero padding on other divs, so add every new kit class that sets padding (`svc-row` went in late).
- **The class schema rejects some CSS:** `background-color` must be written as `background: bg('white')`, and `place-items` isn't accepted, so use flex align and justify. The error lists the unknown properties.
- **Shared classes carry margins meant for other layouts:** `icon-chip` has a 32px bottom margin for cards. Reset it in context, e.g. `.svc-row .icon-chip { margin: 0 }`.
- **Atomic divs are `width: 100%`,** so negative side margins only shift them. Add `width: auto` to make them bleed.
- **`e-div-block` rejects `tag: 'ul'`/`'li'`:** the add fails, and `buildHubPage`'s log still says "ok", so always check the saved top-level ids afterwards.
- **`e-svg` fills its box:** size it with `.e-svg-base { width; height }` in CSS, not with the svg alone.
- **The kit CSS can't use HTML-only variables** such as `--ease`; write the easing out. Elementor's variables are the ones in `V`.
- **Atomic local styles print after the kit CSS at equal specificity.** Element styles (display, padding, width) silently beat site-custom.css rules like `.elementor [data-id="x"]`, so prefix overrides with `:root` (and open/closed state rules too, or the base rule wins).
- **`e-svg` rewrites `fill="none"` to `fill="currentColor"`** on render: outline icons with closed shapes (e.g. Instagram's rounded square) turn solid. Add `svg { fill: none }` for them.
- **Local styles reject `clamp()` for `gap`** (classes accept it). Use a fixed size with a tablet variant.
- **`buildServicePage`'s log can say ok while a section failed.** After any rebuild, compare the saved top-level ids with the spec's sections. The helpers once lost `ICON` on reload and every Benefits section silently dropped; `refresh()` now rebuilds `ICON` from the SVG media.
- **Client edits on built pages:** patch `_elementor_data` JSON for text, link, image and removal changes, insert new parts with `elementor-add-element` (`parent_id` + `position`), and back up first (`update_option('ld_backup_r1_<id>', …)`).
- **Other pages (Contact 385, About 387, Membership 383 on Practice A):** design an HTML master per page (`site/<slug>.html` + `pages/<slug>.md`). Then one agent per page writes `pages/<slug>.build.js` (`window.BUILD_<SLUG>()`, a list of section trees) from `pages/_build-brief.md` + `pages/_wp-tokens.md`. Run them with `buildPage(id, trees)` and merge `pages/*.css` into the site CSS with `pages/merge_css.py`. Every page ends with `cloneHome(HOME, ['reviews'])`, so the reviews are the same site-wide.
- **Style schema rejections found while building them:**
  - `align-items: baseline`;
  - explicit grid lines (`'2'`, `'1 / -1'`). Use `{ $$type: 'span', value: N }` instead.
  - Elementor switch controls take `''` / `'yes'`, never `'no'`.
  - `white-space` is silently dropped from local styles. Put it in the site CSS.
- **More schema rejections (Nov 2026 gallery build):** `text-align: right/left` (use `end`/`start`). Local styles also silently drop `flex-grow`. Put it in the site CSS.
- **`buildPage(id, trees)`** is now in `service-page-builder.js`. It wipes the page, adds each tree and clears the CSS cache. Use it for Theme Builder templates too: the 404 is `buildPage(396, BUILD_404())`.
- **404 template:** create an `elementor_library` post with `_elementor_template_type` and the `elementor_library_type` term both set to `error-404`. Its condition is `include / singular / not_found404`. On a 404 the header's local styles print after its global-class CSS, so `hide-mobile`/`only-mobile` lose. Reassert them with `body.error404` media rules. Set the Yoast 404 title in `wpseo_titles['title-404-wpseo']`; Yoast has no 404 description.
- **`yoast-edit-post-seo` input** is `seo_title`, `meta_description`, `focus_keyphrase` and `opengraph: {title, description, image_id}`. It rejects `title`/`description`.
- **A paragraph with no local style has no `s-<id>` class.** Target it with `[data-id="<id>"]` in CSS.
- **Photos in normal flow vs absolute:** when the master's photo sits in flow (its natural ratio sets the card height), don't make it absolute, or the card collapses to its min-height. Copy the master's behaviour at each breakpoint.
- **Reveals for new pages:** add each page's block ids to the `targets` list in `site-behaviors.js`. A block inside `faq-wrap`/`grid-*` is already a target, so don't nest. Add the page's hero id to the hero exclusion.
- **Reviewer stale cache:** Playwright's browser can serve cached HTML/CSS (`max-age=600`) after a purge. Ask for a fresh, isolated context each round.
- **Icons:** `icon-implant` is the crown-on-post drawing; `icon-implants` is a different one (a trapezoid with screw lines).
- **Embeds:** the Custom iFrame plugin widget (`custif_iframe_widget`: `iframe_url`, `iframe_height` / `iframe_height_mobile`) hosts the GHL form and the maps. Key-less Google map embeds can't hide neighbouring businesses; that needs an API key.
- **Header dropdowns:** `dropdown(link, menu, openClass, opts)` in site-behaviors.js handles both Services and Locations (`noLink` = not a link). Tab-out goes to the next visible header control. A phone header with a longer CTA needs `flex: 0 0 44px` on the menu button, or it gets crushed.
- **Fetch scripts from the CORS server with `{cache: 'no-store'}`.** The browser cached the builder, so a fix didn't reach the first build of veneers and cosmetic.
- **Media lookup pages through all media** (`refresh()` used to read only the newest 100).
- **Legal pages come from a duplicated template** (Privacy, Terms, Cookie: one v3 text-editor widget each). Fill the Shortcoder entries `practice-name` and `contact-info`, and create `phone` and `email` too (the Terms SMS section uses them; otherwise it renders blank). Then grep the saved `_elementor_data` for other practices' names, their domains in links (one site still linked to the previous owner's domain), "Hostinger" (the host is WP Engine), "laws of the State" (name the state) and the Last Updated date.
- **Site fonts live in three places:** the v4 font variables (`font-display`, `font-body` in `_elementor_global_variables`), the kit's system typography and its body font. Change all three, then clear Elementor's cache. DM Serif Display has only weight 400, so headings set to 500 render at 400.
- **Replacing an uploaded photo: give it a new filename.** If you overwrite the file under an existing attachment, WP Engine's CDN and the browser keep serving the old image. Upload the fixed file under a new name, rebuild or patch the page, then delete the old attachment.
- **Client before/after composites often have white bands** above and below the pair. Crop them off before upload, or the photo won't fill its 4:5 frame. Find the bands by scanning rows for near-white pixels (sips → BMP → stdlib Python), then crop with `sips -c H W --cropOffset Y 0`.
- **Measure before trusting a finding:** a background tab pauses the hero's rise animation, which looks like a 28px layout shift.

- **Practice B (Nov 2026) learnings:**
  - Novamira Pro's license can drop to "inactive" (License Mismatch), and every `elementor-*` ability disappears. Fix: Novamira → License → Save and activate in the signed-in admin.
  - Global class priority lives in kit meta `_elementor_global_classes_order` (and `_preview`) as `['order' => [ids]]`, index 0 highest. Writing a flat array or nesting it wrongly empties the class list. New "modifier" classes (`svc-title`, `cta-title`, `btn-white` …) must be moved to the front or `heading-2`/`body-text`/`btn` beat them.
  - Every new class that sets padding must be in `PADDED` in `lib.mjs`, or the helpers zero it (the steps picked up Elementor's default 10px).
  - Atomic widgets render no `data-id`, and an element without local styles has no `s-<id>` class: target hub-only tweaks structurally (`.page-id-N .crumbs > :nth-child(3)`).
  - The template's featured image shares one `object-position` across pages; fix a bad crop by choosing another photo, not per-page CSS.
  - Mark: no form in the closing CTA on inner pages; a designed panel linking to /contact/.
  - **Other inner pages reuse the service template** (Meet the Doctor, Comfort Menu, New Patients, Contact: ids 362–365, `elementor/pages.mjs`).
    - Add each page as `include/singular/page/<id>` on template 349 and hide the "Services" crumb with the page-id rule.
    - Their middle is composed from the exported kit builders (`what`, `included`, `steps`, `faq`), plus a few local-style sections: the menu card, the plan cards, the financing band and the contact grid.
    - This avoids a separate HTML master per page.
  - **Services mega menu (Practice B header 258):** the code lives in `elementor/sections.mjs` (`SVCS`, `mega`, `mnavSvc`), in the "Services mega menu" block of `site-custom.css`, and in `site-behaviors.js`.
    - Atomic nav buttons without local styles have no `s-` class, so target them by `href`.
    - Hover gap fix: a `::before` bridge under the Services link, plus `pointer-events` on the card only. A full-width hover band blocks the logo and the Book button.
    - Phone menu: pad its bottom for the fixed Call/Book bar and hide the Cherry pill while it's open.
    - Don't use `?m=` as a cache buster: it's a WordPress date query and returns a 404.
  - **Never use Netlify for Energize work (Mark, Nov 2026).**
    - Stage build JSON, CSS and JS by calling `novamira/create-upload-link` (into `wp-content/uploads/<project>-build/`), then `curl -X PUT` the file and read it in execute-php.
    - Sideload stock photos straight from the source and crop them in PHP with `wp_get_image_editor`.
  - **Legal pages:**
    - The template's Terms page also links to `/home` (an old starter page); repoint it to `/`.
    - **Accessibility Statement: don't hand-build it** (Mark, 3 Nov 2026). Elementor (Ally) generates it; point the footer link at that generated page. Style it with kit CSS scoped to its `.page-id-N` (Practice A: page 517). If Ally regenerates it as a new page, re-point the styles and the footer link. (Practice B' hand-built page 368 predates this rule.)
    - The legal set is Terms, Privacy, Cookie Policy and the Accessibility Statement. No Notice of Privacy Practices.
  - **Contact page:** it carries the GHL form as its own `#book` section and hides the shared CTA. Use `.page-id-N #contact.cta-sec`, because a plain `.page-id-N .cta-sec` loses to atomic base styles. `site-behaviors.js` rewrites `/contact/` links to `#book` there.

## Steps (first service page)
1. **Content file** for the first service, in the brief's priority order. For a cosmetic-focused practice: Invisalign, Veneers, Cosmetic, Implants, Emergency, Smile Gallery, About/Doctors, Membership.
2. **Master design in HTML:** `site/services/<slug>.html`, linking the homepage CSS. Stop for the web developer's approval.
3. **Create the Services parent page.** Create the service page as its child, with the title, slug, excerpt and featured image from the content file.
4. **Theme Builder single template:** build the hero and the shared bottom sections, assigned to children of Services. Review it on the first page before relying on it.
5. **Builder:** write the page's spec (`<project>/services/<slug>.spec.js`) from the content file, then `buildServicePage(id, spec)`.
6. **SEO:** set Yoast title, description and share tags per page (`yoast-edit-post-seo`).
7. **Review:** run `site-reviewer` until PASS.
8. **Update this file:** template ids, the builder code (save it into `../../scripts/`), and any gotchas found.

## Later pages
Five pages were done at once (Nov 2026): one general-purpose agent per service wrote the content file + spec in parallel, from a shared brief (sources S1–S5, [D] rules, ~800 words without padding, lead doctor, photo picks recorded in `<project>/services/_photo-claims.txt` so no two pages share a photo). Then one build pass and one review pass covering all five.
1. Write the content file and the spec (copy `invisalign.spec.js`; put new icon paths in `window.ICONS_<SLUG>`).
2. Upload and alt-text the photos; `uploadIcons()` for the benefit icons.
3. Create the child page of Services: template default, excerpt, featured image.
4. `buildServicePage(id, spec)`, set Yoast, purge the WP Engine cache.
5. Run the lighter `site-reviewer` pass against the master.
6. Link it from the header/footer Services links and the homepage service cards.
