/* Example site behaviors: hero slider, review "Read more", map location switch, stat count-up.
   Lives in Elementor > Custom Code (body end, entire site). Each block is a no-op when its section isn't on the page.
   Elements are found by their Global Class names, so editing content in Elementor never breaks this. */
(function () {
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s) { return document.querySelector(s); };

  // Header: only the main bar sticks (the announce + utility bars scroll away); shadow once scrolled.
  var bar = $('.s-site-header'), top = $('.s-announce'), util = $('.s-utility');
  if (bar) {
    var setTop = function () { document.documentElement.style.setProperty('--ld-topbars', ((top ? top.offsetHeight : 0) + (util ? util.offsetHeight : 0)) + 'px'); };
    setTop(); addEventListener('resize', setTop);
    addEventListener('scroll', function () { bar.classList.toggle('is-scrolled', scrollY > 10); }, { passive: true });
  }

  // Mobile menu: burger opens the panel; close animates, and a link tap closes it.
  var toggle = $('.s-menu-toggle'), head = $('.s-site-top');
  if (toggle && head) {
    toggle.setAttribute('aria-controls', 'menu-panel'); toggle.setAttribute('aria-expanded', 'false'); toggle.setAttribute('aria-label', 'Open menu');
    var setOpen = function (open) {
      toggle.setAttribute('aria-expanded', open); toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      if (open) { head.classList.add('menu-open'); return; }
      if (!head.classList.contains('menu-open')) return;
      if (still) { head.classList.remove('menu-open'); return; }
      head.classList.add('menu-closing');
      setTimeout(function () { head.classList.remove('menu-open', 'menu-closing'); }, 350);
    };
    toggle.addEventListener('click', function (e) { e.preventDefault(); setOpen(!head.classList.contains('menu-open')); });
    document.querySelectorAll('.s-menu-panel a').forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
  }

  // Cherry: the pill toggles the panel; financing buttons open it; Esc / × close it.
  var cherry = $('.s-cherry'), pill = $('.s-cherry-pill');
  if (cherry && pill) {
    var setCherry = function (open) { cherry.classList.toggle('is-open', open); pill.setAttribute('aria-expanded', open); };
    pill.addEventListener('click', function () { setCherry(!cherry.classList.contains('is-open')); });
    var x = $('.s-cherry-close'); if (x) x.setAttribute('aria-label', 'Close');
    if (x) x.addEventListener('click', function () { setCherry(false); });
    pill.setAttribute('aria-expanded', 'false'); pill.setAttribute('aria-controls', 'cherry-panel');
    // Any "#cherry-apply" link outside the panel opens it (swap the panel's own button to the real Cherry URL at launch)
    document.querySelectorAll('a[href="#cherry-apply"]').forEach(function (b) { if (!b.closest('.s-cherry')) b.addEventListener('click', function (e) { e.preventDefault(); setCherry(true); }); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape') setCherry(false); });
  }
  if (setOpen) addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });

  // Hero slider: crossfade every 7s with a Ken Burns drift; progress dots double as controls.
  document.querySelectorAll('.hero-slider').forEach(function (root) {
    var slides = root.querySelectorAll('.hero-slide');
    if (slides.length < 2) return;
    var DUR = 7000, i = 0, timer, dots = document.createElement('div');
    dots.className = 'ld-dots';
    dots.style.setProperty('--dur', DUR + 'ms');
    root.setAttribute('aria-roledescription', 'carousel');
    slides.forEach(function (s, n) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', 'Show photo ' + (n + 1) + ' of ' + slides.length);
      b.innerHTML = '<i></i>';
      b.addEventListener('click', function () { go(n); });
      dots.appendChild(b);
    });
    root.appendChild(dots);
    root.classList.add('is-ready');
    var btns = dots.querySelectorAll('button');
    function go(n) {
      slides.forEach(function (s) { s.classList.remove('is-prev'); });
      if (n !== i) { slides[i].classList.remove('is-active'); slides[i].classList.add('is-prev'); }
      i = n;
      void slides[i].offsetWidth;
      slides[i].classList.add('is-active');
      btns.forEach(function (b, k) { b.classList.remove('is-active'); b.classList.toggle('is-done', k < i); b.setAttribute('aria-current', k === i); });
      void btns[i].offsetWidth;
      btns[i].classList.add('is-active');
      clearTimeout(timer);
      if (!still) timer = setTimeout(function () { go((i + 1) % slides.length); }, DUR);
    }
    go(0);
  });

  // Reviews: only reviews that actually overflow 5 lines get a toggle.
  document.querySelectorAll('.review-body').forEach(function (p) {
    if (p.scrollHeight <= p.clientHeight + 2) return;
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'review-more'; btn.textContent = 'Read more';
    btn.setAttribute('aria-expanded', 'false');
    btn.addEventListener('click', function () {
      var open = p.closest('.review').classList.toggle('is-open');
      btn.textContent = open ? 'Show less' : 'Read more';
      btn.setAttribute('aria-expanded', open);
    });
    p.after(btn);
  });

  // Locations: clicking a card swaps the embedded map to that office. The map query is built from the
  // card's own name + address text, so editing the address in Elementor moves the pin too.
  // ponytail: keyless Google embed shows one place at a time; swap to a JS API map with both pins if a Maps API key is added
  var map = document.querySelector('.map-frame iframe');
  document.querySelectorAll('.loc-card').forEach(function (card, n) {
    var p = card.querySelectorAll('p'), name = p[1] ? p[1].textContent.trim() : '', addr = p[2] ? p[2].innerText.replace(/\s+/g, ' ').trim() : '';
    var listing = { Oakdale: 'Example Dental' }[name] || 'Example Family Dental';  // each office's name on Google
    var src = 'https://maps.google.com/maps?q=' + encodeURIComponent(listing + ', ' + addr.replace(/ (?=[A-Z][a-z]+, [A-Z]{2} \d)/, ', ')) + '&z=15&output=embed';
    card.setAttribute('role', 'button'); card.setAttribute('tabindex', '0');
    card.classList.toggle('is-active', n === 0); card.setAttribute('aria-pressed', n === 0);
    function pick(e) {
      if (e.target.closest('a')) return;
      document.querySelectorAll('.loc-card').forEach(function (c) { c.classList.toggle('is-active', c === card); c.setAttribute('aria-pressed', c === card); });
      if (map) { map.src = src; map.title = 'Map of ' + name + ' office'; }
    }
    card.addEventListener('click', pick);
    card.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(e); } });
  });

  // Links: home label on the logo; new-tab links get rel=noopener.
  var logo = $('[data-interaction-id="header-logo"]'); if (logo && logo.closest('a')) logo.closest('a').setAttribute('aria-label', 'Example Family Dental home');
  document.querySelectorAll('a[target="_blank"]').forEach(function (a) { a.rel = 'noopener'; });

  if (still || !('IntersectionObserver' in window)) return;

  // Scroll reveals: blocks fade up 32px as they enter, staggered 90ms by position in their group.
  // Classes are removed once shown so hover transforms (card lift) work normally afterwards.
  var targets = '.section-head, .split > *, .stats > *, .grid-2 > *, .grid-3 > *, .grid-4 > *, [data-id="reviews-grid"] > *, [data-id="spotlight"], [data-id="contact-card"], .loc-card, .map-frame';
  var rio = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target; rio.unobserve(el); el.classList.add('is-in');
      setTimeout(function () { el.classList.remove('reveal', 'is-in'); el.style.removeProperty('--d'); }, 1600);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  document.querySelectorAll(targets).forEach(function (el) {
    if (el.closest('[data-id="hero"]') || el.parentElement.closest('.reveal')) return;  // hero animates on load; no nested reveals
    var i = Array.prototype.indexOf.call(el.parentElement.children, el);
    el.style.setProperty('--d', Math.min(i, 5) * 0.09 + 's');
    el.classList.add('reveal');
    rio.observe(el);
  });

  // Stats count up when they scroll into view.
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      var m = e.target.textContent.trim().match(/^(\d+)(.*)$/);
      if (!m) return;
      var end = +m[1], t0 = performance.now();
      (function tick(t) {
        var p = Math.min((t - t0) / 1400, 1);
        e.target.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + m[2];
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
    });
  }, { threshold: 0.4 });
  document.querySelectorAll('.stat-num').forEach(function (el) { io.observe(el); });
})();
