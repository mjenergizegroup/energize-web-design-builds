---
name: elementor-build
description: Convert an approved HTML dental practice page (homepage or inner page) to Elementor v4 on WordPress, through Novamira, and swap it in as the live homepage. Covers kit cleanup, global variables and classes, grid-first atomic layouts, new Theme Builder header/footer, the site CSS and behaviors script, the independent pass/fail review loop with the site-reviewer agent, and the go-live swap. Use when asked to convert a homepage or page to Elementor, set up Elementor global colors/fonts/variables/classes, rebuild a header or footer in Elementor, or put an Elementor build live.
---

# Elementor v4 build

Turns an approved HTML page into a native Elementor v4 page. It runs once per page, in the cadence set in `first-draft`: HTML page → web developer approves → this skill → developer says which page is next. The homepage run also builds the kit, header and footer; later pages reuse them. Practice A (Nov 2026) passed review on round 5. The full procedure and every gotcha are in `references/elementor-v4-conversion.md`; read it before starting.

Paths are relative to this skill's folder:
- shared scripts: `../../scripts/`;
- the worked example: `../../reference/example-practice/`.

## Mark's rules
- **Widgets and design system:** v4 atomic widgets only (e-heading, e-paragraph, e-button, e-image, e-svg, e-div-block, e-flexbox), with Global Variables for every token and Global Classes for every shared component. The only allowed exception is an HTML widget for third-party embeds such as the Google map iframe.
- **Layout:** CSS grid wherever it fits; flexbox only for single rows.
- **Header and footer:** always build new Theme Builder templates. Never reuse the starter site's.
- **Review:** a separate, very critical review agent grades the rebuild PASS/FAIL against the HTML. Use the plugin's `site-reviewer` agent. Never self-grade.
- **Match exactly:** the HTML stays the source of truth. Carry its fluid `clamp()` values over as they are.

## Steps
1. **Apply the web developer's feedback to the HTML first.** Don't start until they've approved the HTML page.
2. **Connect:** paste `../../scripts/nm-browser-helpers.js` into the signed-in WP admin tab of the in-app browser. Novamira's abilities work over REST even when its MCP isn't connected in the session.
   - Run `elementor-check-setup`.
   - Read Novamira's own `elementor-build-page` skill (`rg('novamira/skill-get', {slug:'elementor-build-page'})`).
3. **Kit cleanup:** remove the starter site's h1–h6 typography. Set body font, size and line-height to the brand values. Map the v3 global colours and fonts to the brand.
   - **Set the kit's link colour, but NOT a link hover colour** (Site Settings → Typography → Links): set `link_normal_color` to the brand primary, linked to `globals/colors?id=primary` in `__globals__`. Left empty, the Hello theme's default pink `#c36` shows on every v3 text-editor link: the legal pages, Shortcoder output, anything pasted in (Mark, Nov 2026).
   - **Leave `link_hover_color` empty.** The kit prints it as `.elementor-kit-N a:hover`, which outranks every atomic button's own text colour. On Practice A it turned navy buttons' text navy on hover, invisible (Mark caught it, 9 Nov 2026). The Website Default Theme template site now has the normal colour only.
   - In the site CSS, give text-editor links their own underline and hover colour, e.g. `.elementor .elementor-widget-text-editor a:not([class])` with a powder underline, plus `:hover { color: var(--navy-deep) }`. A navy link next to dark body text doesn't read as a link otherwise.
   - Then search the legal pages and one atomic page for any `rgb(204, 51, 102)` left over. Atomic buttons and nav links aren't affected, because their classes win over the kit rule.
4. **Variables:** named exactly like the HTML's CSS variables.
5. **Global classes:** run `prioritize([...modifiers])` afterwards, then `refresh()` to check for duplicates.
6. **Media:** set alt text on every image. Upload SVG icons with `execute-php`.
7. **Build the page:** on a new draft page (template `elementor_header_footer`), section by section. Each section's builder lives in `window.SEC`; insert with `add()`.
8. **Code:** push the site CSS to Site Settings (`pushCss`) and the behaviours script to Custom Code (`pushJs`). Start from `../../reference/example-practice/elementor/` and keep the project copies in `<project>/elementor/`.
9. **Header and footer:** build them as new Theme Builder templates, assigned to the draft page only.
10. **Review loop:** publish the draft at an unlinked URL and run the `site-reviewer` agent with:
    - both URLs;
    - the project paths;
    - the section list;
    - any accepted exceptions.

    Fix everything it reports. Measure both pages yourself before trusting a finding, then send the same agent back with a numbered change list. Repeat until `GRADE: PASS`.

    Then **stop**: tell the developer the page passed, with its URL, and wait for them to name the next page.
11. **Swap in (on the user's go-ahead):**
    - copy Yoast SEO from the old front page;
    - rename the page "Home";
    - header/footer → `include/general`, old templates → draft;
    - `page_on_front` → the new page;
    - verify signed out.

    Tell the user how to roll back.
