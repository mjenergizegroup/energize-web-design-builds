# WordPress browser snippets (in-app browser, signed in to WP Admin)

Run these with `mcp__Claude_Browser__javascript_tool` in the **WP admin tab**: same origin, so REST calls use the cookie plus a nonce. Start `scripts/cors_server.py <folder> https://<site>` in the background first, for any step that pulls local files.

## Nonce (every snippet starts with this)
```js
const nonce = await (await fetch('/wp-admin/admin-ajax.php?action=rest-nonce')).text();
const H = { 'X-WP-Nonce': nonce, 'Content-Type': 'application/json' };
```

## 1. Look before touching anything
```js
const get = p => fetch(p, { headers: { 'X-WP-Nonce': nonce } }).then(r => r.json());
const pages = await get('/wp-json/wp/v2/pages?per_page=50&status=publish,draft,private&_fields=id,title,status,template,link');
const s = await get('/wp-json/wp/v2/settings');
const me = await get('/wp-json/wp/v2/users/me?context=edit&_fields=roles,capabilities');
const plugins = await get('/wp-json/wp/v2/plugins?status=active&_fields=name,version');
({ pages, front: [s.show_on_front, s.page_on_front], site_icon: s.site_icon, admin: me.roles, unfiltered: me.capabilities.unfiltered_html, plugins: plugins.map(p => p.name) })
```
Record the original `page_on_front` so you can tell Mark how to switch back.

## 2. Upload images (returns the real URLs, so save them as uploads.json)
```js
const files = [/* filenames in the served folder */];
const map = {}, errors = {};
for (const f of files) {
  try {
    const blob = await (await fetch('http://localhost:4400/' + f)).blob();   // no extra fetch options: they break the request
    const r = await fetch('/wp-json/wp/v2/media', { method: 'POST',
      headers: { 'X-WP-Nonce': nonce, 'Content-Disposition': `attachment; filename="${f}"`, 'Content-Type': blob.type }, body: blob });
    const j = await r.json(); r.ok ? (map[f] = j.source_url) : (errors[f] = r.status + ' ' + j.message);
  } catch (e) { errors[f] = e.message; }
}
({ map, errors })   // EXIF-rotated photos come back as name-rotated.jpg
```
Set alt text: `POST /wp-json/wp/v2/media/<id> {alt_text}`.

## 3. Create the preview page (the snippet is served from the CORS folder)
```js
const snippet = await (await fetch('http://localhost:4400/snippet.html')).text();
const r = await fetch('/wp-json/wp/v2/pages', { method: 'POST', headers: H, body: JSON.stringify({
  title: 'Home', slug: 'home-preview', status: 'publish', template: 'elementor_canvas',
  content: '<!-- wp:html -->\n' + snippet + '\n<!-- /wp:html -->' }) });
const page = await r.json(); ({ status: r.status, id: page.id, link: page.link })
```
Check `/home-preview/` renders before switching the front page.

## 4. Front page, site icon, later content updates
```js
await fetch('/wp-json/wp/v2/settings', { method: 'POST', headers: H, body: JSON.stringify({ show_on_front: 'page', page_on_front: ID }) });
await fetch('/wp-json/wp/v2/settings', { method: 'POST', headers: H, body: JSON.stringify({ site_icon: ICON_MEDIA_ID }) });
await fetch('/wp-json/wp/v2/pages/ID', { method: 'POST', headers: H, body: JSON.stringify({ content: '<!-- wp:html -->\n' + snippet + '\n<!-- /wp:html -->' }) });
```

## 5. Yoast title, description and share tags (not exposed in REST, so use the editor)
Navigate the WP tab to `/wp-admin/post.php?post=ID&action=edit`, then:
```js
for (let i = 0; i < 30 && !(window.wp && wp.data && wp.data.select('yoast-seo/editor')); i++) await new Promise(r => setTimeout(r, 500));
const d = wp.data.dispatch('yoast-seo/editor');
const img = { id: SHARE_ID, url: SHARE_URL, alt: '…' };
d.updateData({ title: TITLE /* ≤60 */, description: DESC /* ≤155 */ });
d.setFacebookPreviewTitle(OG_T); d.setFacebookPreviewDescription(OG_D); d.setFacebookPreviewImage(img);
d.setTwitterPreviewTitle(OG_T);  d.setTwitterPreviewDescription(OG_D);  d.setTwitterPreviewImage(img);
// check: document.getElementById('yoast_wpseo_title').value etc.
const before = (await get('/wp-json/wp/v2/pages/ID?context=edit&_fields=content')).content.raw;
await wp.data.dispatch('core/editor').savePost();
for (let i = 0; i < 40 && (wp.data.select('core/editor').isSavingPost() || wp.data.select('core/edit-post').isSavingMetaBoxes()); i++) await new Promise(r => setTimeout(r, 500));
const after = await get('/wp-json/wp/v2/pages/ID?context=edit&_fields=content,yoast_head_json');
({ unchanged: before === after.content.raw, yoast: after.yoast_head_json })
```

## 6. Verify as a logged-out visitor (run in any tab on the site)
```js
const head = (await (await fetch('/?v=' + Date.now(), { credentials: 'omit' })).text()).split('</head>')[0];
const pick = re => head.match(re) || [];
({ title: pick(/<title>[^<]*<\/title>/g), desc: pick(/<meta name="description"[^>]*>/g),
   og: pick(/<meta property="og:[^>]*>/g), tw: pick(/<meta name="twitter:[^>]*>/g), icons: pick(/<link rel="(icon|apple-touch-icon)"[^>]*>/g) })
```
Then `fetch(url, {credentials:'omit'})` each icon and image URL and expect 200. The admin bar only shows for logged-in users.

## 7. Find theme rules that will restyle our elements
```js
const hits = [];
for (const sh of document.styleSheets) { let rules; try { rules = sh.cssRules } catch (e) { continue }
  for (const r of rules) if (r.selectorText && /(^|,|\s)(button|\[type=button\]|a)(:|\s|,|$)/.test(r.selectorText) && /background|color|border-radius/.test(r.cssText))
    hits.push((sh.href || 'inline').split('/').slice(-2).join('/') + ' :: ' + r.cssText.slice(0, 200)); }
hits
```
Hello Elementor's `reset.css` is the usual culprit (pink `#c36` on button hover/focus).
