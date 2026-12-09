/* Project site: motion and full-size viewer. The page works without this file. */
window.SITE_READY = true;
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- hero: image settles once; falls back to the dark typographic layout if missing ---------- */
  var hero = document.querySelector('.hero');
  var heroImg = hero && hero.querySelector('.hero-media img');
  function heroIn() {
    var items = hero.querySelectorAll('.rv, .rv-f, .settle');
    for (var i = 0; i < items.length; i++) items[i].classList.add('in');
  }
  if (hero) {
    if (heroImg) {
      heroImg.addEventListener('error', function () { hero.classList.add('no-image'); });
      if (heroImg.complete && heroImg.naturalWidth === 0) hero.classList.add('no-image');
    }
    requestAnimationFrame(function () { requestAnimationFrame(heroIn); });
  }

  /* ---------- float-in blocks (James, 8 Dec 2026): cards, figures, tables and panels slide in as you scroll,
     alternating left / right, staggered within each row. Images are never cropped or covered. ---------- */
  var blocks = document.querySelectorAll('main section:not(.hero) .wrap > :not(.head):not(script):not(style), ' +
    'main .figs > *, main .go-grid > *, main .cards > *, main .docs > *, main .phases > *, main .stats > *, ' +
    'main .cp fieldset, main .cp .sum, main .cp-det');
  var side = 0;
  for (var b = 0; b < blocks.length; b++) {
    var el = blocks[b];
    if (el.classList.contains('rv') || el.classList.contains('rv-f') || el.closest('.mv')) continue;
    if (el.querySelector('.mv')) continue;
    el.classList.add('mv');
    var sib = el.parentNode ? Array.prototype.indexOf.call(el.parentNode.children, el) : 0;
    if (el.matches('table, .tbl-wrap, details, .cp-det')) el.classList.add('up');
    else if (side++ % 2) el.classList.add('from-r');
    el.style.setProperty('--d', Math.min(sib, 5) * 90 + 'ms');
  }

  /* ---------- reveal on scroll ---------- */
  var els = document.querySelectorAll('main .rv, main .rv-f, main .settle, main .mv');
  if (reduce || !('IntersectionObserver' in window)) {
    for (var j = 0; j < els.length; j++) els[j].classList.add('in');
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0 });
    for (var k = 0; k < els.length; k++) io.observe(els[k]);
    /* anything a reader tabs into must never stay hidden */
    document.addEventListener('focusin', function (e) {
      var t = e.target.closest && e.target.closest('.rv, .rv-f, .settle, .mv');
      if (t) t.classList.add('in');
    });
  }

  /* ---------- full-size viewer ---------- */
  var dlg = document.getElementById('viewer');
  if (!dlg || typeof dlg.showModal !== 'function') return;   // links still open the image directly
  var pane = dlg.querySelector('.v-pane');
  var img = dlg.querySelector('.v-pane img');
  var title = dlg.querySelector('.v-title');
  var btnFit = dlg.querySelector('[data-mode="fit"]');
  var btnActual = dlg.querySelector('[data-mode="actual"]');
  var newTab = dlg.querySelector('.v-open');
  var opener = null;

  function setMode(mode, fx, fy) {
    var actual = mode === 'actual';
    pane.classList.toggle('actual', actual);
    btnFit.setAttribute('aria-pressed', String(!actual));
    btnActual.setAttribute('aria-pressed', String(actual));
    if (actual && img.naturalWidth) {
      img.style.width = img.naturalWidth + 'px';
      var x = (fx == null ? 0.5 : fx) * img.naturalWidth - pane.clientWidth / 2;
      var y = (fy == null ? 0.5 : fy) * img.naturalHeight - pane.clientHeight / 2;
      pane.scrollTo(Math.max(0, x), Math.max(0, y));
    } else {
      img.style.width = '';
    }
  }

  function open(a) {
    opener = a;
    title.textContent = a.getAttribute('data-title') || a.textContent;
    img.alt = a.getAttribute('data-alt') || title.textContent;
    newTab.href = a.href;
    img.style.width = '';
    pane.classList.remove('actual');
    img.src = a.href;
    dlg.showModal();
    setMode('fit');
    pane.focus();
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-full]');
    if (!a || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    open(a);
  });
  btnFit.addEventListener('click', function () { setMode('fit'); });
  btnActual.addEventListener('click', function () { setMode('actual'); });
  dlg.querySelector('.v-close').addEventListener('click', function () { dlg.close(); });
  img.addEventListener('click', function (e) {
    if (pane.classList.contains('actual')) { setMode('fit'); return; }
    var r = img.getBoundingClientRect();
    setMode('actual', (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
  });
  dlg.addEventListener('keydown', function (e) {
    if (e.target.tagName === 'BUTTON' || e.target.tagName === 'A') return;
    if (e.key === '+' || e.key === '=') { setMode('actual'); e.preventDefault(); }
    if (e.key === '-' || e.key === '0') { setMode('fit'); e.preventDefault(); }
  });
  dlg.addEventListener('close', function () {
    img.removeAttribute('src');
    if (opener) opener.focus();
  });
})();
