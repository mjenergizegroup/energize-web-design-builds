// Novamira + Elementor v4 helpers for the in-app browser.
// Paste the whole file into mcp__Claude_Browser__javascript_tool in a signed-in WP ADMIN tab (same origin, cookie + nonce).
// Everything lands on window, so later calls can use it. A page reload wipes it: paste again.
// Set window.PID (the page id) and window.CORS ('http://localhost:4400') before using add/pushCss/pushJs.

window.N = await (await fetch('/wp-admin/admin-ajax.php?action=rest-nonce')).text();
const enc = (o, p) => Object.entries(o).flatMap(([k, v]) => { const key = p ? p + '[' + k + ']' : k; return (v && typeof v === 'object') ? enc(v, key) : [encodeURIComponent(key) + '=' + encodeURIComponent(v === true ? 1 : v === false ? 0 : v)]; });
const AB = '/wp-json/wp-abilities/v1/abilities/';

// The Abilities REST API picks the HTTP method from each ability's annotations:
//   read-only -> GET (input as PHP-style query: input[a][b]=…)
//   most writes -> POST (JSON body)   e.g. add/edit-element, create/edit/DELETE-global-class, execute-php, edit-template
//   some destructive -> DELETE (input ONLY as query string; a JSON body is ignored)
//                      e.g. delete-element, set-content, set-template-conditions
// call() tries POST and falls back to DELETE on a 405. Always check the result: some failures still return 200.
window.rg = async (name, input) => { const r = await fetch(AB + name + '/run?' + (input ? enc({ input }).join('&') : ''), { headers: { 'X-WP-Nonce': N } }); return [r.status, await r.json().catch(() => null)]; };
window.run = async (name, input) => { const r = await fetch(AB + name + '/run', { method: 'POST', headers: { 'X-WP-Nonce': N, 'Content-Type': 'application/json' }, body: JSON.stringify({ input: input || {} }) }); return [r.status, await r.json().catch(() => null)]; };
window.del = async (name, input) => { const r = await fetch(AB + name + '/run?' + enc({ input }).join('&'), { method: 'DELETE', headers: { 'X-WP-Nonce': N } }); return [r.status, await r.json().catch(() => null)]; };
window.call = async (name, input) => { const r = await run(name, input); return r[0] === 405 ? del(name, input) : r; };
window.info = async name => (await fetch(AB + name, { headers: { 'X-WP-Nonce': N } })).json();

// Lookup maps: variables by label, global classes by label, media by filename (WP's "-rotated" suffix stripped)
window.refresh = async () => {
  window.V = Object.fromEntries((await rg('novamira/elementor-list-variables'))[1].variables.map(x => [x.label, x.id]));
  const cl = (await rg('novamira/elementor-list-global-classes'))[1].classes;
  const seen = {}; cl.forEach(c => (seen[c.label] = (seen[c.label] || 0) + 1));
  const dups = Object.keys(seen).filter(k => seen[k] > 1);
  if (dups.length) console.warn('DUPLICATE global classes (a delete failed?):', dups);
  window.G = Object.fromEntries(cl.map(x => [x.label, x.id]));
  const media = [];
  for (let p = 1, batch; (batch = await (await fetch('/wp-json/wp/v2/media?per_page=100&page=' + p + '&_fields=id,source_url', { headers: { 'X-WP-Nonce': N } })).json()).length; p++) { media.push(...batch); if (batch.length < 100) break; }
  window.M = Object.fromEntries(media.map(x => [x.source_url.split('/').pop().replace(/-rotated(?=\.)/, ''), { id: x.id, url: x.source_url }]));
  // icon map by name (icon-eye -> attachment id), rebuilt every refresh: a stale/empty ICON makes e-svg adds fail validation
  window.ICON = Object.assign(window.ICON || {}, Object.fromEntries(Object.entries(M).filter(([f]) => f.endsWith('.svg')).map(([f, v]) => [f.replace(/\.svg$/, ''), v.id])));
  return { vars: Object.keys(V).length, classes: Object.keys(G).length, media: Object.keys(M).length, dups };
};

// Style values. Variables render as CSS custom properties named by label (--navy, --fs-h2…).
window.C = n => ({ $$type: 'global-color-variable', value: V[n] });
window.S = n => ({ $$type: 'global-size-variable', value: V[n] });
window.F = n => ({ $$type: 'global-font-variable', value: V[n] });
window.px = (n, u) => ({ $$type: 'size', value: { size: n, unit: u || 'px' } });
window.CU = v => ({ $$type: 'size', value: { size: v, unit: 'custom' } });        // clamp()/calc()/min()
window.AUTO = { $$type: 'size', value: { size: '', unit: 'auto' } };
window.Z = px(0);
window.d = (t, r, b, l) => ({ $$type: 'dimensions', value: { 'block-start': t, 'inline-end': r ?? t, 'block-end': b ?? t, 'inline-start': l ?? r ?? t } });
window.bw = (t, r, b, l) => ({ $$type: 'border-width-v2', value: { 'block-start': t, 'inline-end': r, 'block-end': b, 'inline-start': l } });  // one-sided borders
window.bg = n => ({ $$type: 'background', value: { color: C(n) } });
window.RG = c => ({ $$type: 'background', value: { color: { $$type: 'color', value: c } } });
window.OP = (x, y) => ({ $$type: 'object-position', value: { x: px(x, '%'), y: px(y, '%') } });
window.TR = ms => [{ selection: { key: 'All properties', value: 'all' }, size: { size: ms, unit: 'ms' } }];

// Local styles: L(id, base, {tablet:{}, mobile:{}}, hoverProps). Anonymous elements get a random style id
// (two elements sharing "s-null" share one CSS class and clobber each other).
window.L = (id, base, bps, hover) => { const sid = 's-' + (id || 'x' + Math.random().toString(16).slice(2, 8));
  return { [sid]: { id: sid, type: 'class', label: 'local', variants: [{ meta: { breakpoint: 'desktop', state: null }, props: base }]
    .concat(Object.entries(bps || {}).filter(([, p]) => p).map(([bp, props]) => ({ meta: { breakpoint: bp, state: null }, props })))
    .concat(hover ? [{ meta: { breakpoint: 'desktop', state: 'hover' }, props: hover }] : []) } }; };
window.cls = (...names) => ({ $$type: 'classes', value: names.map(n => { if (!G[n]) throw new Error('no class ' + n); return G[n]; }) });

// Containers. Atomic containers ship with padding:10px (Elementor base CSS), so every container gets padding:0
// unless one of its classes (list them in PADDED) or its own styles set padding.
window.PADDED = new Set(['wrap', 'section-pad', 'card', 'review', 'plan-card', 'stat', 'stat-divider', 'why', 'check-item', 'ribbon', 'ba-caption']);
window.node = (elType, id, classes, kids, st, extra) => {
  const n = { id, elType, settings: Object.assign({ classes: cls(...classes) }, extra || {}), elements: kids || [] };
  const hasPad = classes.some(c => PADDED.has(c)) || (st && st[0] && 'padding' in st[0]);
  n.styles = L(id, Object.assign(hasPad ? {} : { padding: d(Z) }, st ? st[0] : {}), st && st[1], st && st[2]);
  return n; };
window.div = (id, classes, kids, st, extra) => node('e-div-block', id, classes, kids, st, extra);   // grid / blocks (default)
window.box = (id, classes, kids, st, extra) => node('e-flexbox', id, classes, kids, st, extra);     // only true one-axis rows
window.section = (id, classes, kids, st) => div(id, classes, [div(id + '-in', ['wrap'], kids)], st, { tag: 'section', _cssid: id });

// Widgets. Text gets typographic quotes/dashes so it matches what WordPress shows on the HTML preview.
// Only text between tags is touched: curling the quotes inside <a href="…"> breaks the link.
window.smart = t => typeof t !== 'string' ? t : t.split(/(<[^>]*>)/).map((p, i) => i % 2 ? p : p.replace(/(^|[\s(])"/g, '$1“').replace(/"/g, '”').replace(/(\w)'(\w)/g, '$1’$2').replace(/(^|\s)'/g, '$1‘').replace(/'/g, '’').replace(/ - /g, ' – ')).join('');
window.w = (type, id, classes, settings, st) => { for (const k of ['title', 'paragraph', 'text']) if (settings[k]) settings[k] = smart(settings[k]);
  return { id, elType: 'widget', widgetType: type, settings: Object.assign({ classes: cls(...classes) }, settings), ...(st ? { styles: L(id, ...st) } : {}) }; };
window.lnk = (href, blank) => ({ $$type: 'link', value: { destination: { $$type: 'url', value: href }, isTargetBlank: { $$type: 'boolean', value: blank ?? (/^https?:/.test(href) && !href.includes(location.host)) } } });
window.hd = (id, classes, title, tag, st) => w('e-heading', id, classes, { title, tag: tag || 'h2' }, st);
window.para = (id, classes, text, st, extra) => w('e-paragraph', id, classes, Object.assign({ paragraph: text }, extra || {}), st);   // extra {tag:'span'} for inline
window.btn = (id, classes, text, href, st, extra) => w('e-button', id, classes, Object.assign({ text, link: lnk(href) }, extra || {}), st);
window.img = (id, classes, file, st) => { if (!M[file]) throw new Error('no media ' + file); return w('e-image', id, classes, { image: { $$type: 'image', value: { src: { $$type: 'image-src', value: { id: { $$type: 'image-attachment-id', value: M[file].id }, url: null } }, size: { $$type: 'string', value: 'full' } } } }, st); };
window.svg = (id, classes, mediaId) => w('e-svg', id, classes, { svg: { $$type: 'svg-src', value: { id: { $$type: 'image-attachment-id', value: mediaId }, url: null } } });

// Fix values the validator rejects: grid-column/row take strings; two-value gaps use layout-direction; justify-self isn't a prop.
const fixProps = p => { for (const k of Object.keys(p)) { const v = p[k];
  if ((k === 'grid-column' || k === 'grid-row') && v && v.$$type === 'span') p[k] = 'span ' + String(v.value).replace(/^span\s*/, '');   // saved data already reads "span 2"; don't double it
  if (k === 'gap' && typeof v?.value?.size === 'string' && /\s/.test(v.value.size)) { const [r, c] = v.value.size.split(' '); const sz = s => px(parseFloat(s), s.replace(/[\d.]/g, '')); p[k] = { $$type: 'layout-direction', value: { row: sz(r), column: sz(c) } }; }
  if (k === 'justify-self') { delete p[k]; p['align-self'] = p['align-self'] || 'start'; } } };
window.sanitize = n => { if (n.styles) Object.values(n.styles).forEach(s => s.variants.forEach(v => fixProps(v.props))); (n.elements || []).forEach(sanitize); return n; };
window.find = (n, id) => n.id === id ? n : (n.elements || []).reduce((a, c) => a || find(c, id), null);
window.walk = (n, f) => { f(n); (n.elements || []).forEach(c => walk(c, f)); return n; };

// Insert one top-level section (set-content needs DELETE + query string, so build section by section instead).
window.add = async (tree, position) => { const r = await run('novamira/elementor-add-element', Object.assign({ post_id: PID, parent_id: null, tree: sanitize(tree) }, position != null ? { position } : {}));
  return tree.id + ': ' + (r[1]?.success ? 'ok' + (r[1].not_persisted ? ' NOT PERSISTED ' + JSON.stringify(r[1].not_persisted.fields) : '') : JSON.stringify(r[1]).slice(0, 700)); };

// Site CSS -> Kit custom_css. wp_slash() is required: update_post_meta unslashes, which strips CSS escapes like "\2192".
window.pushCss = async (file = 'site-custom.css') => { const css = await (await fetch(CORS + '/' + file, { cache: 'no-store' })).text(); const b64 = btoa(unescape(encodeURIComponent(css)));
  return run('novamira/execute-php', { code: "$k = \\Elementor\\Plugin::$instance->kits_manager->get_active_id(); $s = get_post_meta($k, '_elementor_page_settings', true); $s['custom_css'] = base64_decode('" + b64 + "'); update_post_meta($k, '_elementor_page_settings', wp_slash($s)); \\Elementor\\Plugin::$instance->files_manager->clear_cache(); return strlen(get_post_meta($k, '_elementor_page_settings', true)['custom_css']);" }); };

// Behaviors JS -> Elementor Pro Custom Code. The code lives in post meta _elementor_code (post_content is ignored);
// conditions are arrays of {type,name,sub_name,sub_id}, not strings.
window.pushJs = async (title, file = 'site-behaviors.js') => { const js = await (await fetch(CORS + '/' + file, { cache: 'no-store' })).text(); const b64 = btoa(unescape(encodeURIComponent('<script>\n' + js + '</script>')));
  return run('novamira/execute-php', { code: `$t = '${title.replace(/'/g, '')}'; $p = get_posts(['post_type' => 'elementor_snippet', 'title' => $t, 'post_status' => 'any', 'numberposts' => 1]);
$id = $p ? $p[0]->ID : wp_insert_post(['post_type' => 'elementor_snippet', 'post_title' => $t, 'post_status' => 'publish']);
update_post_meta($id, '_elementor_code', wp_slash(base64_decode('${b64}'))); update_post_meta($id, '_elementor_location', 'elementor_body_end'); update_post_meta($id, '_elementor_priority', 10);
if (!$p) \\ElementorPro\\Modules\\ThemeBuilder\\Module::instance()->get_conditions_manager()->save_conditions($id, [['type' => 'include', 'name' => 'general', 'sub_name' => '', 'sub_id' => '']]);
return ['id' => $id, 'len' => strlen(get_post_meta($id, '_elementor_code', true))];` }); };

// Global class priority: stored order index 0 = HIGHEST priority (printed last). New classes land at the bottom,
// so a modifier created after its base class LOSES. Move modifiers to the front after creating classes.
window.prioritize = async labels => { const top = labels.map(l => G[l]).filter(Boolean);
  return run('novamira/execute-php', { code: `$kit = \\Elementor\\Plugin::$instance->kits_manager->get_active_id(); $top = json_decode('${JSON.stringify(top)}', true);
foreach (['_elementor_global_classes_order', '_elementor_global_classes_order_preview'] as $k) { $m = get_post_meta($kit, $k, true); if (!is_array($m) || !isset($m['order'])) continue; $m['order'] = array_values(array_merge($top, array_diff($m['order'], $top))); update_post_meta($kit, $k, $m); }
\\Elementor\\Plugin::$instance->files_manager->clear_cache(); return count($top);` }); };

await refresh();
