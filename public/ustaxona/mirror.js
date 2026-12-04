/* Ustaxona mirror: the page you are building, live, next to the client's sketch.
   - compose(): index.html + style.css → one document; every tag is quietly marked with where it sits in your code
   - Stage: the live page at a real width (laptop 1024 px or phone 390 px), scaled to fit; X-ray boxes; tap an element
     to jump to its code and drag its CSS values right there; the client's sketch as a blue ghost or a swipe
   - check(): compares your page with the sketch, element by element, and says what is still different */
(function () {
  'use strict';
  var BASE = (function () { var s = document.currentScript && document.currentScript.src; return s ? s.replace(/[^/]*$/, '') : location.href.replace(/[^/]*$/, ''); })();

  /* ---- marking tags with their place in the code ---- */
  function instrument(html) {
    var out = '', i = 0, n = html.length, re = /<!--[\s\S]*?(?:-->|$)|<(\/?)([a-zA-Z][\w-]*)/g, m;
    while ((m = re.exec(html))) {
      if (m[0].slice(0, 4) === '<!--') continue;
      if (m[1]) continue;
      var name = m[2].toLowerCase(), at = m.index + 1 + m[2].length;
      out += html.slice(i, at) + ' data-u="' + m.index + '"'; i = at;
      if (name === 'style' || name === 'script' || name === 'textarea') { var close = html.toLowerCase().indexOf('</' + name, at); if (close < 0) close = n; re.lastIndex = close; }
    }
    return out + html.slice(i);
  }
  var HELP = '<style data-ux-help>[data-ux-x] *{outline:1px dashed rgba(47,134,222,.55)!important;outline-offset:-1px}[data-ux-sel]{outline:2px solid #FF8A00!important;outline-offset:1px}[data-ux-hov]{outline:2px solid rgba(255,138,0,.6)!important}</style>';
  function compose(files, o) {
    o = o || {};
    var html = files.html || '', css = files.css || '', linked = false;
    if (o.instrument) html = instrument(html);
    html = html.replace(/<link\b[^>]*href\s*=\s*["']?\.?\/?style\.css["']?[^>]*>/i, function () { linked = true; return '<style data-ux-css>\n' + css.replace(/<\/style/gi, '<\\/style') + '\n</style>'; });
    var head = '<base href="' + BASE + '">' + (o.help ? HELP : '');
    if (/<head[^>]*>/i.test(html)) html = html.replace(/<head([^>]*)>/i, '<head$1>' + head);
    else if (/<html[^>]*>/i.test(html)) html = html.replace(/<html([^>]*)>/i, '<html$1><head>' + head + '</head>');
    else html = '<!doctype html><html><head>' + head + '</head><body>' + html + '</body></html>';
    return { doc: html, linked: linked };
  }
  /* ---- a tiny CSS reader that remembers where every value sits ---- */
  function parseCss(css) {
    var rules = [], i = 0, n = css.length, stack = [];
    var clean = css.replace(/\/\*[\s\S]*?(\*\/|$)/g, function (c) { return c.replace(/[^\n]/g, ' '); });
    while (i < n) {
      var ob = clean.indexOf('{', i), cb = clean.indexOf('}', i);
      if (ob < 0 && cb < 0) break;
      if (cb >= 0 && (ob < 0 || cb < ob)) { stack.pop(); i = cb + 1; continue; }
      var sel = clean.slice(i, ob).trim(), close = clean.indexOf('}', ob); if (close < 0) close = n;
      var inner = clean.indexOf('{', ob + 1);
      if (/^@/.test(sel)) { stack.push(sel); i = ob + 1; continue; }
      if (inner >= 0 && inner < close) { i = ob + 1; continue; }
      var body = ob + 1, decls = [], j = body, re = /([a-zA-Z-]+)\s*:\s*([^;}]*)/g, m; re.lastIndex = body;
      var seg = clean.slice(body, close), mm, rr = /([a-zA-Z-]+)\s*:\s*([^;}]*)/g;
      while ((mm = rr.exec(seg))) { var vs = body + mm.index + mm[0].indexOf(mm[2], mm[1].length), val = mm[2].replace(/\s+$/, ''); decls.push({ prop: mm[1].toLowerCase(), value: val, vs: vs, ve: vs + val.length, ps: body + mm.index }); }
      rules.push({ sel: sel, start: i + (clean.slice(i, ob).length - clean.slice(i, ob).replace(/^\s+/, '').length), open: ob, close: close, decls: decls, media: stack.length ? stack[stack.length - 1] : null });
      i = close + 1;
    }
    return rules;
  }

  /* ---- an off-screen page at a fixed width, for honest comparisons ---- */
  var probes = {};
  function probe(key, width) {
    var f = probes[key];
    if (!f) { f = document.createElement('iframe'); f.setAttribute('sandbox', 'allow-same-origin'); f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1; f.className = 'ux-probe'; f.style.cssText = 'position:fixed;left:-5000px;top:0;height:800px;border:0;visibility:hidden;pointer-events:none'; document.body.appendChild(f); probes[key] = f; }
    f.style.width = width + 'px';
    return f;
  }
  function write(frame, str) {
    var d = frame.contentDocument; d.open(); d.write(str); d.close();
    /* a picture whose load was cut short by the previous rewrite gets one more try */
    [].forEach.call(d.images, function (im) { im.addEventListener('error', function retry() { im.removeEventListener('error', retry); var u = im.getAttribute('src'); if (u) setTimeout(function () { if (im.isConnected) { im.src = ''; im.setAttribute('src', u); } }, 120); }); });
    return d;
  }
  function load(key, width, files) { var f = probe(key, width); return write(f, compose(files).doc); }

  /* ---- comparing values the way a person would ---- */
  var LEN = /^(font-size|width|height|max-width|min-width|min-height|max-height|line-height|letter-spacing|gap|row-gap|column-gap|padding|margin|border-width|border-radius|top|left|right|bottom|flex-basis|grid-template-columns|font-weight|opacity|border-top-width|border-right-width|border-bottom-width|border-left-width|padding-top|padding-right|padding-bottom|padding-left|margin-top|margin-right|margin-bottom|margin-left|border-top-left-radius|border-top-right-radius|border-bottom-left-radius|border-bottom-right-radius|outline-width|aspect-ratio)$/;
  var EXPAND = {
    padding: ['padding-top', 'padding-right', 'padding-bottom', 'padding-left'], margin: ['margin-top', 'margin-right', 'margin-bottom', 'margin-left'],
    'border-radius': ['border-top-left-radius', 'border-top-right-radius', 'border-bottom-right-radius', 'border-bottom-left-radius'],
    border: ['border-top-width', 'border-top-style', 'border-top-color'], gap: ['row-gap', 'column-gap'], 'border-bottom': ['border-bottom-width', 'border-bottom-style', 'border-bottom-color'], 'border-left': ['border-left-width', 'border-left-style', 'border-left-color']
  };
  function nums(v) { return (String(v).match(/-?\d*\.?\d+/g) || []).map(parseFloat); }
  function attrNorm(v) { return String(v).replace(/\s+/g, '').toLowerCase().replace(/(\d)\.0+(?!\d)/g, '$1'); }
  function same(prop, a, b) {
    if (a === b) return true;
    if (prop === 'transition-property') return a.split(',').map(function (x) { return x.trim(); }).every(function (x) { return x === 'all' || b.indexOf(x) >= 0; }) && (b.split(',').every(function (x) { return a.indexOf('all') >= 0 || a.indexOf(x.trim()) >= 0; }));
    if (prop === 'font-family') return fam(a) === fam(b);
    if (LEN.test(prop) || /px/.test(a + b)) {
      var x = nums(a), y = nums(b); if (!x.length || x.length !== y.length) return false;
      var wa = String(a).replace(/-?\d*\.?\d+/g, '#'), wb = String(b).replace(/-?\d*\.?\d+/g, '#'); if (wa !== wb) return false;
      return x.every(function (v, i) { return Math.abs(v - y[i]) <= Math.max(1.01, Math.abs(y[i]) * .03); });
    }
    if (/color|background/.test(prop)) return rgb(a) === rgb(b);
    return String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
  }
  function fam(v) { return String(v).split(',')[0].replace(/["']/g, '').trim().toLowerCase(); }
  function rgb(v) { var m = /rgba?\(([^)]+)\)/.exec(v); if (!m) return String(v); var p = m[1].split(/[\s,/]+/).filter(Boolean).map(parseFloat); if (p.length > 3 && p[3] === 0) return 'transparent'; return p.slice(0, 3).map(Math.round).join(',') + (p.length > 3 && p[3] < 1 ? ',' + p[3].toFixed(2) : ''); }
  function hex(v) { var m = /rgba?\(([^)]+)\)/.exec(v); if (!m) return v; var p = m[1].split(/[\s,/]+/).filter(Boolean).map(parseFloat); if (p.length > 3 && p[3] === 0) return 'transparent'; return '#' + p.slice(0, 3).map(function (x) { return ('0' + Math.round(x).toString(16)).slice(-2); }).join('').toUpperCase() + (p.length > 3 && p[3] < 1 ? ' (' + Math.round(p[3] * 100) + '%)' : ''); }
  function pretty(prop, v) {
    if (/color/.test(prop) || prop === 'background-color') return hex(v);
    if (prop === 'font-family') return fam(v);
    return String(v).replace(/(\d+\.\d{2})\d+/g, '$1');
  }
  function shorthand(prop, cs) {
    var parts = EXPAND[prop].map(function (p) { return cs.getPropertyValue(p); });
    if (prop === 'border' || prop === 'border-bottom' || prop === 'border-left') return parts[0] + ' ' + parts[1] + ' ' + hex(parts[2]);
    if (parts.length === 2) return parts[0] === parts[1] ? parts[0] : parts.join(' ');
    var t = parts[0], r = parts[1], b = parts[2], l = parts[3];
    if (t === r && r === b && b === l) return t; if (t === b && r === l) return t + ' ' + r; if (r === l) return t + ' ' + r + ' ' + b; return parts.join(' ');
  }
  function textOf(el) { return (el.textContent || '').replace(/[‘’ʻʼ`´']/g, "'").replace(/\s+/g, ' ').trim().toLowerCase(); }
  function looseText(s) { return s.replace(/[^\p{L}\p{N}]+/gu, ''); }

  /* ---- the comparison ----
     w: { s: selector, all: compare every match, t: same text, a: [attrs equal], ae: [attrs present], p: [css props], vp: 'phone', n: names } */
  function check(order, files, lang, task) {
    task = task || order; var watch = task.watch || [], items = [], vps = { desk: 1024 }; watch.forEach(function (w) { if (w.vp === 'phone') vps.phone = 390; });
    var docs = {}; Object.keys(vps).forEach(function (k) { docs[k] = { me: load('me-' + k, vps[k], files), it: task.target ? load('it-' + k, vps[k], task.target) : null }; });
    var L = function (o) { return !o ? '' : typeof o === 'string' ? o : (o[lang] || o.e || ''); };
    var W = window.UXW && window.UXW[lang] ? window.UXW[lang] : {};
    var css = compose(files).linked;
    if (task.target && files.css && files.css.trim() && /style\.css/.test(task.target.html) && !css) items.push({ ok: false, key: 'link', label: W.ckLink || 'Link style.css in <head>', hint: '<link rel="stylesheet" href="style.css">' });
    if (task.target) watch.forEach(function (w, wi) {
      var D = docs[w.vp || 'desk'], name = L(w.n) || w.s, A = [].slice.call(D.me.querySelectorAll(w.s)), B = [].slice.call(D.it.querySelectorAll(w.s));
      var vpTag = w.vp === 'phone' ? ' 📱' : '';
      if (!B.length) return;
      var pairs = w.all ? B.map(function (b, i) { return [A[i], b, i]; }) : [[A[0], B[0], 0]];
      if (w.all && A.length !== B.length) items.push({ ok: false, key: wi + 'n', sel: w.s, label: name + vpTag, what: (W.ckCount || 'how many') , want: String(B.length), got: String(A.length) });
      pairs.forEach(function (pr) {
        var a = pr[0], b = pr[1], nm = name + (w.all && B.length > 1 ? ' ' + (pr[2] + 1) : '') + vpTag, k = wi + ':' + pr[2];
        if (!a) {
          var lastSel = w.s.split(/\s*[+>~\s]\s*/).pop(), there = lastSel !== w.s && D.me.querySelector(lastSel);
          if (there) { items.push({ ok: false, key: k + 'x', sel: lastSel, idx: 0, label: nm, what: W.ckMove || 'in the wrong place', want: '', got: '' }); return; }
          if (!w.all || A.length === B.length) items.push({ ok: false, key: k + 'x', sel: w.s, idx: pr[2], label: nm, what: W.ckAdd || 'add it', want: '<' + b.tagName.toLowerCase() + '>', got: '—', missing: true }); else items.push({ ok: false, key: k + 'x', sel: w.s, idx: pr[2], label: nm, what: W.ckAdd || 'add it', missing: true, want: '<' + b.tagName.toLowerCase() + '>' }); return; }
        if (!w.t && !w.a && !w.ae && !w.p && !w.nz && !w.lk) items.push({ ok: true, key: k + 'h', sel: w.s, idx: pr[2], label: nm, what: '', want: '', got: '' });
        if (w.t) { var ok = looseText(textOf(a)) === looseText(textOf(b)); items.push({ ok: ok, key: k + 't', sel: w.s, idx: pr[2], label: nm, what: W.ckText || 'text', want: '“' + (b.textContent || '').replace(/\s+/g, ' ').trim() + '”', got: '“' + (a.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60) + '”' }); }
        (w.a || []).forEach(function (at) { var va = (a.getAttribute(at) || '').trim(), vb = (b.getAttribute(at) || '').trim(); items.push({ ok: attrNorm(va) === attrNorm(vb), key: k + 'a' + at, sel: w.s, idx: pr[2], label: nm, what: at + '=', want: '"' + vb + '"', got: va ? '"' + va + '"' : '—' }); });
        (w.ae || []).forEach(function (at) { var va = (a.getAttribute(at) || '').trim(); items.push({ ok: !!va, key: k + 'e' + at, sel: w.s, idx: pr[2], label: nm, what: at, want: W.ckAny || 'write something', got: va ? '✓' : '—' }); });
        /* nz: any non-zero value will do (e.g. "rounded", "some room inside") */
        (w.nz || []).forEach(function (p) {
          var ca = D.me.defaultView.getComputedStyle(a), cb = D.it.defaultView.getComputedStyle(b), q = EXPAND[p] || [p];
          var has = q.some(function (x) { return nums(ca.getPropertyValue(x)).some(function (v) { return v > 0; }); });
          items.push({ ok: has, key: k + 'z' + p, sel: w.s, idx: pr[2], label: nm, prop: p, what: p, want: shorthand(p, cb), got: shorthand(p, ca) });
        });
        /* lk: a label must be linked to a real field on the page */
        if (w.lk) { var f = (a.getAttribute('for') || '').trim(), tgt = f && D.me.getElementById(f), okl = !!(tgt && /^(input|textarea|select)$/i.test(tgt.tagName)) || !!a.querySelector('input,textarea,select');
          items.push({ ok: okl, key: k + 'l', sel: w.s, idx: pr[2], label: nm, what: 'for', want: W.ckLinked || 'for = the id of its field', got: f ? 'for="' + f + '"' : '—' }); }
        if (w.p) {
          var ca = D.me.defaultView.getComputedStyle(a), cb = D.it.defaultView.getComputedStyle(b);
          w.p.forEach(function (p) {
            var ok2, want, got;
            if (EXPAND[p]) { ok2 = EXPAND[p].every(function (q) { return same(q, ca.getPropertyValue(q), cb.getPropertyValue(q)); }); want = shorthand(p, cb); got = shorthand(p, ca); }
            else { ok2 = same(p, ca.getPropertyValue(p), cb.getPropertyValue(p)); want = pretty(p, cb.getPropertyValue(p)); got = pretty(p, ca.getPropertyValue(p)); }
            items.push({ ok: ok2, key: k + 'p' + p, sel: w.s, idx: pr[2], label: nm, prop: p, what: p, want: want, got: got });
          });
        }
      });
    });
    (task.rules || []).forEach(function (r, ri) { var res = RULES[r.k] ? RULES[r.k](docs.desk.me, files, r) : false; items.push({ ok: !!res, key: 'r' + ri, label: L(r.n), what: '', want: '', got: '' }); });
    var okN = items.filter(function (x) { return x.ok; }).length;
    return { items: items, score: items.length ? okN / items.length : 0, ok: okN, total: items.length };
  }
  /* checks for the free projects, where there is no sketch to copy */
  var RULES = {
    has: function (d, f, r) { return d.querySelectorAll(r.s).length >= (r.min || 1); },
    flex: function (d) { return [].some.call(d.querySelectorAll('body *'), function (e) { return /flex|grid/.test(d.defaultView.getComputedStyle(e).display); }); },
    media: function (d, f) { return /@media[^{]*max-width|@media[^{]*min-width/.test(f.css || '') || /@media/.test(f.html || ''); },
    hover: function (d, f) { return /:hover/.test((f.css || '') + (f.html || '')); },
    linked: function (d, f) { return compose(f).linked && !!(f.css || '').trim(); },
    alt: function (d) { var im = d.querySelectorAll('img'); return im.length > 0 && [].every.call(im, function (i) { return (i.getAttribute('alt') || '').trim(); }); },
    lang: function (d) { return !!(d.documentElement.getAttribute('lang') || '').trim(); },
    title: function (d) { return !!(d.title || '').trim(); },
    colors: function (d) { var set = {}; [].forEach.call(d.querySelectorAll('body, body *'), function (e) { var c = d.defaultView.getComputedStyle(e); set[c.color] = 1; if (c.backgroundColor !== 'rgba(0, 0, 0, 0)') set[c.backgroundColor] = 1; }); return Object.keys(set).length >= 3; }
  };

  /* ======================================================================= the stage */
  function Stage(host, o) {
    this.o = o || {}; this.host = host; this.width = 1024; this.ghostMode = 'off'; this.x = false; this.pick = true; this.mix = .5;
    host.classList.add('ux-stage');
    host.innerHTML = '<div class="st-view"><div class="st-scale"><iframe class="st-me" sandbox="allow-same-origin" title="preview"></iframe><iframe class="st-it" sandbox="allow-same-origin" title="sketch" aria-hidden="true" tabindex="-1"></iframe><div class="st-ov" aria-hidden="true"></div></div><div class="st-swipe" hidden><i></i></div></div>';
    this.view = host.querySelector('.st-view'); this.sc = host.querySelector('.st-scale'); this.fm = host.querySelector('.st-me'); this.fi = host.querySelector('.st-it'); this.ov = host.querySelector('.st-ov'); this.sw = host.querySelector('.st-swipe');
    var self = this;
    this.ro = window.ResizeObserver ? new ResizeObserver(function () { self.fit(); }) : null; if (this.ro) this.ro.observe(this.view); else window.addEventListener('resize', function () { self.fit(); });
    this.bindSwipe();
  }
  var SP = Stage.prototype;
  SP.fit = function () {
    var r = this.view.getBoundingClientRect(); if (!r.width) return;
    var s = Math.min(1, (r.width - (this.width < 600 ? 24 : 0)) / this.width); this.scale = s;
    var h = r.height / s;
    this.sc.style.width = this.width + 'px'; this.sc.style.height = h + 'px'; this.sc.style.transform = 'scale(' + s + ')';
    this.sc.style.left = Math.max(0, (r.width - this.width * s) / 2) + 'px';
    this.view.classList.toggle('phone', this.width < 600);
    this.drawOv();
  };
  SP.setWidth = function (w) { this.width = w; this.fit(); this.syncScroll(); };
  SP.render = function (files) {
    this.files = files; var win = this.fm.contentWindow, y = win ? win.scrollY : 0, x = win ? win.scrollX : 0;
    var c = compose(files, { instrument: true, help: true }), d = write(this.fm, c.doc); this.doc = d; this.linked = c.linked;
    if (this.x) d.documentElement.setAttribute('data-ux-x', '');
    try { d.defaultView.scrollTo(x, y); } catch (e) {}
    this.bindDoc(d);
    if (this.sel != null) { var el = d.querySelector('[data-u="' + this.sel + '"]'); if (el) { el.setAttribute('data-ux-sel', ''); this.selEl = el; } else { this.sel = null; this.selEl = null; } }
    var self = this; [].forEach.call(d.images, function (im) { if (!im.complete) im.addEventListener('load', function () { self.drawOv(); }); });
    this.drawOv(); if (this.o.onRender) this.o.onRender(d);
  };
  SP.target = function (files) { this.tfiles = files; write(this.fi, compose(files).doc); this.syncScroll(); };
  SP.bindDoc = function (d) {
    var self = this;
    d.addEventListener('click', function (e) { e.preventDefault(); var el = e.target.closest ? e.target.closest('[data-u]') : null; if (el && self.pick) self.select(el); }, true);
    d.addEventListener('submit', function (e) { e.preventDefault(); }, true);
    d.addEventListener('mouseover', function (e) { var el = e.target.closest && e.target.closest('[data-u]'); if (self.hov) self.hov.removeAttribute('data-ux-hov'); self.hov = el && el !== self.selEl ? el : null; if (self.hov) self.hov.setAttribute('data-ux-hov', ''); if (self.x) { self.xEl = el; self.drawOv(); } });
    d.addEventListener('mouseleave', function () { if (self.hov) self.hov.removeAttribute('data-ux-hov'); self.hov = null; });
    d.addEventListener('scroll', function () { self.syncScroll(); self.drawOv(); }, { passive: true });
  };
  SP.syncScroll = function () { try { var w = this.fm.contentWindow, t = this.fi.contentWindow; if (w && t) t.scrollTo(w.scrollX, w.scrollY); } catch (e) {} };
  SP.select = function (el) {
    if (this.selEl) this.selEl.removeAttribute('data-ux-sel');
    this.selEl = el; this.sel = el ? el.getAttribute('data-u') : null;
    if (el) el.setAttribute('data-ux-sel', '');
    this.drawOv(); if (this.o.onPick) this.o.onPick(el, el ? +el.getAttribute('data-u') : null);
  };
  SP.selectAt = function (offset) { if (!this.doc) return; var best = null, bo = -1; [].forEach.call(this.doc.querySelectorAll('[data-u]'), function (e) { var u = +e.getAttribute('data-u'); if (u <= offset && u > bo) { bo = u; best = e; } }); if (best && best !== this.selEl) { if (this.hov) this.hov.removeAttribute('data-ux-hov'); this.hov = best; best.setAttribute('data-ux-hov', ''); clearTimeout(this.ht); var h = best; this.ht = setTimeout(function () { h.removeAttribute('data-ux-hov'); }, 1400); } };
  SP.xray = function (on) { this.x = on; if (this.doc) { if (on) this.doc.documentElement.setAttribute('data-ux-x', ''); else this.doc.documentElement.removeAttribute('data-ux-x'); } this.drawOv(); };
  SP.ghost = function (mode) {
    this.ghostMode = mode; this.fi.className = 'st-it ' + mode; this.sw.hidden = mode !== 'swipe';
    this.applyMix(); this.syncScroll();
  };
  SP.applyMix = function () { if (this.ghostMode === 'swipe') { this.fi.style.clipPath = 'inset(0 0 0 ' + (this.mix * 100) + '%)'; this.sw.style.left = (this.mix * 100) + '%'; } else this.fi.style.clipPath = ''; };
  SP.bindSwipe = function () {
    var self = this, sw = this.sw, drag = false;
    sw.addEventListener('pointerdown', function (e) { drag = true; sw.setPointerCapture(e.pointerId); e.preventDefault(); });
    sw.addEventListener('pointermove', function (e) { if (!drag) return; var r = self.view.getBoundingClientRect(), sr = self.sc.getBoundingClientRect(); self.mix = Math.max(0, Math.min(1, (e.clientX - sr.left) / sr.width)); self.applyMix(); });
    sw.addEventListener('pointerup', function () { drag = false; }); sw.addEventListener('pointercancel', function () { drag = false; });
  };
  /* overlays: the box model of what you point at, and the sketch's boxes for what is still different */
  SP.drawOv = function () {
    var ov = this.ov, h = '', d = this.doc; if (!d) { ov.innerHTML = ''; return; }
    var el = this.selEl || (this.x ? this.xEl : null);
    if (el && el.ownerDocument === d && d.contains(el)) {
      var r = el.getBoundingClientRect(), cs = d.defaultView.getComputedStyle(el), px = function (p) { return parseFloat(cs.getPropertyValue(p)) || 0; };
      var m = [px('margin-top'), px('margin-right'), px('margin-bottom'), px('margin-left')], p = [px('padding-top'), px('padding-right'), px('padding-bottom'), px('padding-left')], b = [px('border-top-width'), px('border-right-width'), px('border-bottom-width'), px('border-left-width')];
      var box = function (x, y, w, hh, cls, lab) { return '<i class="bx ' + cls + '" style="left:' + x + 'px;top:' + y + 'px;width:' + Math.max(0, w) + 'px;height:' + Math.max(0, hh) + 'px">' + (lab || '') + '</i>'; };
      h += box(r.left - m[3], r.top - m[0], r.width + m[1] + m[3], r.height + m[0] + m[2], 'mg', m.some(Boolean) ? '<em>margin ' + uniq(m) + '</em>' : '');
      h += box(r.left, r.top, r.width, r.height, 'bd', '');
      h += box(r.left + b[3], r.top + b[0], r.width - b[1] - b[3], r.height - b[0] - b[2], 'pd', p.some(Boolean) ? '<em>padding ' + uniq(p) + '</em>' : '');
      h += box(r.left + b[3] + p[3], r.top + b[0] + p[0], r.width - b[1] - b[3] - p[1] - p[3], r.height - b[0] - b[2] - p[0] - p[2], 'ct', '');
      h += '<b class="bx-tag" style="left:' + r.left + 'px;top:' + Math.max(0, r.top - 22) + 'px">' + tagName(el) + ' <small>' + Math.round(r.width) + '×' + Math.round(r.height) + '</small></b>';
    }
    (this.marks || []).forEach(function (mk) { h += '<i class="bx want" style="left:' + mk.x + 'px;top:' + mk.y + 'px;width:' + mk.w + 'px;height:' + mk.h + 'px"></i>'; });
    ov.innerHTML = h;
  };
  /* point at where something should be, using the sketch's own layout */
  SP.markTarget = function (sel, idx) {
    this.marks = [];
    if (sel) { try { var t = this.fi.contentDocument, el = t && t.querySelectorAll(sel)[idx || 0]; if (el) { var r = el.getBoundingClientRect(); this.marks.push({ x: r.left, y: r.top, w: r.width, h: r.height }); var me = this.doc && this.doc.querySelectorAll(sel)[idx || 0]; if (!me) this.fm.contentWindow.scrollTo(0, Math.max(0, r.top + this.fm.contentWindow.scrollY - 80)); } } catch (e) {} }
    this.drawOv();
  };
  function uniq(a) { var s = a.map(function (v) { return Math.round(v); }); return s[0] === s[1] && s[1] === s[2] && s[2] === s[3] ? s[0] : s.join(' '); }
  function tagName(el) { return el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.classList && el.classList.length ? '.' + [].join.call(el.classList, '.') : ''); }

  /* which CSS rules shape an element, and where their values live in style.css */
  function rulesFor(el, css) {
    var out = [], win = el.ownerDocument.defaultView;
    parseCss(css || '').forEach(function (r) {
      var ok = false; try { ok = el.matches(r.sel); } catch (e) {}
      if (ok && r.media) { var mq = r.media.replace(/^@media\s*/i, ''); try { ok = win.matchMedia(mq).matches; } catch (e) { ok = false; } }
      if (ok) out.push(r);
    });
    return out;
  }
  window.UXM = { compose: compose, instrument: instrument, parseCss: parseCss, check: check, Stage: Stage, rulesFor: rulesFor, hex: hex, tagName: tagName, load: load };
})();
