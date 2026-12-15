---
name: first-draft
description: Build an Energize dental practice's first-draft website, from the onboarding spec doc to an HTML homepage on a WordPress preview, ready for the web developer's review. Also sets the page-by-page cadence for the whole site (HTML page → developer approval → Elementor → next page). Covers the requirements checklist, verifying facts, the design system, the HTML homepage, photo and logo prep, posting the preview to WP Engine, SEO/favicon/share tags and QA. Use when asked to start a new practice website, build a design system or homepage from an onboarding doc, put an HTML preview on WordPress, or QA a page before developer review.
---


# Energize website: first draft

Takes a new dental practice from "here's the onboarding doc" to an HTML homepage ready for the web developer's review. The deliverables are:
- a design system page;
- an HTML homepage;
- the same homepage live on the practice's WordPress install as a preview;
- a QA pass;
- a short review note to the web developer (step 10), then a stop.

What comes next lives in the plugin's other skills:
- `elementor-build`: converting each approved HTML page to Elementor v4.
- `service-pages`: the shared service-page system.

## The cadence: one page at a time, developer approves each
No client email at any point. The client sees the whole finished site, and the web team sends it.

For every page (homepage first, then the inner pages in the order the developer gives):
1. **Design it in HTML.**
2. **Stop and show it to the web developer.** Give them the preview link, the QA summary and the open questions. Don't start anything else.
3. **On their approval, convert it to Elementor v4** (`elementor-build`), and run the `site-reviewer` loop until PASS.
4. **Stop again.** Report that the page is built and passed review, and wait for the developer to say which page is next.

Never run ahead to the next page, and never contact the client.

Paths below are relative to this skill's folder. Shared scripts are in `../../scripts/`; the worked example is in `../../reference/example-practice/`.

Reference build: `../../reference/example-practice/` (an anonymized real build, Oct 2026). Copy its HTML/CSS as the starting point and adapt, rather than starting from nothing.

## Inputs: what to expect

**Always:** a website spec doc generated from the recorded onboarding call. This is the source of truth.

**Sometimes** (use them when present; don't stall when absent):

| Input | If missing |
|---|---|
| Call transcript | Work from the spec doc. Note in the QA report that "definitely want" items couldn't be checked against the client's own words. |
| Practice notes (bios, mottos, services) | Pull bios from the current website if there is one. Otherwise leave bio slots with clear placeholders. |
| Inspiration screenshots | Use the design direction in the spec doc and the reference build's layout. |
| Logo file | Use a type-set wordmark in the brand fonts and list "logo file" under open items in the review note. |
| Photo shoot | Use the current site's photos, or tasteful placeholder frames (`.ph`). Never stock photos of people presented as the doctors. |
| Before/after cases | Gallery cards with placeholder frames, and list "before/after cases" under open items. |
| Current website | Skip; the Google Business listings are still the source for addresses and phone numbers. |

Read every file in the project folder before designing. Images embedded in the notes (base64 in .md) can be decoded and viewed.

## Phase 1 workflow

### 1. Requirements checklist (do this first, keep it open until the end)
Write `requirements.md` in the project from the spec doc (plus transcript/notes if present). One line per item, with a short source quote:
- **Must-haves the client named** ("I definitely want…", "right when you load…"). These are the items most often missed. Practice A's were Cherry financing at the bottom, the in-house plan visible on load, and both locations.
- **Look and feel:** colors in their words, tone, "white space", luxury, family, and so on.
- **Practice facts:** doctor names and credentials, services (priority order), CTAs, membership plan, financing.
- **Locations:** for each one, which office it is, its status (open, newly acquired, coming later), phone and address.
- **Promises Energize made on the call:** sticky click-to-call, fast loading, booking.

This checklist drives the build and is re-checked line by line at QA (step 9).

### 2. Verify facts from live sources
- **Google Maps, for each location:**
  - exact listing name, address, phone, rating and review count;
  - the CID (from the place URL's `0x…:0x…`; the second hex number converted to decimal) and the place_id;
  - the website the listing points to. A different domain means a practice in transition, so ask the client.
- **Current site:**
  - photos (fetch every page's `<img>`, keep only real-practice photos, not stock);
  - bios;
  - membership plan page (e.g. dentalplan.me). Copy the real benefits and price; never invent plan perks.
- Real reviews only. Use what the client sends or what's on Google. Never write placeholder testimonials as if they were real.

### 3. Design system (`site/design-system.html` + `site/assets/css/<practice>.css`)
- All colors and fonts as CSS variables that map 1:1 to Elementor Site Settings (Global Colors / Global Fonts). Include the mapping table on the page.
- Fonts: Google Fonts only (they're available in Elementor). Practice A used Cormorant Garamond (display) and Manrope (body).
- Generous white space by default: sections 80–144px tall, one idea per section, body copy at most ~640px wide.
- Eyebrow labels are plain tracked caps. **No decorative line before or after them** (Mark dislikes it).

### 4. Homepage (`site/index.html`)
Follow the spec doc's homepage structure. The proven section kit (all in the reference build):
- **Top:** membership announcement bar (only if they have a plan); utility bar (phones, Pay Online); sticky header with the logo, nav and Call/Book buttons; mobile menu as a `<details>` element with a drop-down animation, staggered links and burger-to-X.
- **Hero:** headline at 78px desktop max, sized to two clean lines; right column (copy + CTAs) top-aligned with the eyebrow and bottom-aligned with the headline; the button and call link on one row.
- **Hero slider:** crossfade with a Ken Burns effect, progress-bar indicators, 16:7.8 frame.
- **Trust:** service ribbon (marquee); stats with count-up on every number.
- **People and services:** doctors (sticky intro column + portraits); numbered service cards.
- **Cosmetic:** spotlight panel; before/after gallery cards labelled Before/After.
- **Supporting:** Invisalign steps; Why-choose-us; reviews (five-line clamp with Read more).
- **Payment:** membership and financing cards.
- **Contact:** contact CTA; locations section (clickable cards that switch a keyless Google Maps embed, Google listing and directions links).
- **Footer:** legal bar `© YEAR Practice. All Rights Reserved. | Dentist Websites by Energize Group (→ https://energize-group.com/) | Privacy Policy | Accessibility Statement | Terms of Service | Cookie Policy`.
- **Floating:** financing widget (e.g. Cherry "Pay over time" pill + panel, on-brand; the real Cherry link or widget goes in at launch); sticky mobile Call/Book bar.
- **Motion:** reveal-on-scroll for entrances; subtle hovers (image zoom, nav underline draw, card lift); everything off under `prefers-reduced-motion`.
- **Theme guard CSS:** keep the "WordPress theme guard" block from the reference CSS (see Gotchas).

**Copy rules:**
- Use their words and mottos from the docs.
- **Never invent specifics:**
  - no plan perks, "same-day", "free consult", or "accepts most PPO";
  - no generation counts or years beyond what's sourced;
  - no treatment details on before/afters.
- When unsure, write it generically and list it as something to confirm.
- Before/afters are anonymous: no patient names, even when the files are named after patients.

### 5. Photos
- Unzip to the scratchpad and make a contact sheet: an HTML grid served locally, screenshotted. Then pick photos per section.
- Export with `sips -Z <long edge> -s format jpeg -s formatOptions 78`: hero about 2000px, portraits about 1200px. Keep the full-size originals in the project's `photos/` folder for the Elementor build.
- **Vertical photos in a wide frame:**
  - Crop to waist-up when that reads naturally.
  - **Never** show the photo on side panels, blurred fill or color strips. Mark rejected all three.
  - If a crop can't work, AI outpainting (Higgsfield `outpaint_image`) uploads the client's photo and spends credits, so ask first. Otherwise drop the photo.
- **Before/after:**
  - Figure out which image is before (darker or uneven teeth) and which is after.
  - Stacked composites (top = before) stay as single images.
  - Separate pairs get stacked top/bottom to match.
  - A watermark with the doctor's old name: ask whether to keep it.

### 6. Logo, favicon, share image
`python3 ../../scripts/brand_assets.py <logo.png> <site/assets/img> [--photo <wide hero photo>]` makes:
- `logo-<x>.png`: trimmed and transparent (many supplied logos are already transparent; converting them to RGB turns the background black);
- a `-light` version for the navy footer;
- a `-horizontal` lockup (monogram + wordmark side by side) for the header, because a stacked logo is unreadable at header height;
- `site-icon.png`: a 512 square monogram on white;
- `share.jpg`: 1200×630.

### 7. Verify locally
- Serve from the scratchpad, not the Desktop. macOS blocks Python from reading Desktop folders inside the app server, so copy `site/` into the scratchpad and point `.claude/launch.json` there with `sh -c "cd <scratch>/site && exec python3 -m http.server 4321"`. Re-copy after edits, and cache-bust with `?v=N`.
- **The preview pane is often hidden.** Animations, IntersectionObserver and iframes then freeze, and screenshots come back blank. Don't trust a blank screenshot; **measure with JS** instead (`getBoundingClientRect`, `getComputedStyle`, `getAnimations()`).
- Run the layout QA from `references/qa-checks.md` at 1440, 1280, 1024, 768 and 375 widths.

### 8. WordPress preview (WP Engine)
Everything is in `references/wordpress-browser-snippets.md`. In order:
1. **Sign in:** the WP Engine portal (my.wpengine.com) → the install → the **WP Admin** button signs in with the WP Engine account, so no password is needed. Use the in-app browser tab the user opened.
2. **Look first:** read the existing pages and the front-page setting. **Don't overwrite** the starter Home page; create a new page and switch the front page to it. That's reversible in Settings → Reading. Note the existing legal pages (Hello theme installs often have Privacy Policy, Terms of Service and Cookie Policy) and link the footer to them.
3. **Upload images:** the in-app browser has no file upload. Run `../../scripts/cors_server.py <folder>` (port 4400) and have the WP admin tab `fetch()` each file and POST it to `/wp-json/wp/v2/media`. **Use the `source_url`s WordPress returns.** It renames EXIF-rotated photos to `-rotated.jpg`, so guessed paths break.
4. **Build the paste snippet:** `python3 ../../scripts/build_wp_snippet.py site out.html --map uploads.json --legal privacy=/privacy-policy/ ...` gives one self-contained block (fonts + CSS + body + scripts).
5. **Create the page:** REST POST `/wp/v2/pages` with `template: "elementor_canvas"` and `content: "<!-- wp:html -->…<!-- /wp:html -->"`. Admins keep `<script>`/`<style>`. Serve the snippet through the CORS server too; it's too big to paste into a tool call.
6. **Set the front page:** `/wp/v2/settings {show_on_front:"page", page_on_front:id}`.
7. **Favicon:** upload `site-icon.png` and set `/wp/v2/settings {site_icon:id}`.
8. **SEO and share:** Yoast fields aren't in REST. Open `post.php?post=ID&action=edit` and use the `yoast-seo/editor` store (`updateData`, `setFacebookPreview*`, `setTwitterPreview*`), then `core/editor.savePost()`. Confirm the content length is unchanged afterwards.
   - **Title:** 60 characters or fewer: `Practice | Dentist in City & City, ST`.
   - **Description:** 155 characters or fewer.
   - **Share:** its own title and description plus the 1200×630 image.
9. **Rename the page** from "(Preview)" to "Home".
10. **Updates later:** rebuild the snippet → serve → POST the content to the same page ID. Stop the CORS server when done.
11. **Verify logged out:** fetch the live homepage with `credentials:'omit'` and check `<title>`, the description, og:*, twitter:*, the icon links, and that every image returns 200.

### 9. QA (before developer review)
- **Facts:** every phone link (`tel:` matches the text) and address against the Google listings; doctor names and credentials against the bios; ratings and review counts.
- **Copy:** read the whole page as text (`innerText`) for spelling and grammar. Leave real reviews verbatim, even with typos.
- **Claims:** search for anything not traceable to a source (step 4's copy rules) and soften or remove it.
- **Requirements:** go back through `requirements.md` and report "meets / gap" with bullets. Mark wants it short: yes plus why, or gaps plus what to add.
- **Layout:** no horizontal scroll, no wrapped buttons, the hero headline on 2 lines (desktop/tablet), the menu inside the viewport when open, at all five widths.
- **On live WordPress:** a *real mouse hover* on the buttons (theme styles only show there), the theme-rule scan, and no console errors.
- **Placeholder list for the review note:** booking link, Pay Online link, financing link, Patient Forms, Accessibility Statement.

### 10. Stop for developer review
**Don't write a client email.** Post a short note to the web developer in the chat:
- the preview link;
- the requirements result (meets / gap, from step 9);
- the placeholder list and any open items (logo file, before/after cases, booking link…);
- open questions, e.g. a location in transition.

Then stop and wait. When they approve (with or without changes), apply their changes to the HTML and go to `elementor-build`. After that, follow the cadence above for every remaining page.

## Gotchas (each one cost real time on Practice A)
- **Hello Elementor reset.css:** `button:hover/:focus { background:#c36; color:#fff }` at (0,2,0) beats `all: unset` and turns every custom button pink in WordPress only. Override it with `:is(:hover,:focus)` rules that match that specificity (the reference CSS "WordPress theme guard" block), and test hover on the live page.
- **Python:**
  - `python3 -I` (isolated mode) hides Pillow, so run image scripts without `-I`.
  - Use `-I` for scripts that read downloaded or untrusted files.
- **macOS:** `sips -g pixelWidth` reports pre-rotation size for EXIF-rotated phone photos. Browsers rotate them anyway.
- **Google Maps:** keyless embeds (`maps.google.com/maps?q=…&output=embed`) show one place at a time and display that place's Business card. A two-pin map needs a Maps API key.
- **Social previews are cached:** if a link was shared before the share tags were fixed, use Facebook's Sharing Debugger to refresh it.
- **Claude in Chrome vs in-app browser:** when the user says "I have it open", check `mcp__Claude_Browser__tabs_context` first. The in-app browser is where they usually mean.
- **Mark's preferences:** lots of white space; no line before eyebrows; hero headline 78px, not bigger; hero image tall (16:7.8); Ken Burns hero slider; count-up stats; subtle entrance and hover motion everywhere; mobile menu with a drop-down animation; arrows must never wrap away from their link text (`white-space: nowrap`).
