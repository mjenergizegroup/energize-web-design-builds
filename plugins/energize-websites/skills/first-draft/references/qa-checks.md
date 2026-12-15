# QA checks

Screenshots of the in-app browser come back blank whenever the pane is hidden (animations and observers freeze). These checks measure the page instead. Resize with `mcp__Claude_Browser__resize_window` (1440x900, 1280x800, 1024x1366, the tablet preset, the mobile preset), then run the snippet below at each size. Reset to the desktop preset when done.

## Layout sweep (paste once per page load, then call `await __qa('label')` at each size)
```js
window.__qa = async (label) => {
  await new Promise(r => setTimeout(r, 500));
  document.querySelectorAll('.reveal').forEach(e => e.classList.add('is-in'));
  const vw = innerWidth, lh = e => parseFloat(getComputedStyle(e).lineHeight);
  const off = [...document.querySelectorAll('main *, header *, footer *')].filter(e => {
    const r = e.getBoundingClientRect();
    return r.width > 0 && (r.right > vw + 1 || r.left < -1) && !e.closest('.ribbon, .slide, .menu-toggle');
  }).slice(0, 6).map(e => (e.className || e.tagName) + ':' + Math.round(e.getBoundingClientRect().right));
  const wrapped = [...document.querySelectorAll('.btn')].filter(b => b.offsetParent && !b.closest('.menu-toggle') && b.getBoundingClientRect().height > 64).map(b => b.innerText.trim());
  const hero = document.querySelector('.hero .display');
  return { label, vw, scrollW: document.documentElement.scrollWidth, offscreen: off, wrapped,
    heroLines: Math.round(hero.getBoundingClientRect().height / lh(hero)), heroSize: getComputedStyle(hero).fontSize,
    nav: getComputedStyle(document.querySelector('.nav')).display,
    mobileBar: getComputedStyle(document.querySelector('.mobile-cta')).display };
};
```
Pass when: `scrollW === vw` and `offscreen` and `wrapped` are empty. `heroLines` is 2 on desktop and tablet (4 on phones is fine). The nav flips to the burger at 1024 and below. `mobileBar` is `grid` only at 760 and below.

Links inside a closed `<details>` menu can still register as off-screen. Open it (`menu.open = true`) and re-measure before calling that a bug.

## Facts sweep
```js
const root = document.querySelector('.ld-preview') || document.body;
({ tels: [...root.querySelectorAll('a[href^="tel:"]')].map(a => a.getAttribute('href') + ' | ' + a.innerText.trim()),
   links: [...new Set([...root.querySelectorAll('a')].map(a => a.getAttribute('href')))],
   alts: [...root.querySelectorAll('img')].map(i => i.alt),
   broken: [...document.images].filter(i => i.complete && !i.naturalWidth).map(i => i.src),
   text: root.innerText })
```
- Every `tel:` digit string matches its visible number and the right office.
- Every `#anchor` link is either a real section id or on the placeholder list for the email.
- Read `text` in full for spelling, grammar and **invented claims** (perks, "same-day", "free", insurance acceptance, years or generations not in the sources).

## Interaction checks
- Slider: click the indicator buttons and confirm `.slide.is-active` changes and `getAnimations()` shows `kenburns` running.
- Menu: open and close via `summary.click()`, checking for `menu-drop` and `is-closing`; a link click closes it.
- Financing panel: the pill toggles it, Esc and × close it, and the card button opens it.
- Reviews: the `.review-more` toggle adds `.is-open`.
- **On live WordPress only:** a real mouse hover (`computer` → `hover` at the element's coordinates, scaled to the screenshot frame), then confirm `matches(':hover')` and that `backgroundColor` isn't the theme's pink. Also `focus()` each button type.
- Console: `read_console_messages` with `onlyErrors` should be empty.
