/* Clive core: settings, languages, navigation, command palette, helpers. No dependencies. */
(function () {
  'use strict';
  var root = document.documentElement;
  var ROOT = root.getAttribute('data-root') || '';
  var KEY = 'clive.settings';
  /* stylesheets marked data-async load without holding up the first paint */
  [].forEach.call(document.querySelectorAll('link[data-async]'), function (l) { l.media = 'all'; });

  /* ---------- storage ---------- */
  function load(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }

  var S = load(KEY, {});
  if (!S.lang) {
    var nl = (navigator.language || 'en').slice(0, 2).toLowerCase();
    S.lang = (nl === 'uz' || nl === 'ru') ? nl : 'en';
  }

  /* ---------- i18n ---------- */
  var D = window.I18N || { en: {}, uz: {}, ru: {} };
  /* the owner's changes from the control panel (admin.html), saved on the server and kept here for the next visit */
  var SITE = load('clive.site', null) || {};
  function ov(lang, k) { var x = SITE.text && SITE.text[lang]; return x && typeof x[k] === 'string' && x[k] !== '' ? x[k] : null; }
  function t(k, fb) {
    var o = ov(S.lang, k); if (o != null) return o;
    var L = D[S.lang] || {};
    if (L[k] != null) return L[k];
    if ((o = ov('en', k)) != null) return o;
    if (D.en && D.en[k] != null) return D.en[k];
    return fb != null ? fb : k;
  }
  function fmt(s, o) { return String(s).replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }); }
  function applyLang() {
    var lang = S.lang;
    root.lang = lang; root.setAttribute('data-lang', lang);
    var els = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], k = el.getAttribute('data-i18n'), html = el.hasAttribute('data-html');
      if (el._en == null) el._en = html ? el.innerHTML : el.textContent;
      var v = ov(lang, k); if (v == null) v = lang === 'en' ? null : ((D[lang] && D[lang][k] != null) ? D[lang][k] : null); if (v == null) v = ov('en', k) || el._en;
      if (html) el.innerHTML = v; else el.textContent = v;
    }
    var ats = document.querySelectorAll('[data-i18n-attr]');
    for (var j = 0; j < ats.length; j++) {
      var a = ats[j]; a._ena = a._ena || {};
      a.getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
        var p = pair.split(':'); if (p.length < 2) return;
        var at = p[0].trim(), key = p[1].trim();
        if (a._ena[at] == null) a._ena[at] = a.getAttribute(at) || '';
        var val = ov(lang, key); if (val == null) val = lang === 'en' ? null : ((D[lang] && D[lang][key] != null) ? D[lang][key] : null); if (val == null) val = ov('en', key) || a._ena[at];
        a.setAttribute(at, val);
      });
    }
    var tk = document.querySelector('meta[name=page-title-key]');
    var tov = tk && ov(lang, tk.content);
    if (tov) document.title = tov.replace(/<[^>]*>/g, '') + ' · Clive';
    else if (tk && lang !== 'en' && D[lang] && D[lang][tk.content]) document.title = D[lang][tk.content] + ' · Clive';
    else if (tk && root._title) document.title = root._title;
    var lb = document.querySelectorAll('[data-setlang]');
    for (var m = 0; m < lb.length; m++) lb[m].setAttribute('aria-pressed', String(lb[m].getAttribute('data-setlang') === lang));
    document.dispatchEvent(new CustomEvent('clive:lang', { detail: lang }));
  }
  root._title = document.title;

  /* ---------- settings ---------- */
  var mq = window.matchMedia ? matchMedia('(prefers-color-scheme: light)') : null;
  function applySettings() {
    var th = S.theme || root.getAttribute('data-theme') || 'dark';
    if (th === 'auto') th = mq && mq.matches ? 'light' : 'dark';
    root.setAttribute('data-theme', th);
    if (S.accent && S.accent !== 'blue') root.setAttribute('data-accent', S.accent); else root.removeAttribute('data-accent');
    var reduced = S.motion === 'reduced' || (!S.motion && window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    if (reduced) root.setAttribute('data-motion', 'reduced'); else root.removeAttribute('data-motion');
    root.style.setProperty('--fs', S.fs || 1);
    var bs = document.querySelectorAll('[data-set]');
    for (var i = 0; i < bs.length; i++) {
      var b = bs[i], kv = b.getAttribute('data-set').split('=');
      var cur = S[kv[0]] != null ? String(S[kv[0]]) : ({ theme: 'dark', accent: 'blue', motion: 'full', fs: '1' })[kv[0]];
      b.setAttribute('aria-pressed', String(cur === kv[1]));
    }
    document.dispatchEvent(new CustomEvent('clive:settings', { detail: S }));
  }
  function set(k, v) { S[k] = v; save(KEY, S); if (k === 'lang') applyLang(); applySettings(); }
  if (mq && mq.addEventListener) mq.addEventListener('change', function () { if (S.theme === 'auto') applySettings(); });

  /* ---------- helpers ---------- */
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  var toastEl, toastT;
  function toast(msg) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('on'); }, 2400);
  }
  function copy(text, msg) {
    function done() { toast(msg || t('ui.copied', 'Copied')); }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(done, fallback); return; }
    } catch (e) {}
    fallback();
    function fallback() {
      var ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { toast(text); }
      document.body.removeChild(ta);
    }
  }
  /* Tashkent is UTC+5 all year (no daylight saving). */
  function tash(ms) { return new Date((ms == null ? Date.now() : ms) + 5 * 3600e3); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function hm(d) { return pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()); }

  /* class schedule (Tashkent time) */
  var CLASSES = [
    { id: 'elem', name: 'Elementary', days: [1, 4, 5], start: '14:00', end: '15:30', c: 'var(--turq)' },
    { id: 'beg', name: 'Beginner', days: [1, 4], start: '15:30', end: null, c: 'var(--gold)' }
  ];
  function mins(s) { var p = s.split(':'); return +p[0] * 60 + +p[1]; }
  function nextClass() {
    var now = tash(), nowMin = now.getUTCHours() * 60 + now.getUTCMinutes(), dow = now.getUTCDay(), best = null;
    for (var d = 0; d < 8; d++) {
      var day = (dow + d) % 7;
      CLASSES.forEach(function (c) {
        if (c.days.indexOf(day) < 0) return;
        var st = mins(c.start), en = c.end ? mins(c.end) : st + 60;
        var startsIn = d * 1440 + st - nowMin;
        var live = d === 0 && nowMin >= st && nowMin < en;
        if (startsIn < 0 && !live) return;
        var cand = { c: c, inMin: startsIn, live: live, day: day };
        if (live) { if (!best || !best.live || startsIn > best.inMin) best = cand; return; }
        if (!best || (!best.live && startsIn < best.inMin)) best = cand;
      });
    }
    return best;
  }
  var DAYS = { en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], uz: ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'], ru: ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'] };
  var DSHORT = { en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], uz: ['Ya', 'Du', 'Se', 'Cho', 'Pa', 'Ju', 'Sha'], ru: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'] };
  function dur(m) {
    var h = Math.floor(m / 60), r = m % 60;
    if (S.lang === 'uz') return (h ? h + ' soat ' : '') + (r || !h ? r + ' daq' : '');
    if (S.lang === 'ru') return (h ? h + ' ч ' : '') + (r || !h ? r + ' мин' : '');
    return (h ? h + 'h ' : '') + (r || !h ? r + 'm' : '');
  }

  /* Vaqt data summary (shared with the focus app) */
  function vaqt() {
    var v = load('clive.vaqt.v1', null);
    if (!v || !v.sessions) return null;
    var dayKey = function (ms) { var d = new Date(ms); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
    var today = dayKey(Date.now()), todayMin = 0, total = 0, plants = 0, days = {};
    v.sessions.forEach(function (s) {
      if (s.mode === 'break') return;
      var m = Math.round((s.actual || 0) / 60);
      if (s.status !== 'withered') { total += m; days[dayKey(s.start)] = 1; if (s.mode !== 'manual') plants++; }
      if (dayKey(s.start) === today && s.status !== 'withered') todayMin += m;
    });
    var streak = 0, d = new Date();
    if (!days[dayKey(d.getTime())]) d.setDate(d.getDate() - 1);
    while (days[dayKey(d.getTime())]) { streak++; d.setDate(d.getDate() - 1); }
    return { today: todayMin, total: total, plants: plants, streak: streak, coins: v.coins || 0, sessions: v.sessions.length };
  }

  /* reachability: a page that answers a no-cors request is up; errors mean we can't tell from here */
  function ping(url, ms) {
    return new Promise(function (res) {
      var done = false, tm = setTimeout(function () { if (!done) { done = true; res('unknown'); } }, ms || 7000);
      try {
        fetch(url, { mode: 'no-cors', cache: 'no-store' }).then(function () { if (!done) { done = true; clearTimeout(tm); res('up'); } }, function () { if (!done) { done = true; clearTimeout(tm); res('unknown'); } });
      } catch (e) { clearTimeout(tm); res('unknown'); }
    });
  }

  /* ---------- UI wiring ---------- */
  function navInit() {
    var nav = $('.nav');
    if (nav) {
      var onS = function () { nav.classList.toggle('scrolled', window.scrollY > 8); };
      onS(); window.addEventListener('scroll', onS, { passive: true });
    }
    var sheet = $('#sheet');
    $$('[data-open=sheet]').forEach(function (b) { b.addEventListener('click', function () { sheet.classList.add('open'); document.body.style.overflow = 'hidden'; }); });
    $$('[data-close=sheet]').forEach(function (b) { b.addEventListener('click', function () { if (sheet) sheet.classList.remove('open'); document.body.style.overflow = ''; }); });
    var drawer = $('#drawer'), scrim = $('#scrim');
    if (drawer && !drawer.classList.contains('open')) drawer.inert = true;
    function openD() { if (!drawer) return; drawer.classList.add('open'); scrim.classList.add('on'); drawer.setAttribute('aria-hidden', 'false'); drawer.inert = false; var f = drawer.querySelector('button'); if (f) f.focus(); }
    function closeD() { if (drawer) { drawer.classList.remove('open'); drawer.setAttribute('aria-hidden', 'true'); drawer.inert = true; } if (scrim) scrim.classList.remove('on'); closeK(); }
    $$('[data-open=drawer]').forEach(function (b) { b.addEventListener('click', function () { if (sheet) sheet.classList.remove('open'); document.body.style.overflow = ''; openD(); }); });
    $$('[data-close=drawer]').forEach(function (b) { b.addEventListener('click', closeD); });
    if (scrim) scrim.addEventListener('click', closeD);
    $$('[data-setlang]').forEach(function (b) { b.addEventListener('click', function () { set('lang', b.getAttribute('data-setlang')); }); });
    $$('[data-set]').forEach(function (b) {
      b.addEventListener('click', function () { var kv = b.getAttribute('data-set').split('='); set(kv[0], kv[0] === 'fs' ? +kv[1] : kv[1]); });
    });
    $$('[data-copy]').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); copy(b.getAttribute('data-copy'), b.getAttribute('data-copy-msg') ? t(b.getAttribute('data-copy-msg')) : null); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeD(); if (sheet) { sheet.classList.remove('open'); document.body.style.overflow = ''; } } });
    $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
    /* live Tashkent clock */
    var clocks = $$('[data-tash-clock]');
    if (clocks.length) { var tick = function () { var s = hm(tash()); clocks.forEach(function (c) { c.textContent = s; }); }; tick(); setInterval(tick, 15000); }
    cmdkInit(closeD, scrim);
  }

  /* glow follows pointer on cards */
  document.addEventListener('pointermove', function (e) {
    var c = e.target.closest && e.target.closest('.glow');
    if (!c) return;
    var r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });

  function revealInit() {
    /* stagger cards inside the same grid */
    $$('.grid').forEach(function (g) { var k = 0; Array.prototype.forEach.call(g.children, function (c) { if (c.hasAttribute('data-reveal') && !+c.getAttribute('data-reveal')) { c.setAttribute('data-reveal', String(Math.min(k, 6) * 70)); } k++; }); });
    var els = $$('[data-reveal]');
    if (!('IntersectionObserver' in window) || root.getAttribute('data-motion') === 'reduced') { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { var d = +(x.target.getAttribute('data-reveal') || 0); setTimeout(function () { x.target.classList.add('in'); countUp(x.target); }, d); io.unobserve(x.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: .06 });
    els.forEach(function (e) { io.observe(e); });
    setTimeout(function () { els.forEach(function (e) { e.classList.add('in'); }); }, 4000);
  }

  /* pause CSS and SVG animations in blocks that are scrolled out of view */
  function pauseInit() {
    if (!('IntersectionObserver' in window)) return;
    var po = new IntersectionObserver(function (en) { en.forEach(function (x) { x.target.classList.toggle('offscreen', !x.isIntersecting); }); }, { rootMargin: '120px 0px' });
    $$('main > section, main > div, .marquee, footer').forEach(function (e) { po.observe(e); });
  }

  /* numbers count up the first time they appear */
  function countUp(scope) {
    var list = scope.matches && scope.matches('.kpi b') ? [scope] : $$('.kpi b', scope);
    list.forEach(function (b) {
      if (b._counted) return; b._counted = true;
      var txt = b.textContent.trim(); if (!/^\d{1,6}$/.test(txt) || root.getAttribute('data-motion') === 'reduced') return;
      var to = +txt, t0 = performance.now(), dur = 1100;
      (function step(now) { var p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3); b.textContent = Math.round(to * e); if (p < 1) requestAnimationFrame(step); })(t0);
    });
  }

  /* scroll progress, spotlight, back to top */
  function chromeInit() {
    var nav = $('.nav'), tt = document.createElement('button');
    tt.className = 'totop'; tt.setAttribute('aria-label', t('a.top', 'Back to top')); tt.innerHTML = icon('arrow');
    tt.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: root.getAttribute('data-motion') === 'reduced' ? 'auto' : 'smooth' }); });
    if (nav) document.body.appendChild(tt);
    var ticking = false;
    function onScroll() {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () {
        var h = document.documentElement.scrollHeight - innerHeight, p = h > 0 ? Math.min(1, scrollY / h) : 0;
        if (nav) nav.style.setProperty('--sp', p.toFixed(4));
        tt.classList.toggle('on', scrollY > 1200);
        ticking = false;
      });
    }
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
    if (window.matchMedia && matchMedia('(hover:hover)').matches && !document.querySelector('.spot')) {
      var sp = document.createElement('div'); sp.className = 'spot'; sp.setAttribute('aria-hidden', 'true'); document.body.insertBefore(sp, document.body.firstChild);
      document.addEventListener('pointermove', function (e) { sp.style.setProperty('--px', e.clientX + 'px'); sp.style.setProperty('--py', e.clientY + 'px'); }, { passive: true });
    }
  }

  /* ---------- command palette ---------- */
  var K, kList, kInput, kItems = [], kSel = 0;
  function closeK() { if (K) { K.classList.remove('open'); var sc = $('#scrim'), dr = $('#drawer'); if (sc && !(dr && dr.classList.contains('open'))) sc.classList.remove('on'); } }
  function cmdkInit() {
    K = $('#cmdk'); if (!K) return;
    kList = $('ul', K); kInput = $('input', K);
    function items() {
      var P = function (k, en, href, ic, c, grp) { return { t: t(k, en), href: href, ic: ic, c: c, g: grp }; };
      var r = ROOT;
      return [
        P('nav.home', 'Home', r + 'index.html', 'home', null, 'pages'),
        P('nav.orbit', 'Orbit', r + 'ecosystem.html', 'orbit', null, 'pages'),
        P('nav.work', 'Work', r + 'work.html', 'layers', null, 'pages'),
        P('nav.learn', 'Learn', r + 'learn.html', 'cap', null, 'pages'),
        P('nav.journal', 'Journal', r + 'journal.html', 'feather', null, 'pages'),
        P('nav.shop', 'Shop', r + 'shop.html', 'bag', null, 'pages'),
        P('nav.about', 'About', r + 'about.html', 'user', null, 'pages'),
        P('nav.contact', 'Contact', r + 'contact.html', 'send', null, 'pages'),
        P('nav.me', 'Clive ID', r + 'me.html', 'id', null, 'pages'),
        P('nav.brand', 'Brand kit', r + 'brand.html', 'palette', null, 'pages'),
        P('nav.links', 'Links', r + 'links.html', 'link', null, 'pages'),
        { t: 'Vaqt', s: t('pd.vaqt.tag', 'Focus garden & time tracker'), href: r + 'vaqt/index.html', ic: 'leaf', c: 'var(--green)', g: 'products' },
        { t: 'Gap', s: t('pd.gap.tag', 'Russian on the streets of Tashkent'), href: r + 'gap/', ic: 'quote', c: 'var(--rose)', g: 'products' },
        { t: 'Clivo', s: t('pd.clivo.tag', 'The messenger of the orbit'), href: r + 'clivo/', ic: 'chat', c: 'var(--blue)', g: 'products' },
        { t: 'ClivEdu Class', s: t('pd.class.tag', 'The live classroom'), href: r + 'products/class.html', ic: 'cap', c: 'var(--turq)', g: 'products' },
        { t: 'Sprachwerk', s: t('pd.sprachwerk.tag', 'German, engineered'), href: r + 'products/sprachwerk.html', ic: 'globe', c: 'var(--gold)', g: 'products' },
        { t: 'Reja', s: t('pd.reja.tag', 'Study & life planner'), href: r + 'reja/', ic: 'calendar', c: 'var(--violet)', g: 'products' },
        { t: t('cmd.focus25', 'Start a 25-minute focus'), href: r + 'vaqt/index.html#focus', ic: 'timer', c: 'var(--green)', g: 'actions', act: function () { try { sessionStorage.setItem('vaqt.autostart', '25'); } catch (e) {} } },
        { t: t('cmd.theme', 'Switch day / night'), ic: 'moon', g: 'actions', act: function () { set('theme', root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'); } },
        { t: 'English', ic: 'globe', g: 'actions', act: function () { set('lang', 'en'); } },
        { t: 'O‘zbekcha', ic: 'globe', g: 'actions', act: function () { set('lang', 'uz'); } },
        { t: 'Русский', ic: 'globe', g: 'actions', act: function () { set('lang', 'ru'); } },
        { t: t('cmd.email', 'Copy email address'), s: email(), ic: 'mail', g: 'actions', act: function () { copy(email()); } },
        { t: 'Telegram @' + tg(), href: 'https://t.me/' + tg(), ic: 'send', c: 'var(--turq)', g: 'actions', ext: 1 }
      ].concat(isOwner() ? [{ t: 'Control panel', s: 'Owner only', href: r + 'admin.html', ic: 'sliders', c: 'var(--violet)', g: 'actions' }] : []);
    }
    var GN = function (g) { return t('cmd.g.' + g, { pages: 'Pages', products: 'Products', actions: 'Actions' }[g]); };
    function render() {
      var q = kInput.value.trim().toLowerCase();
      kItems = items().filter(function (i) { return !q || (i.t + ' ' + (i.s || '')).toLowerCase().indexOf(q) >= 0; });
      if (kSel >= kItems.length) kSel = 0;
      var html = '', last = '';
      kItems.forEach(function (i, n) {
        if (i.g !== last) { html += '<li class="grp" role="presentation">' + esc(GN(i.g)) + '</li>'; last = i.g; }
        var inner = '<span class="ci"' + (i.c ? ' style="--c:' + i.c + '"' : '') + '>' + icon(i.ic) + '</span><span>' + esc(i.t) + (i.s ? '<small>' + esc(i.s) + '</small>' : '') + '</span>';
        html += '<li role="option">' + (i.href && !i.act ? '<a data-n="' + n + '" href="' + esc(i.href) + '"' + (i.ext ? ' target="_blank" rel="noopener"' : '') + ' aria-selected="' + (n === kSel) + '">' + inner + '</a>' : '<button data-n="' + n + '" aria-selected="' + (n === kSel) + '">' + inner + '</button>') + '</li>';
      });
      kList.innerHTML = html || '<li class="grp">' + esc(t('cmd.none', 'Nothing found')) + '</li>';
    }
    function run(n) {
      var i = kItems[n]; if (!i) return;
      if (i.act) { i.act(); closeK(); if (i.href) location.href = i.href; return; }
      if (i.ext) window.open(i.href, '_blank', 'noopener'); else location.href = i.href;
    }
    function open() { K.classList.add('open'); $('#scrim').classList.add('on'); kInput.value = ''; kSel = 0; render(); setTimeout(function () { kInput.focus(); }, 30); }
    $$('[data-open=cmdk]').forEach(function (b) { b.addEventListener('click', open); });
    kInput.addEventListener('input', function () { kSel = 0; render(); });
    kList.addEventListener('click', function (e) { var b = e.target.closest('[data-n]'); if (b && b.tagName === 'BUTTON') run(+b.getAttribute('data-n')); });
    kInput.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { kSel = Math.min(kItems.length - 1, kSel + 1); render(); e.preventDefault(); }
      else if (e.key === 'ArrowUp') { kSel = Math.max(0, kSel - 1); render(); e.preventDefault(); }
      else if (e.key === 'Enter') { run(kSel); e.preventDefault(); }
    });
    document.addEventListener('keydown', function (e) {
      var tag = (e.target.tagName || '').toLowerCase();
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); K.classList.contains('open') ? closeK() : open(); }
      else if (e.key === '/' && tag !== 'input' && tag !== 'textarea' && !e.target.isContentEditable) { e.preventDefault(); open(); }
      else if (e.key === 'Escape') closeK();
    });
    document.addEventListener('clive:lang', function () { if (K.classList.contains('open')) render(); });
  }

  /* icons used by script-rendered UI (subset of the page sprite) */
  function icon(n) { return '<svg aria-hidden="true"><use href="#i-' + n + '"/></svg>'; }

  /* easter egg: type "clive" anywhere */
  var egg = '';
  document.addEventListener('keydown', function (e) {
    if (!e.key || e.key.length !== 1) return;
    egg = (egg + e.key.toLowerCase()).slice(-5);
    if (egg === 'clive') starBurst();
  });
  function starBurst() {
    if (root.getAttribute('data-motion') === 'reduced') { toast('★ Clive'); return; }
    var cols = ['#5B7CFF', '#22CFC6', '#F5C04A', '#3DDC97', '#FF9B3D', '#FF5C7A', '#9B7BFF'];
    for (var i = 0; i < 36; i++) {
      (function (i) {
        var s = document.createElement('div'); var sz = 10 + Math.random() * 18;
        s.style.cssText = 'position:fixed;z-index:130;left:50%;top:50%;width:' + sz + 'px;height:' + sz + 'px;pointer-events:none;background:' + cols[i % cols.length] + ';clip-path:polygon(50% 0,61% 26%,85% 15%,74% 39%,100% 50%,74% 61%,85% 85%,61% 74%,50% 100%,39% 74%,15% 85%,26% 61%,0 50%,26% 39%,15% 15%,39% 26%);transition:transform 1.4s cubic-bezier(.1,.8,.2,1),opacity 1.4s';
        document.body.appendChild(s);
        var a = Math.random() * Math.PI * 2, d = 120 + Math.random() * 380;
        requestAnimationFrame(function () { requestAnimationFrame(function () { s.style.transform = 'translate(' + Math.cos(a) * d + 'px,' + Math.sin(a) * d + 'px) rotate(' + (Math.random() * 360) + 'deg)'; s.style.opacity = '0'; }); });
        setTimeout(function () { s.remove(); }, 1500);
      })(i);
    }
    toast('★ Clive');
  }


  /* ---------- install: the whole site as one app, or Reja and Vaqt on their own ---------- */
  var instEvt = null;
  var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); instEvt = e; root.setAttribute('data-installable', ''); document.dispatchEvent(new CustomEvent('clive:installable')); });
  window.addEventListener('appinstalled', function () { instEvt = null; root.removeAttribute('data-installable'); toast(t('in.done')); });
  function platform() {
    var ua = navigator.userAgent || '';
    var ios = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    if (ios) return 'ios';
    if (/Firefox\//.test(ua)) return 'firefox';
    if (/Macintosh/.test(ua) && /Safari\//.test(ua) && !/Chrome|Chromium|Edg\//.test(ua)) return 'mac';
    return 'other';
  }
  function installHelp(name) {
    var pf = platform(), steps;
    if (pf === 'ios') steps = [t('in.ios.1'), t('in.ios.2'), t('in.ios.3')];
    else if (pf === 'mac') steps = [t('in.mac.1')];
    else if (pf === 'firefox') steps = [t('in.ff')];
    else steps = [t('in.oth.1'), t('in.oth.2')];
    var old = document.getElementById('insthelp'); if (old) old.remove();
    var d = document.createElement('div'); d.id = 'insthelp'; d.className = 'insthelp'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
    d.innerHTML = '<div class="box"><h3>' + esc(fmt(t('in.how'), { app: name })) + '</h3><ol>' + steps.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol><button class="btn primary" type="button">' + esc(t('in.ok')) + '</button></div>';
    document.body.appendChild(d);
    function close() { d.remove(); }
    d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('button')) close(); });
    d.querySelector('button').focus();
  }
  function installHere(name) {
    if (standalone) { toast(t('in.already')); return; }
    if (instEvt) {
      var ev = instEvt; instEvt = null; root.removeAttribute('data-installable');
      ev.prompt(); if (ev.userChoice) ev.userChoice.then(function (c) { if (c && c.outcome !== 'accepted') { instEvt = ev; } }).catch(function () {});
      return;
    }
    installHelp(name);
  }
  function installInit() {
    var rt = root.getAttribute('data-root') || '';
    var inVaqt = /\/vaqt\//.test(location.pathname);
    if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0 && !inVaqt) { try { navigator.serviceWorker.register(rt + 'sw.js').catch(function () {}); } catch (e) {} }
    if (standalone) root.setAttribute('data-standalone', '');
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-install]'); if (!b) return;
      e.preventDefault();
      var w = b.getAttribute('data-install');
      if (w === 'site' || w === 'here') installHere(b.getAttribute('data-app') || 'Clive');
      else if (w === 'reja') location.href = rt + 'reja/?install=1';
      else if (w === 'vaqt') location.href = rt + 'vaqt/index.html?install=1';
    });
    /* arriving at Vaqt from the install page: offer it right here */
    if (inVaqt && /[?&]install\b/.test(location.search) && !standalone) {
      var bn = document.createElement('div'); bn.className = 'instbar';
      bn.innerHTML = '<img src="icon-192.png" alt="" width="44" height="44"><div><b>' + esc(fmt(t('in.bar.h'), { app: 'Vaqt' })) + '</b><small>' + esc(t('in.bar.p')) + '</small></div><button class="btn primary sm" type="button" data-install="here" data-app="Vaqt">' + esc(t('in.btn')) + '</button><button class="iconbtn" type="button" aria-label="Close">×</button>';
      document.body.appendChild(bn);
      bn.querySelector('.iconbtn').addEventListener('click', function () { bn.remove(); });
      document.addEventListener('appinstalled', function () { bn.remove(); });
    }
    function state() { $$('[data-inst-state]').forEach(function (el) { el.textContent = standalone ? t('in.st.app') : (instEvt ? t('in.st.ready') : t('in.st.steps')); }); }
    state(); document.addEventListener('clive:installable', state);
  }

  /* ---------- tooltips and screen-reader labels written in English in the page are translated here ---------- */
  var ATTR = {
    'Clive home': ['Clive bosh sahifasi', 'Главная Clive'], 'Close': ['Yopish', 'Закрыть'], 'Day or night': ['Kun yoki tun', 'День или ночь'],
    'Light or dark': ['Yorug‘ yoki qorong‘i', 'Светлая или тёмная'], 'Language': ['Til', 'Язык'], 'Search': ['Qidiruv', 'Поиск'],
    'Search the orbit': ['Orbitadan qidirish', 'Поиск по орбите'], 'Settings': ['Sozlamalar', 'Настройки'], 'Views': ['Bo‘limlar', 'Разделы'],
    'Sections': ['Bo‘limlar', 'Разделы'], 'Menu': ['Menyu', 'Меню'], 'Main': ['Asosiy', 'Основное'], 'Products': ['Mahsulotlar', 'Продукты'],
    'Selected work': ['Tanlangan ishlar', 'Избранные работы'], 'Intro': ['Kirish', 'Вступление'], 'Add': ['Qo‘shish', 'Добавить'],
    'Focus': ['Fokus', 'Фокус'], 'Full screen': ['To‘liq ekran', 'Во весь экран'], 'Mini timer': ['Kichik taymer', 'Мини-таймер'],
    'Minutes': ['Daqiqalar', 'Минуты'], 'Mode': ['Rejim', 'Режим'], 'Quick start': ['Tez boshlash', 'Быстрый старт'],
    'Sounds on or off': ['Ovozlarni yoqish yoki o‘chirish', 'Звуки вкл. или выкл.'], 'Today': ['Bugun', 'Сегодня'], 'Tag': ['Teg', 'Метка'],
    'Task': ['Vazifa', 'Задача'], 'Colour': ['Rang', 'Цвет'], 'Next': ['Keyingi', 'Следующее'], 'Previous': ['Oldingi', 'Предыдущее'],
    'Next day': ['Keyingi kun', 'Следующий день'], 'Previous day': ['Oldingi kun', 'Предыдущий день'], 'Next month': ['Keyingi oy', 'Следующий месяц'],
    'Previous month': ['Oldingi oy', 'Предыдущий месяц'], 'larger': ['kattaroq', 'крупнее'], 'smaller': ['kichikroq', 'мельче'],
    'amber': ['qahrabo', 'янтарный'], 'blue': ['ko‘k', 'синий'], 'gold': ['oltin', 'золотой'], 'green': ['yashil', 'зелёный'], 'rose': ['pushti', 'розовый'],
    'turq': ['feruza', 'бирюзовый'], 'violet': ['binafsha', 'фиолетовый'], 'lola': ['lola', 'тюльпан'],
    'Awards': ['Mukofotlar', 'Награды'], 'Bazaar': ['Bozor', 'Базар'], 'Coins': ['Tangalar', 'Монеты'], 'Garden': ['Bog‘', 'Сад'], 'Log': ['Jurnal', 'Журнал'],
    'Sounds': ['Ovozlar', 'Звуки'], 'Stats': ['Statistika', 'Статистика'], 'Tasks': ['Vazifalar', 'Задачи'], 'Level': ['Daraja', 'Уровень'],
    'Back to top': ['Yuqoriga', 'Наверх']
  };
  function attrsLang(root) {
    var i = S.lang === 'uz' ? 0 : S.lang === 'ru' ? 1 : -1;
    $$('[aria-label],[title],[placeholder]', root || document).forEach(function (el) {
      ['aria-label', 'title', 'placeholder'].forEach(function (a) {
        if (!el.hasAttribute(a) || (el.getAttribute('data-i18n-attr') || '').indexOf(a + ':') >= 0) return;
        var k = '_en_' + a; if (el[k] == null) { var v0 = el.getAttribute(a); if (!ATTR[v0]) return; el[k] = v0; }
        var v = i < 0 ? el[k] : ATTR[el[k]][i]; if (el.getAttribute(a) !== v) el.setAttribute(a, v);
      });
    });
  }

  /* ---------- words that don't fit their box get smaller (down to 60%) instead of spilling or being cut ---------- */
  var FIT = '.tt .blk, .tt .blk small, .tt .h, .chip, .btn, .tag, .navlinks a, .stat b, .stat small, .pt b, .pt small, .vtabs button, .seg button, .pill';
  function fitText(root) {
    $$(FIT, root || document).forEach(function (el) {
      if (el.closest('.marquee')) return;
      el.style.fontSize = '';
      if (!el.clientWidth || getComputedStyle(el).display === 'inline') return;
      var f = parseFloat(getComputedStyle(el).fontSize), min = f * 0.6, n = 0;
      while (el.scrollWidth > el.clientWidth + 1 && f > min && n++ < 20) { f -= 0.5; el.style.fontSize = f + 'px'; }
    });
  }
  function fitInit() {
    var t = 0; function later() { clearTimeout(t); t = setTimeout(function () { fitText(); }, 120); }
    later(); window.addEventListener('resize', later); document.addEventListener('clive:lang', later);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(later);
  }

  /* ---------- the owner's site settings: banner, contact details, edited texts ---------- */
  var MAIL0 = 'clivesystems94@gmail.com', TG0 = 'clive077';
  function email() { return (SITE.contact && SITE.contact.email) || MAIL0; }
  function tg() { return (SITE.contact && SITE.contact.telegram) || TG0; }
  function cidAuth() { var a = load('clive.cid', null); return a && /^[a-f0-9]{48}$/.test(a.token || '') ? a : null; }
  function isOwner() { return !!cidAuth() && load('clive.owner', null) === 1; }
  function applyContact() {
    var m = email(), g = tg();
    $$('[href]').forEach(function (a) {
      var h = a.getAttribute('href');
      if (a._h0 == null) { if (h.indexOf('mailto:' + MAIL0) !== 0 && h.indexOf('t.me/' + TG0) < 0) return; a._h0 = h; }
      a.setAttribute('href', a._h0.replace(MAIL0, m).replace('t.me/' + TG0, 't.me/' + g));
    });
    $$('[data-copy]').forEach(function (el) {
      if (el._c0 == null) { var v = el.getAttribute('data-copy'); if (v.indexOf(MAIL0) < 0 && v.indexOf(TG0) < 0) return; el._c0 = v; }
      el.setAttribute('data-copy', el._c0.split(MAIL0).join(m).split('@' + TG0).join('@' + g).split('t.me/' + TG0).join('t.me/' + g));
    });
    if (m === MAIL0 && g === TG0 && !applyContact.did) return;
    applyContact.did = true;
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) {
      if (n._t0 == null) { if (n.nodeValue.indexOf(MAIL0) < 0 && n.nodeValue.indexOf('@' + TG0) < 0) continue; n._t0 = n.nodeValue; }
      n.nodeValue = n._t0.split(MAIL0).join(m).split('@' + TG0).join('@' + g);
    }
  }
  function applyBanner() {
    var old = $('#sitebar'), b = SITE.banner || {};
    var txt = b.on && (b[S.lang] || b.en);
    var shut = false; try { shut = sessionStorage.getItem('clive.bar') === (SITE.at || '') + ':' + S.lang; } catch (e) {}
    if (!txt || shut) { if (old) old.remove(); root.classList.remove('has-bar'); return; }
    var el = old || document.createElement('div');
    el.id = 'sitebar'; el.className = 'sitebar ' + (b.tone || 'info'); el.setAttribute('role', 'status');
    var inner = b.href ? '<a href="' + esc(b.href) + '">' + esc(txt) + icon('arrow') + '</a>' : '<span>' + esc(txt) + '</span>';
    el.innerHTML = inner + '<button type="button" aria-label="Close">' + icon('x') + '</button>';
    el.querySelector('button').onclick = function () { try { sessionStorage.setItem('clive.bar', (SITE.at || '') + ':' + S.lang); } catch (e) {} applyBanner(); };
    if (!old) document.body.insertBefore(el, document.body.firstChild);
    root.classList.add('has-bar');
  }
  function ownerChip() {
    var c = $('#ownerchip');
    if (!isOwner() || /admin\.html$/.test(location.pathname)) { if (c) c.remove(); return; }
    if (c) return;
    c = document.createElement('a'); c.id = 'ownerchip'; c.href = ROOT + 'admin.html'; c.title = 'Control panel';
    c.innerHTML = icon('sliders') + '<span>Panel</span>'; document.body.appendChild(c);
  }
  function applySite() { applyContact(); applyBanner(); ownerChip(); }
  function siteInit() {
    applySite();
    document.addEventListener('clive:lang', applyBanner);
    if (location.protocol.indexOf('http') !== 0) return;
    fetch('/api/site', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || j.empty && !SITE.at) return;
      if (j.empty) j = {};
      if ((j.at || '') === (SITE.at || '')) return;
      SITE = j; save('clive.site', j); applyLang(); applySite();
    }).catch(function () {});
    /* the owner shortcut: checked once per session, and only for someone signed in with c-ID */
    var a = cidAuth();
    if (!a) { try { localStorage.removeItem('clive.owner'); } catch (e) {} ownerChip(); return; }
    var chk = null; try { chk = sessionStorage.getItem('clive.ownerchk'); } catch (e) {}
    if (chk === a.token.slice(0, 8)) return;
    fetch('/api/admin/whoami', { headers: { authorization: 'Bearer ' + a.token } }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j) return;
      save('clive.owner', j.owner ? 1 : 0);
      try { sessionStorage.setItem('clive.ownerchk', a.token.slice(0, 8)); } catch (e) {}
      ownerChip();
    }).catch(function () {});
  }

  /* ---------- boot ---------- */
  window.Clive = { fit: fitText, t: t, fmt: fmt, set: set, S: S, toast: toast, copy: copy, esc: esc, tash: tash, hm: hm, pad: pad, nextClass: nextClass, CLASSES: CLASSES, DAYS: DAYS, DSHORT: DSHORT, dur: dur, vaqt: vaqt, ping: ping, load: load, save: save, icon: icon, email: email, tg: tg, site: function () { return SITE; }, applyLang: applyLang, applySite: applySite, root: ROOT, $: $, $$: $$, starBurst: starBurst };
  function boot() { window.Clive.booted = true; applySettings(); applyLang(); navInit(); revealInit(); pauseInit(); chromeInit(); installInit(); fitInit(); attrsLang(); siteInit(); document.addEventListener('clive:lang', function () { attrsLang(); }); document.dispatchEvent(new CustomEvent('clive:ready')); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
