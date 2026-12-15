// Service pages for Elementor v4 (Novamira). Needs nm-browser-helpers.js loaded first (same WP admin tab).
// servicePage(spec)      -> array of section trees for a service page's own Post Content (the section kit)
// serviceTemplate(home)  -> array of section trees for the shared Theme Builder "Single Page" template
//                           (hero with dynamic title/excerpt/featured image, Post Content, shared bottom sections cloned from the homepage)
// buildServicePage(id, spec) -> wipes the page's content and inserts servicePage(spec), section by section
// Every element id is prefixed "svc-" so it never collides with the template's or the homepage's ids.

window.str = v => ({ $$type: 'string', value: v });
['step', 'cost-card', 'approach-item', 'svc-row'].forEach(c => PADDED.add(c));   // kit classes that set their own padding
const svcEyebrow = (id, text) => para(id, ['eyebrow'], text);
const svcBtnRow = (id, kids, st) => box(id, ['btn-row'], kids, st || [{ gap: px(1.5, 'rem') }]);

window.SVC = {
  // 1. What it is: split, photo left, copy right (ivory band)
  what: s => section('svc-what', ['section-pad', 'bg-ivory'], [
    div('svc-what-grid', ['split'], [
      div('svc-what-media', ['frame'], [img('svc-what-img', ['cover-img'], s.photo, [{ 'object-position': OP(50, s.photoY ?? 30) }])],
        [{ 'aspect-ratio': str('5/6') }]),
      div('svc-what-copy', [], [
        svcEyebrow('svc-what-eyebrow', s.eyebrow),
        hd('svc-what-heading', ['heading-2'], s.heading),
        para('svc-what-lead', ['lead'], s.lead),
        ...(s.body ? [para('svc-what-body', ['body-text'], s.body, [{ color: C('muted') }])] : []),
        btn('svc-what-cta', ['btn-primary'], s.cta, s.ctaHref || '#contact'),   // ctaHref: e.g. tel: on Emergency
      ], [{ display: str('grid'), 'justify-items': str('start') }]),
    ], [{ 'align-items': str('center') }]),
  ]),

  // 7. Doctor's approach: navy spotlight (copy + list + quote, photo right), same build as the homepage spotlight
  approach: s => section('svc-approach-sec', ['section-pad'], [
    div('svc-approach', ['bg-navy'], [
      div('svc-approach-copy', [], [
        svcEyebrow('svc-approach-eyebrow', s.eyebrow),
        hd('svc-approach-heading', ['heading-2', 'on-navy'], s.heading),
        para('svc-approach-text', ['body-text'], s.intro, [{ color: C('navy-copy') }]),
        div('svc-approach-list', [], s.points.map((p, i) => div('svc-approach-' + (i + 1), ['approach-item'], [
          para('svc-approach-' + (i + 1) + '-title', ['approach-title'], p.title),
          para('svc-approach-' + (i + 1) + '-text', ['card-text'], p.text, [{ color: C('navy-copy') }]),
        ])), [{ display: str('grid'), gap: S('s-3'), margin: d(S('s-4'), Z, Z, Z) }]),
        ...(s.quote ? [div('svc-approach-quote', [], [
          para('svc-approach-quote-text', [], '“' + s.quote + '”', [{ 'font-family': F('font-display'), 'font-weight': str('500'), 'font-size': px(1.6, 'rem'), color: C('white'), 'line-height': px(1.3, 'em'), 'font-style': str('italic'), margin: d(Z) }]),
          para('svc-approach-quote-name', ['eyebrow'], s.quoteBy, [{ 'letter-spacing': px(.2, 'em'), 'line-height': px(2, 'em'), padding: d(Z), margin: d(px(9), Z, Z, Z) }]),
        ], [{ margin: d(S('s-4'), Z, S('s-4'), Z), 'border-width': bw(Z, Z, Z, px(1)), 'border-style': str('solid'), 'border-color': C('powder'), padding: d(Z, Z, Z, S('s-3')) }])] : []),
        svcBtnRow('svc-approach-actions', [btn('svc-approach-cta', ['btn-light'], s.cta, '#contact', [{}, { mobile: { width: px(100, '%') } }])],
          s.quote ? null : [{ gap: px(1.5, 'rem'), margin: d(S('s-4'), Z, Z, Z) }]),   // the quote's margins space it otherwise
      ], [{ padding: d(CU('clamp(2.5rem, 6vw, 5.5rem)')) }, { mobile: { padding: d(px(2.75, 'rem'), px(1.5, 'rem')) } }]),
      div('svc-approach-media', ['frame'], [
        // absolute on desktop (fills the copy's height); in flow on tablet/phone so the photo shows at its natural height
        img('svc-approach-img', ['cover-img'], s.photo, [{ 'object-position': OP(50, s.photoY ?? 25), position: str('absolute'), 'inset-block-start': Z, 'inset-inline-start': Z },
          { tablet: { position: str('static'), height: AUTO } }]),
      ], [{ 'min-height': px(520), 'border-radius': Z }, { tablet: { 'min-height': px(360), order: { $$type: 'number', value: -1 } } }]),
    ], [{ overflow: str('hidden'), 'border-radius': S('r-lg'), display: str('grid'), 'grid-template-columns': str('minmax(0, 1fr) minmax(0, 1.1fr)') }, { tablet: { 'grid-template-columns': str('minmax(0, 1fr)') } }]),
  ]),

  // 2. Benefits: grid of 3–4 cards with outline icons
  benefits: s => section('svc-benefits', ['section-pad'], [
    div('svc-benefits-head', ['section-head'], [svcEyebrow('svc-benefits-eyebrow', s.eyebrow), hd('svc-benefits-heading', ['heading-2'], s.heading, 'h2', [{ margin: d(Z) }])]),
    div('svc-benefits-grid', [s.items.length === 3 ? 'grid-3' : 'grid-4'], s.items.map((b, i) => div('svc-benefit-' + (i + 1), ['card'], [
      div('svc-benefit-' + (i + 1) + '-chip', ['icon-chip'], [svg('svc-benefit-' + (i + 1) + '-icon', [], ICON[b.icon])]),
      hd('svc-benefit-' + (i + 1) + '-title', ['heading-3'], b.title, 'h3', [{ margin: d(Z, Z, S('s-2'), Z) }]),
      para('svc-benefit-' + (i + 1) + '-text', ['card-text'], b.text),
    ]))),
  ]),

  // 3. How it works: numbered steps on a sky band
  steps: s => section('svc-how', ['section-pad', 'bg-sky'], [
    div('svc-how-head', ['section-head'], [svcEyebrow('svc-how-eyebrow', s.eyebrow), hd('svc-how-heading', ['heading-2'], s.heading, 'h2', [{ margin: d(Z) }])]),
    div('svc-steps', ['step-grid'], s.items.map((st, i) => div('svc-step-' + (i + 1), ['step'], [
      // no step numbers (client, Nov 2026: "remove the numbers anywhere"); the powder top rule marks each step
      hd('svc-step-' + (i + 1) + '-title', ['heading-4'], st.title, 'h3'),
      para('svc-step-' + (i + 1) + '-text', ['card-text'], st.text),
    ])), s.items.length === 3   // step-grid is 4 across (2 on tablet); 3 steps fill one row down to tablet, so none sits alone.
      // The class's tablet variant beats a local desktop value, so tablet is repeated here.
      ? [{ 'grid-template-columns': str('repeat(3, minmax(0, 1fr))') }, { tablet: { 'grid-template-columns': str('repeat(3, minmax(0, 1fr))') }, mobile: { 'grid-template-columns': str('minmax(0, 1fr)') } }] : undefined),
  ]),

  // 4. Results: a clone of the homepage gallery (its cards carry local styles), keeping only the cases whose
  // photo the spec lists. Needs window.HOME (the front page's parsed _elementor_data). Ids stay the homepage's:
  // safe, because the gallery isn't in the service template. Two cases -> grid-2 so they don't sit in half a row.
  results: s => {
    const g = cloneHome(HOME, ['gallery'])[0], find = (e, id) => e.id === id ? e : (e.elements || []).map(c => find(c, id)).find(Boolean);
    const srcs = e => JSON.stringify(e).match(/"image-attachment-id","value":\d+/g).map(m => +m.split(':').pop());
    const want = s.items.map(c => M[c.photo].id);
    const grid = find(g, 'gallery-grid');
    grid.elements = grid.elements.filter(c => srcs(c).some(id => want.includes(id)));
    // the homepage zeroes the section's top padding (it follows another section); a service page needs the kit's
    const pad = g.styles['s-gallery'].variants[0].props.padding.value; pad['block-start'] = pad['block-end'];
    if (grid.elements.length === 2) {   // a narrower centered block (head + cards) at roughly the homepage card size
      grid.settings.classes.value = grid.settings.classes.value.map(c => c === G['grid-4'] ? G['grid-2'] : c);
      const inner = find(g, 'gallery-in');
      inner.styles = L('gallery-in', { 'max-width': px(880), margin: d(Z, AUTO, Z, AUTO) });
      inner.settings.classes.value.push('s-gallery-in');
    }
    find(g, 'gallery-head-eyebrow').settings.paragraph.value = s.eyebrow;
    find(g, 'gallery-head-heading').settings.title.value = s.heading;
    find(g, 'gallery-link').settings.link.value.destination.value = '/#gallery';   // the homepage's own anchor
    return g;
  },

  // 5. Cost & financing: one ivory card, heading left, copy + Cherry/membership links right
  cost: s => section('svc-cost-sec', ['section-pad'], [
    div('svc-cost', ['cost-card', 'bg-ivory'], [
      div('svc-cost-head', [], [svcEyebrow('svc-cost-eyebrow', s.eyebrow), hd('svc-cost-heading', ['heading-2'], s.heading, 'h2', [{ margin: d(Z) }])]),
      div('svc-cost-copy', [], [
        para('svc-cost-text', ['body-text'], s.text, [{ color: C('muted') }]),
        svcBtnRow('svc-cost-actions', [btn('svc-cost-cherry', ['btn-outline'], 'Pay over time with Cherry', '#cherry-apply'), btn('svc-cost-plan', ['link-arrow'], 'See the membership plan', '/membership/')],
          [{ gap: px(1.5, 'rem'), margin: d(S('s-3'), Z, Z, Z) }]),
      ]),
    ]),
  ]),

  // 6. FAQs: sticky head left, accordion right (open/close in site-behaviors.js)
  faq: s => section('svc-faq', ['section-pad'], [
    div('svc-faq-grid', ['faq-wrap'], [
      div('svc-faq-head', ['section-head', 'faq-head'], [
        svcEyebrow('svc-faq-eyebrow', s.eyebrow),
        hd('svc-faq-heading', ['heading-2'], s.heading),
        para('svc-faq-text', ['body-text'], "Don't see yours? Call us and we'll talk it through.", [{ color: C('muted') }]),
        btn('svc-faq-call', ['link-arrow'], s.phone, 'tel:' + s.tel),
      ]),
      div('svc-faq-list', ['faq-list'], [
        ...s.items.map((f, i) => div('svc-faq-' + (i + 1), ['faq'], [
          hd('svc-faq-' + (i + 1) + '-q', ['faq-q'], f.q, 'h3'),
          para('svc-faq-' + (i + 1) + '-a', ['faq-a', 'body-text'], f.a, [{ color: C('muted'), margin: d(Z) }]),
        ])),
        ...(s.note ? [para('svc-faq-note', ['text-small'], s.note, [{ color: C('muted'), 'font-size': px(.75, 'rem'), margin: d(S('s-3'), Z, Z, Z) }])] : []),
      ]),
    ]),
  ], [{ padding: d(Z, Z, S('section-y'), Z) }]),   // follows the cost band, so no top padding
};

// Kit order on the page (Mark, Nov 2026): 1 what -> 7 approach -> 2 benefits -> 3 steps -> 4 results -> 5 cost -> 6 faq.
// A section is skipped when the spec leaves it out.
window.servicePage = spec => ['what', 'approach', 'benefits', 'steps', 'results', 'cost', 'faq'].filter(k => spec[k]).map(k => SVC[k](spec[k]));

window.buildServicePage = async (postId, spec) => {
  window.PID = postId;
  await php(`update_post_meta(${postId}, '_elementor_data', '[]'); update_post_meta(${postId}, '_elementor_edit_mode', 'builder'); update_post_meta(${postId}, '_elementor_version', ELEMENTOR_VERSION); return 1;`);
  const out = [];
  for (const tree of servicePage(spec)) out.push(await add(tree));
  await php(`\\Elementor\\Plugin::$instance->files_manager->clear_cache(); return 1;`);
  return out;
};

// Any page from a list of top-level trees (Contact/About/Membership/Gallery… build.js files return these).
window.buildPage = async (postId, trees) => {
  window.PID = postId;
  await php(`update_post_meta(${postId}, '_elementor_data', '[]'); update_post_meta(${postId}, '_elementor_edit_mode', 'builder'); update_post_meta(${postId}, '_elementor_version', ELEMENTOR_VERSION); return 1;`);
  const out = [];
  for (const tree of trees) out.push(await add(tree));
  await php(`\\Elementor\\Plugin::$instance->files_manager->clear_cache(); return 1;`);
  return out;
};

// ---- Shared template ----
// Clone homepage sections as-is (same ids/styles), e.g. reviews, membership, contact, locations.
window.cloneHome = (home, ids) => ids.map(id => JSON.parse(JSON.stringify(home.find(e => e.id === id))));

window.serviceTemplate = home => [
  div('svc-hero', [], [div('svc-hero-in', ['wrap'], [
    div('svc-hero-grid', ['svc-hero-grid'], [
      div('svc-hero-copy', [], [
        box('svc-crumbs', ['crumbs'], [
          para('svc-crumb-home', ['crumb'], 'Home', null, { link: lnk('/') }),
          para('svc-crumb-sep-1', ['crumb'], '/', [{ color: C('powder') }]),
          para('svc-crumb-services', ['crumb'], 'Services', null, { link: lnk('/services/') }),
          para('svc-crumb-sep-2', ['crumb'], '/', [{ color: C('powder') }]),
          para('svc-crumb-current', ['crumb'], 'Service', [{ color: C('powder') }]),   // dynamic: post-title
        ]),
        hd('svc-title', [], 'Service title', 'h1', [{ 'font-family': F('font-display'), 'font-weight': str('500'), 'font-size': S('fs-h1'), 'line-height': px(1.04, 'em'), 'letter-spacing': px(-.01, 'em'), color: C('navy'), margin: d(Z, Z, S('s-3'), Z) }]),   // dynamic: post-title
        para('svc-intro', ['lead'], 'Service intro', [{ 'max-width': px(520), margin: d(Z, Z, S('s-4'), Z) }]),   // dynamic: post-excerpt
        svcBtnRow('svc-hero-actions', [
          btn('svc-hero-cta', ['btn-primary'], 'Schedule a Consultation', '#contact', [{}, { mobile: { width: px(100, '%') } }]),
          btn('svc-hero-call', ['link-arrow'], 'Call Our Offices', '#call-office'),   // opens the office chooser (site-behaviors.js)
        ], [{ gap: px(1.5, 'rem') }]),
        // one paragraph so the text wraps under the stars like the HTML; the star <span> is coloured in site-custom.css
        para('svc-proof', ['text-small'], '<span>★★★★★</span> 900+ five-star Google reviews across both locations',
          [{ color: C('muted'), 'font-size': px(.85, 'rem'), margin: d(S('s-4'), Z, Z, Z), padding: d(S('s-3'), Z, Z, Z), 'border-width': bw(px(1), Z, Z, Z), 'border-style': str('solid'), 'border-color': C('line') }]),
      ]),
      div('svc-hero-media', ['frame'], [img('svc-hero-img', ['cover-img'], window.HERO_PLACEHOLDER, [{ 'object-position': OP(50, 40) }])],   // dynamic: featured image
        [{ 'aspect-ratio': str('4/5'), 'max-height': px(640), width: px(100, '%') }, { tablet: { 'aspect-ratio': str('4/3'), 'max-height': CU('none') } }]),
    ]),
  ])], [{ padding: d(CU('clamp(3rem, 6vw, 5rem)'), Z, S('section-y'), Z) }], { tag: 'section', _cssid: 'svc-hero' }),
  // Post Content: the page's own sections render here. v3 widget (no atomic equivalent) inside an atomic wrapper.
  div('svc-content', [], [{ id: 'svc-post-content', elType: 'widget', widgetType: 'theme-post-content', settings: {} }]),
  ...cloneHome(home, ['reviews']),
  SVC.cta(),   // replaces the homepage's membership + navy contact sections on service pages (client, Nov 2026)
  ...cloneHome(home, ['locations']),
];

// Dynamic bindings for the template's hero (apply after the template content is saved)
window.SVC_DYNAMIC = [
  ['post-title', 'svc-crumb-current', 'paragraph'],
  ['post-title', 'svc-title', 'title'],
  ['post-excerpt', 'svc-intro', 'paragraph'],
];

// Rebuild the whole template: content, the three text bindings, then the featured image.
// apply-dynamic-tag refuses e-image ("image" is structural), so the tag is written straight into image.value.src.
window.buildServiceTemplate = async (tplId, home) => {
  window.PID = tplId;
  await php(`update_post_meta(${tplId}, '_elementor_data', '[]'); return 1;`);
  const out = [];
  for (const t of serviceTemplate(home)) out.push(await add(t));
  for (const [tag, el, setting] of SVC_DYNAMIC) {
    const r = await run('novamira/elementor-apply-dynamic-tag', { tag_name: tag, post_id: tplId, element_id: el, setting_name: setting });
    out.push(el + ': ' + (r[1]?.success ? 'ok' : JSON.stringify(r[1]).slice(0, 200)));
  }
  out.push('svc-hero-img: ' + await patchEl(tplId, 'svc-hero-img', "$e['settings']['image']['value']['src'] = ['$$type' => 'dynamic', 'value' => ['name' => 'post-featured-image', 'group' => 'post', 'settings' => []]];"));
  return out;
};

// Edit one element's saved data in PHP ($e is the element array). Clears Elementor's CSS cache.
window.patchEl = async (postId, elId, phpBody) => php(`$d = json_decode(get_post_meta(${postId}, '_elementor_data', true), true);
$f = function (&$els) use (&$f) { foreach ($els as &$e) { if ($e['id'] === '${elId}') { ${phpBody} return true; } if (!empty($e['elements']) && $f($e['elements'])) return true; } return false; };
$ok = $f($d); update_post_meta(${postId}, '_elementor_data', wp_slash(wp_json_encode($d))); \\Elementor\\Plugin::$instance->files_manager->clear_cache(); return $ok;`);

// execute-php wrapper: returns return_value or throws
window.php = async code => { const r = await run('novamira/execute-php', { code }); if (!r[1]?.success) throw new Error(JSON.stringify(r[1]).slice(0, 800)); return r[1].return_value; };

// ---- Global classes the kit + template need (run once per site, after the homepage classes exist) ----
// Skips labels that already exist. Afterwards: refresh(), then prioritize(['faq-head', 'faq-a']) so they beat section-head / body-text.
window.createServiceClasses = async () => {
  const col = c => ({ $$type: 'color', value: c });
  const top1 = c => ({ 'border-width': bw(px(1), Z, Z, Z), 'border-style': str('solid'), 'border-color': c });
  const one = s => ({ 'grid-template-columns': str(s) });
  const defs = [
    ['svc-hero-grid', { display: str('grid'), 'grid-template-columns': str('minmax(0, 1.05fr) minmax(0, .95fr)'), gap: CU('clamp(2rem, 6vw, 6rem)'), 'align-items': str('center') }, { tablet: one('minmax(0, 1fr)') }],
    ['crumbs', { display: str('flex'), 'flex-wrap': str('wrap'), gap: px(.6, 'rem'), 'align-items': str('center'), margin: d(Z, Z, S('s-4'), Z) }],
    ['crumb', { 'font-family': F('font-body'), 'font-weight': str('600'), 'font-size': S('fs-eyebrow'), 'line-height': px(1, 'em'), 'letter-spacing': px(.2, 'em'), 'text-transform': str('uppercase'), color: C('muted'), margin: d(Z), 'text-decoration': str('none') }],
    ['step-grid', { display: str('grid'), 'grid-template-columns': str('repeat(4, minmax(0, 1fr))'), gap: S('s-4') }, { tablet: one('repeat(2, minmax(0, 1fr))'), mobile: Object.assign(one('minmax(0, 1fr)'), { gap: S('s-3') }) }],
    ['step', Object.assign(top1(C('powder')), { padding: d(S('s-3'), Z, Z, Z) })],
    ['step-num', { 'font-family': F('font-display'), 'font-weight': str('500'), 'font-size': px(2.6, 'rem'), 'line-height': px(1, 'em'), color: C('powder'), margin: d(Z, Z, S('s-3'), Z) }],
    ['cost-card', { 'border-radius': S('r-lg'), padding: d(CU('clamp(2rem, 5vw, 4rem)')), display: str('grid'), 'grid-template-columns': str('minmax(0, 1fr) minmax(0, 1.15fr)'), gap: CU('clamp(1.5rem, 5vw, 5rem)'), 'align-items': str('center') }, { tablet: one('minmax(0, 1fr)') }],
    ['faq-wrap', { display: str('grid'), 'grid-template-columns': str('minmax(0, .8fr) minmax(0, 1.2fr)'), gap: CU('clamp(2rem, 6vw, 6rem)'), 'align-items': str('start') }, { tablet: one('minmax(0, 1fr)') }],
    // margin repeated per breakpoint: section-head's own tablet/mobile margins print later and would win otherwise
    ['faq-head', { position: str('sticky'), 'inset-block-start': px(130), margin: d(Z) }, { tablet: { position: str('static'), margin: d(Z) }, mobile: { margin: d(Z) } }],
    ['faq-list', top1(C('line'))],
    ['faq', { 'border-width': bw(Z, Z, px(1), Z), 'border-style': str('solid'), 'border-color': C('line') }],
    // min-height = the 28px "+" circle plus padding, so one-line questions are as tall as the HTML's <summary>
    ['faq-q', { 'font-family': F('font-display'), 'font-weight': str('500'), 'font-size': px(1.4, 'rem'), 'line-height': px(1.25, 'em'), color: C('navy'), padding: d(px(1.4, 'rem'), px(44), px(1.4, 'rem'), Z), margin: d(Z), cursor: str('pointer'), position: str('relative'), display: str('flex'), 'align-items': str('center'), 'min-height': CU('calc(28px + 2.8rem)') }, { mobile: { 'font-size': px(1.2, 'rem') } }],
    ['faq-a', { padding: d(Z, px(3, 'rem'), px(1.5, 'rem'), Z), display: str('none') }, { mobile: { padding: d(Z, Z, px(1.5, 'rem'), Z) } }],
    ['approach-item', Object.assign(top1(col('rgba(255,255,255,0.15)')), { padding: d(S('s-3'), Z, Z, Z) })],
    ['approach-title', { 'font-family': F('font-display'), 'font-weight': str('500'), 'font-size': px(1.35, 'rem'), 'line-height': px(1.2, 'em'), color: C('white'), margin: d(Z, Z, px(.35, 'rem'), Z) }],
  ];
  const out = [];
  for (const [label, styles, bps] of defs) {
    if (G[label]) { out.push(label + ': exists'); continue; }
    const variants = Object.entries(bps || {}).map(([breakpoint, s]) => ({ meta: { breakpoint, state: null }, styles: s }));
    const r = await run('novamira/elementor-create-global-class', { label, styles, variants });
    out.push(label + ': ' + (r[1]?.success ? 'ok' : JSON.stringify(r[1]).slice(0, 200)));
  }
  await refresh();
  await prioritize(['faq-head', 'faq-a']);
  return out;
};

// Outline SVG icons for benefit cards: writes the files + attachments with execute-php (REST blocks SVG uploads).
// icons = { 'icon-eye': '<path …/>' }; returns { name: attachmentId } and sets window.ICON.
window.uploadIcons = async icons => {
  const wrap = v => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">' + v + '</svg>';
  const b64 = btoa(JSON.stringify(Object.fromEntries(Object.entries(icons).map(([k, v]) => [k, wrap(v)]))));
  window.ICON = Object.assign(window.ICON || {}, await php(`$icons = json_decode(base64_decode('${b64}'), true); $up = wp_upload_dir(); $out = [];
foreach ($icons as $name => $svg) { $ex = get_posts(['post_type' => 'attachment', 'name' => $name, 'numberposts' => 1, 'post_status' => 'any']);
  if ($ex) { $out[$name] = $ex[0]->ID; continue; }
  $file = $up['path'] . '/' . $name . '.svg'; file_put_contents($file, $svg);
  $out[$name] = wp_insert_attachment(['post_mime_type' => 'image/svg+xml', 'post_title' => $name, 'post_name' => $name, 'post_status' => 'inherit'], $file); }
return $out;`));
  return window.ICON;
};

// ---- Services hub (/services/): the same template hero, then a jump bar and one section per group of service rows ----
// spec = { groups: [{ id, eyebrow, heading, intro, bg: 'bg-ivory'|'bg-sky'|'', items: [{ slug, title, text, icon }] }] }
// Each row is an e-div-block link (renders <a>); hovers live in site-custom.css (.svc-row:hover …).
window.SVC.hubNav = s => section('hub-nav-sec', [], [
  box('hub-nav', ['hub-nav'], s.groups.map(g => btn('hub-pill-' + g.id, ['hub-pill'], g.eyebrow, '#' + g.id))),
], [{ padding: d(Z, Z, S('s-5'), Z), margin: d(CU('calc(var(--s-3) - var(--section-y))'), Z, Z, Z) }]);   // tucked up under the template hero's bottom padding
window.SVC.group = g => section(g.id, ['section-pad', ...(g.bg ? [g.bg] : [])], [
  div(g.id + '-grid', ['svc-group'], [
    div(g.id + '-head', ['svc-group-head'], [
      svcEyebrow(g.id + '-eyebrow', g.eyebrow),
      hd(g.id + '-heading', ['heading-2'], g.heading, 'h2', [{ margin: d(Z, Z, S('s-3'), Z) }]),
      para(g.id + '-intro', ['body-text'], g.intro, [{ color: C('muted'), margin: d(Z), 'max-width': px(420) }]),
    ]),
    // ponytail: rows are divs, not ul > li — e-div-block rejects tag 'ul'/'li' (the add fails), so list semantics are lost
    div(g.id + '-list', ['svc-list'], g.items.map((it, i) => div(g.id + '-row-' + (i + 1), ['svc-row'], [
      div(g.id + '-row-' + (i + 1) + '-chip', ['icon-chip'], [svg(g.id + '-row-' + (i + 1) + '-icon', [], ICON[it.icon])]),
      div(g.id + '-row-' + (i + 1) + '-copy', [], [
        hd(g.id + '-row-' + (i + 1) + '-title', ['svc-row-title'], it.title, 'h3'),
        para(g.id + '-row-' + (i + 1) + '-text', ['svc-row-text'], it.text),
      ]),
      div(g.id + '-row-' + (i + 1) + '-go', ['svc-go'], [svg(g.id + '-row-' + (i + 1) + '-arrow', [], ICON['icon-arrow-right'])]),
    ], undefined, { link: lnk('/services/' + it.slug + '/') }))),
  ]),
]);
// Closing call to action for service pages: wide photo of all three doctors, heading left, copy + buttons right.
// window.REQUEST_URL = where "Request an Appointment" goes (the GHL form until the Contact page exists).
window.SVC.cta = () => section('contact', ['section-pad', 'bg-ivory'], [
  div('cta-media', ['frame'], [img('cta-img', ['cover-img'], 'hero-doctors-scrubs.jpg', [{ 'object-position': OP(50, 28) }])],
    [{ 'aspect-ratio': str('21/8'), width: px(100, '%') }, { tablet: { 'aspect-ratio': str('16/9') }, mobile: { 'aspect-ratio': str('4/3') } }]),
  div('cta-body', [], [
    div('cta-copy', [], [
      svcEyebrow('cta-eyebrow', 'New patients welcome'),
      hd('cta-heading', ['heading-2'], 'Ready to meet your <em>new dental family?</em>', 'h2', [{ margin: d(Z) }]),
    ]),
    div('cta-side', [], [
      para('cta-text', ['body-text'], 'New patients are always welcome. Call the office closest to you, or request an appointment and we’ll reach out to confirm a time.', [{ color: C('muted'), margin: d(Z, Z, S('s-4'), Z) }]),
      svcBtnRow('cta-actions', [
        btn('cta-request', ['btn-primary'], 'Request an Appointment', window.REQUEST_URL || '#contact', [{}, { mobile: { width: px(100, '%') } }]),
        btn('cta-call', ['link-arrow'], 'Call Our Offices', '#call-office'),
      ]),
    ]),
  ], [{ display: str('grid'), 'grid-template-columns': str('minmax(0, 1fr) minmax(0, 1fr)'), gap: px(4, 'rem'), 'align-items': str('end'), margin: d(S('s-5'), Z, Z, Z) }, { tablet: { 'grid-template-columns': str('minmax(0, 1fr)'), gap: px(1.5, 'rem') } }]),   // local styles reject clamp() for gap
]);

window.hubPage = spec => [SVC.hubNav(spec), ...spec.groups.map(SVC.group)];
window.buildHubPage = async (postId, spec) => {
  window.PID = postId;
  await php(`update_post_meta(${postId}, '_elementor_data', '[]'); update_post_meta(${postId}, '_elementor_edit_mode', 'builder'); update_post_meta(${postId}, '_elementor_version', ELEMENTOR_VERSION); return 1;`);
  const out = [];
  for (const tree of hubPage(spec)) out.push(await add(tree));
  await php(`\\Elementor\\Plugin::$instance->files_manager->clear_cache(); return 1;`);
  return out;
};
// Hub classes: once per site (same pattern as createServiceClasses)
window.createHubClasses = async () => {
  const one = s => ({ 'grid-template-columns': str(s) });
  const line = sides => ({ 'border-width': bw(...sides), 'border-style': str('solid'), 'border-color': C('line') });
  const defs = [
    ['hub-nav', { display: str('flex'), 'flex-wrap': str('wrap'), gap: px(.6, 'rem') }],
    ['hub-pill', Object.assign(line([px(1), px(1), px(1), px(1)]), { padding: d(px(.55, 'rem'), px(1.1, 'rem')), 'border-radius': S('r-pill'), 'font-family': F('font-body'), 'font-size': px(.9, 'rem'), 'font-weight': str('400'), color: C('navy'), background: bg('white'), 'text-decoration': str('none') }), { mobile: { 'font-size': px(.85, 'rem') } }],
    ['svc-group', { display: str('grid'), 'grid-template-columns': str('minmax(0, .8fr) minmax(0, 1.2fr)'), gap: CU('clamp(2rem, 6vw, 6rem)'), 'align-items': str('start') }, { tablet: one('minmax(0, 1fr)') }],
    ['svc-group-head', { position: str('sticky'), 'inset-block-start': px(130) }, { tablet: { position: str('static') } }],
    ['svc-list', line([px(1), Z, Z, Z])],
    ['svc-row', Object.assign(line([Z, Z, px(1), Z]), { display: str('grid'), 'grid-template-columns': str('56px minmax(0, 1fr) 40px'), gap: px(1.25, 'rem'), 'align-items': str('center'), padding: d(px(1.4, 'rem'), px(.75, 'rem')), margin: d(Z, px(-.75, 'rem')), width: AUTO, color: C('navy'), 'border-radius': S('r-sm'), 'text-decoration': str('none') }),   // width auto: the negative margins bleed it past the list like the HTML
      { mobile: { 'grid-template-columns': str('44px minmax(0, 1fr) 32px'), gap: px(.9, 'rem'), padding: d(px(1.15, 'rem'), px(.5, 'rem')), margin: d(Z, px(-.5, 'rem')) } }],
    ['svc-row-title', { 'font-family': F('font-display'), 'font-weight': str('500'), 'font-size': px(1.45, 'rem'), 'line-height': px(1.2, 'em'), 'letter-spacing': px(-.01, 'em'), color: C('navy'), margin: d(Z, Z, px(.25, 'rem'), Z) }, { mobile: { 'font-size': px(1.2, 'rem') } }],
    ['svc-row-text', { 'font-size': px(.95, 'rem'), color: C('muted'), margin: d(Z) }],
    ['svc-go', Object.assign(line([px(1), px(1), px(1), px(1)]), { width: px(40), height: px(40), 'border-radius': px(50, '%'), display: str('flex'), 'align-items': str('center'), 'justify-content': str('center'), color: C('navy') }), { mobile: { width: px(32), height: px(32) } }],
  ];
  const out = [];
  for (const [label, styles, bps] of defs) {
    if (G[label]) { out.push(label + ': exists'); continue; }
    const variants = Object.entries(bps || {}).map(([breakpoint, s]) => ({ meta: { breakpoint, state: null }, styles: s }));
    const r = await run('novamira/elementor-create-global-class', { label, styles, variants });
    out.push(label + ': ' + (r[1]?.success ? 'ok' : JSON.stringify(r[1]).slice(0, 200)));
  }
  await refresh();
  return out;
};
