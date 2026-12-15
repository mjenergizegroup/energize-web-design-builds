# Example practice: reference build

A finished homepage from a real Energize build, anonymized: the practice, doctors, addresses, phone numbers and reviews are placeholders. Start new practices from these files.

- `index.html`: the homepage, with every section in the kit, the motion scripts (reveal, count-up, hero slider + Ken Burns, mobile menu, reviews clamp, Cherry panel) and the mobile CTA bar.
- `design-system.html`: the design system page, including the Elementor Global Colors/Fonts mapping table.
- `assets/css/example.css`: tokens, components, motion and the **WordPress theme guard** block (keep it).

Images aren't included (`assets/img/*` paths will 404).

To adapt for a new practice:
1. Swap the `:root` tokens (colors and fonts) for the new brand.
2. Rewrite the copy from the new spec doc.
3. Drop the sections that don't apply (e.g. no membership plan means no announcement bar or plan card; no financing partner means no Cherry widget).

Keep:
- the section rhythm and white space;
- the motion;
- the Energize footer legal bar;
- the theme guard.

## elementor/ (Phase 2)
- `site-custom.css`: the Site Settings → Custom CSS that shipped with the Elementor v4 homepage (passed review on round 5).
- `site-behaviors.js`: the Elementor → Custom Code script (slider, reviews, map, count-up, sticky header, menu, Cherry, reveals).

Both target Global Class names (`hero-slider`, `review-body`, `loc-card`, …) and semantic element ids (`s-site-top`, `s-cherry`, …). Rename them to match if a new build uses different ids.
