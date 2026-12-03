/* Ustaxona — learn to build websites by building them for the shops on one street.
   State: localStorage "ustaxona.v1" (synced with c-ID); build replays: "ustaxona.tl" (this device only). */
(function () {
  'use strict';
  var KEY = 'ustaxona.v1', TLKEY = 'ustaxona.tl';
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var app = $('#app');

  function blank() { return { v: 1, lang: '', studio: '', welcomed: 0, onboard: 0, earned: 0, done: {}, drafts: {}, tools: {}, cur: null, prefs: { fs: 14, ghost: 'ghost', xray: 0, width: 1024 } }; }
  function load() { var s = null; try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {} if (!s || s.v !== 1) return blank(); var b = blank(); Object.keys(b).forEach(function (k) { if (s[k] == null) s[k] = b[k]; }); s.prefs = Object.assign(b.prefs, s.prefs); return s; }
  var S = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} document.dispatchEvent(new CustomEvent('cid:changed')); }
  var TL = (function () { try { return JSON.parse(localStorage.getItem(TLKEY) || '{}') || {}; } catch (e) { return {}; } })();
  function saveTL() { try { localStorage.setItem(TLKEY, JSON.stringify(TL)); } catch (e) { var ks = Object.keys(TL); if (ks.length) { delete TL[ks[0]]; saveTL(); } } }
  function L() { if (/^[uer]$/.test(S.lang)) return S.lang; var s = {}; try { s = JSON.parse(localStorage.getItem('clive.settings') || '{}') || {}; } catch (e) {} var l = (s.lang || navigator.language || 'uz').slice(0, 2); return l === 'en' ? 'e' : l === 'ru' ? 'r' : 'u'; }
  function t(k) { var w = window.UXW[L()] || window.UXW.e; return w[k] != null ? w[k] : (window.UXW.e[k] || k); }
  function tf(k, o) { return String(t(k)).replace(/\{(\w+)\}/g, function (m, x) { return o[x] != null ? o[x] : m; }); }
  var DATA = null;
  function data() { if (!DATA || DATA.lang !== L()) { DATA = window.UXO.build(L()); DATA.lang = L(); } return DATA; }
  function order(id) { return data().orders.filter(function (o) { return o.id === id; })[0]; }
  function shop(id) { return data().shops.filter(function (s) { return s.id === id; })[0]; }
  function money(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ' + data().sum; }
  document.documentElement.lang = { u: 'uz', e: 'en', r: 'ru' }[L()];

  /* progress */
  function isDone(id) { return !!S.done[id]; }
  function nextOrder() { var os = data().orders; for (var i = 0; i < os.length; i++) if (!isDone(os[i].id)) return os[i]; return null; }
  function dev() { return !!(window.CliveDev && window.CliveDev.on()); }
  document.addEventListener('clive:dev', function () { location.reload(); });
  function unlocked(o) { if (dev()) return true; var os = data().orders; return o.n === 0 || isDone(os[o.n - 1].id) || isDone(o.id); }
  function shopState(sid) { var os = data().orders.filter(function (o) { return o.shop === sid; }), d = os.filter(function (o) { return isDone(o.id); }).length; return { orders: os, done: d, all: os.length, open: os.some(unlocked), finished: d === os.length }; }
  var RANKS = [[0, 'rank0'], [600000, 'rank1'], [1600000, 'rank2'], [3200000, 'rank3']];
  function rank() { if (isDone('z1')) return { k: 'rank4', i: 4 }; var r = RANKS[0], i = 0; RANKS.forEach(function (x, j) { if (S.earned >= x[0]) { r = x; i = j; } }); return { k: r[1], i: i, next: RANKS[i + 1] }; }

  /* ---------------- small UI parts ---------------- */
  var tt = 0;
  function toast(s) { var el = $('#toast'); if (!el) { el = document.createElement('div'); el.id = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); } el.textContent = s; el.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { el.classList.remove('on'); }, 2200); }
  function sheet(html, cls) { var d = document.createElement('div'); d.className = 'sheet-bg'; d.innerHTML = '<div class="sheet ' + (cls || '') + '" role="dialog" aria-modal="true"><i class="grab"></i>' + html + '</div>'; document.body.appendChild(d); requestAnimationFrame(function () { d.classList.add('on'); }); d.addEventListener('click', function (e) { if (e.target === d) closeSheet(d); }); return d; }
  function closeSheet(d) { if (!d) return; d.classList.remove('on'); setTimeout(function () { d.remove(); }, 260); }
  function ask(title, text, okL, danger) { return new Promise(function (ok) { var d = sheet('<h3>' + esc(title) + '</h3>' + (text ? '<p class="sub">' + esc(text) + '</p>' : '') + '<div class="row2"><button class="btn" data-a="0">' + esc(t('cancel')) + '</button><button class="btn ' + (danger ? 'danger' : 'pri') + '" data-a="1">' + esc(okL || t('yes')) + '</button></div>', 'small'); $$('[data-a]', d).forEach(function (b) { b.onclick = function () { closeSheet(d); ok(b.getAttribute('data-a') === '1'); }; }); }); }
  function copy(s) { (navigator.clipboard ? navigator.clipboard.writeText(s) : Promise.reject()).then(function () { toast(t('copied')); }).catch(function () { var a = document.createElement('textarea'); a.value = s; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); toast(t('copied')); } catch (e) {} a.remove(); }); }
  var LOGO = '<svg class="logo" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="13" fill="#1B1C22"/><path d="M11 33V19l13-8 13 8v14" fill="none" stroke="#FFB547" stroke-width="3" stroke-linejoin="round"/><path d="M19 22l-4 4 4 4M29 22l4 4-4 4M26 20l-4 12" fill="none" stroke="#5CC8FF" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 37h32" stroke="#FFB547" stroke-width="3" stroke-linecap="round"/></svg>';
  var IC = {
    street: '<path d="M3 21V10l5-4 5 4v11M13 21V6l4-3 4 3v15M2 21h20M6 14h4M15 9h4M15 13h4"/>', tools: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>', folio: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 4v5"/>', me: '<circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5c1.4-3.6 4.3-5.5 7.5-5.5s6.1 1.9 7.5 5.5"/>',
    back: '<path d="M15 5l-7 7 7 7"/>', eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', ghost: '<path d="M5 20V10a7 7 0 0 1 14 0v10l-2.5-2-2.3 2-2.2-2-2.2 2-2.3-2z"/><circle cx="9.5" cy="10" r="1"/><circle cx="14.5" cy="10" r="1"/>', swipe: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 2v20M9 9l-3 3 3 3M15 9l3 3-3 3"/>',
    xray: '<rect x="3" y="3" width="18" height="18" rx="2"/><rect x="7" y="7" width="10" height="10" rx="1"/><rect x="10" y="10" width="4" height="4"/>', desk: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>', phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>', bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1.1 2h5c.1-.8.5-1.5 1.1-2A6 6 0 0 0 12 3z"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', send: '<path d="M21.5 2.5L10.5 13.5M21.5 2.5l-7 19-4-8.5-8.5-4z"/>', code: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>', chat: '<path d="M4 5h16v11H9l-5 4z"/>', play: '<path d="M7 4l13 8-13 8z"/>', target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>', plus: '<path d="M12 5v14M5 12h14"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>', lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'
  };
  function ic(n) { return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + IC[n] + '</svg>'; }

  /* ---------------- routing ---------------- */
  var leaveFn = null;
  function leave() { $$('.sheet-bg').forEach(function (d) { d.remove(); }); if (leaveFn) { try { leaveFn(); } catch (e) {} leaveFn = null; } }
  function route() {
    leave(); var h = (location.hash || '#street').slice(1), m;
    if (!S.welcomed) return welcome();
    if ((m = /^o\/(\w+)$/.exec(h))) { var o = order(m[1]); if (o && unlocked(o)) return workshop(o); }
    if (h === 'tools') return toolsScreen();
    if (h === 'folio') return folioScreen();
    if ((m = /^p\/(\w+)$/.exec(h))) return pageView(m[1]);
    if (h === 'me') return meScreen();
    return streetScreen();
  }
  window.addEventListener('hashchange', route);
  function shell(tab, inner) {
    app.className = 'app';
    var r = rank();
    app.innerHTML = '<header class="top"><a class="brand" href="#street">' + LOGO + '<b>Ustaxona</b></a><span class="earn" title="' + esc(t('earned')) + '"><i>🪙</i><b>' + esc(money(S.earned)) + '</b></span></header><main class="scr in">' + inner + '</main>' +
      '<nav class="tabs">' + [['street', 'street'], ['tools', 'tools'], ['folio', 'folio'], ['me', 'me']].map(function (x) { return '<a href="#' + x[0] + '"' + (tab === x[0] ? ' aria-current="page"' : '') + '>' + ic(x[1]) + '<span>' + esc(t(x[1])) + '</span></a>'; }).join('') + '</nav>';
    window.scrollTo(0, 0);
  }

  /* ---------------- welcome ---------------- */
  function welcome() {
    app.className = 'app solo';
    app.innerHTML = '<section class="welcome"><div class="wstreet">' + streetSvg(true) + '</div><div class="wcard">' + LOGO + '<h1>' + esc(t('welcomeH')) + '</h1><p>' + esc(t('welcomeP')) + '</p>' +
      '<div class="seg">' + [['u', 'O‘zbekcha'], ['e', 'English'], ['r', 'Русский']].map(function (l) { return '<button data-l="' + l[0] + '" class="' + (L() === l[0] ? 'on' : '') + '">' + l[1] + '</button>'; }).join('') + '</div>' +
      '<label class="fld"><span>' + esc(t('studioQ')) + '</span><input id="studio" maxlength="28" placeholder="' + esc(t('studioPh')) + '" value="' + esc(S.studio) + '"></label><button class="btn pri big" id="go">' + esc(t('open')) + ' →</button></div></section>';
    $$('[data-l]').forEach(function (b) { b.onclick = function () { S.lang = b.getAttribute('data-l'); S.studio = $('#studio').value; save(); document.documentElement.lang = { u: 'uz', e: 'en', r: 'ru' }[L()]; welcome(); }; });
    $('#go').onclick = function () { S.studio = $('#studio').value.trim().slice(0, 28); S.welcomed = 1; S.lang = L(); save(); location.hash = 'street'; route(); };
  }

  /* ---------------- the street ---------------- */
  function facade(sh, x, st, cur) {
    var c = sh.color, lit = st.finished, open = st.open, w = 168, h = 196, y = 240 - h, door = cur ? '#FFE3A3' : lit ? '#FFD58A' : '#2A2522';
    var win = function (wx) { return '<rect x="' + wx + '" y="' + (y + 66) + '" width="44" height="40" rx="4" fill="' + (lit ? 'url(#glow)' : open ? '#33435A' : '#2A2C33') + '"/><path d="M' + (wx + 22) + ' ' + (y + 66) + 'v40M' + wx + ' ' + (y + 86) + 'h44" stroke="' + c + '" stroke-width="3"/>'; };
    var g = '<g class="fac' + (open ? '' : ' shut') + (cur ? ' cur' : '') + (lit ? ' lit' : '') + '" data-shop="' + sh.id + '" transform="translate(' + x + ' 0)" tabindex="0" role="button" aria-label="' + esc(sh.name) + '">' +
      '<rect x="0" y="' + y + '" width="' + w + '" height="' + h + '" rx="6" fill="' + c + '"/><rect x="0" y="' + y + '" width="' + w + '" height="' + h + '" rx="6" fill="url(#shade)"/>' +
      '<path d="M-8 ' + (y + 52) + 'h' + (w + 16) + 'l-10 16h-' + (w - 4) + 'z" fill="' + sh.sign + '" opacity=".95"/>' + [0, 1, 2, 3, 4, 5, 6].map(function (k) { return '<path d="M' + (-4 + k * 25) + ' ' + (y + 68) + 'q12 10 24 0" fill="' + (k % 2 ? c : sh.sign) + '" opacity=".9"/>'; }).join('') +
      '<rect x="14" y="' + (y + 12) + '" width="' + (w - 28) + '" height="32" rx="6" fill="#16171C"/><text x="' + (w / 2) + '" y="' + (y + 33) + '" text-anchor="middle" class="fsign" fill="' + sh.sign + '">' + esc(sh.name.length > 16 ? sh.name.slice(0, 15) + '…' : sh.name) + '</text>' +
      win(14) + win(w - 58) + '<rect x="' + (w / 2 - 20) + '" y="' + (y + 120) + '" width="40" height="' + (h - 120) + '" rx="3" fill="' + door + '"/><circle cx="' + (w / 2 + 12) + '" cy="' + (y + 160) + '" r="2.5" fill="' + c + '"/>' +
      '<text x="' + (w / 2) + '" y="' + (y + 150) + '" text-anchor="middle" font-size="22">' + sh.icon + '</text>' +
      (open ? '' : '<g transform="translate(' + (w / 2 - 14) + ' ' + (y + 74) + ')"><rect width="28" height="22" rx="5" fill="#0D0E12" opacity=".8"/><text x="14" y="16" text-anchor="middle" font-size="13">🔒</text></g>') +
      '<g class="prog" transform="translate(' + (w / 2) + ' ' + (y - 14) + ')">' + st.orders.map(function (o, i) { return '<circle cx="' + ((i - (st.all - 1) / 2) * 14) + '" r="4.5" fill="' + (isDone(o.id) ? '#FFB547' : '#3A3C46') + '"/>'; }).join('') + '</g>' +
      (cur ? '<g class="pin" transform="translate(' + (w / 2) + ' ' + (y - 40) + ')"><path d="M0 14c-8-9-12-14-12-20a12 12 0 0 1 24 0c0 6-4 11-12 20z" fill="#FFB547"/><circle cy="-6" r="4.5" fill="#1B1C22"/></g>' : '') +
      '</g>';
    return g;
  }
  function streetSvg(deco) {
    var D = data(), sx = 40, gap = 46, W = sx * 2 + D.shops.length * 168 + (D.shops.length - 1) * gap, nx = nextOrder(), curShop = nx ? nx.shop : null;
    var s = '<svg class="street" viewBox="0 0 ' + W + ' 300" preserveAspectRatio="xMinYMid meet" role="img" aria-label="' + esc(t('street')) + '"><defs><linearGradient id="sky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#1B1F3A"/><stop offset=".6" stop-color="#5B3A62"/><stop offset="1" stop-color="#E7895A"/></linearGradient><radialGradient id="glow"><stop offset="0" stop-color="#FFF1C9"/><stop offset="1" stop-color="#FFB547"/></radialGradient><linearGradient id="shade" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".08"/><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient></defs>' +
      '<rect width="' + W + '" height="300" fill="url(#sky)"/>' + [[.07, 30], [.2, 52], [.33, 22], [.5, 40], [.62, 18], [.78, 46], [.9, 28]].map(function (p) { return '<circle cx="' + (p[0] * W) + '" cy="' + p[1] + '" r="1.4" fill="#fff" opacity=".7"/>'; }).join('') +
      '<circle cx="' + (W * .86) + '" cy="58" r="22" fill="#FFE7B0" opacity=".9"/>' +
      '<path d="M0 230 ' + Array.apply(null, Array(Math.ceil(W / 60))).map(function (_, i) { return 'L' + (i * 60 + 30) + ' ' + (200 + (i % 3) * 10) + ' L' + (i * 60 + 60) + ' 230'; }).join(' ') + ' V240 H0Z" fill="#2A2440" opacity=".6"/>';
    D.shops.forEach(function (sh, i) { var x = sx + i * (168 + gap); s += facade(sh, x, shopState(sh.id), !deco && sh.id === curShop); if (i < D.shops.length - 1) { var lx = x + 168 + gap / 2; s += '<g class="lamp"><rect x="' + (lx - 2) + '" y="150" width="4" height="90" fill="#22232A"/><circle cx="' + lx + '" cy="148" r="8" fill="#FFE3A3"/><circle cx="' + lx + '" cy="148" r="22" fill="#FFE3A3" opacity=".12"/></g>'; } });
    s += '<rect y="240" width="' + W + '" height="60" fill="#2B2D36"/><rect y="240" width="' + W + '" height="8" fill="#3A3D49"/><path d="M0 276h' + W + '" stroke="#4A4D5B" stroke-width="3" stroke-dasharray="26 22"/></svg>';
    return s;
  }
  function streetScreen() {
    var D = data(), nx = nextOrder(), r = rank(), cur = nx ? nx : null, doneN = Object.keys(S.done).length;
    var h = '<section class="hello"><div><small>' + esc(S.studio || 'Ustaxona') + '</small><h1>' + esc(t(r.k)) + '</h1>' + (r.next ? '<div class="rk"><i style="--p:' + Math.min(100, (S.earned - RANKS[r.i][0]) / (r.next[0] - RANKS[r.i][0]) * 100).toFixed(0) + '%"></i></div><p class="sub">' + esc(tf('nextRank', { r: t(r.next[1]) })) + ' · ' + money(r.next[0]) + '</p>' : '') + '</div><div class="hstat"><b>' + doneN + '/' + D.orders.length + '</b><small>' + esc(t('orders')) + '</small></div></section>' +
      '<div class="streetwrap" id="sw">' + streetSvg(false) + '</div>';
    if (cur) {
      var sh = shop(cur.shop), dr = S.drafts[cur.id];
      h += '<a class="curcard" href="#o/' + cur.id + '" style="--c:' + sh.color + ';--s:' + sh.sign + '"><div class="cc-av">' + sh.who.e + '</div><div class="cc-b"><small>' + esc(t('curOrder')) + ' · ' + esc(sh.kind) + '</small><b>' + esc(cur.title) + '</b><p>' + esc(sh.who.n) + ' — “' + esc(cur.brief[0].slice(0, 110)) + (cur.brief[0].length > 110 ? '…' : '') + '”</p><span class="cc-f">🪙 ' + money(cur.fee) + '</span></div><span class="btn pri">' + esc(dr ? t('cont') : t('start')) + ' →</span></a>';
    } else h += '<div class="grad card"><span>🎓</span><div><b>' + esc(t('gradH')) + '</b><p>' + esc(t('gradP')) + '</p></div><a class="btn pri" href="#folio">' + esc(t('folio')) + '</a></div>';
    h += '<h3 class="lab">' + esc(t('street')) + '</h3><div class="shops">' + D.shops.map(function (s) {
      var st = shopState(s.id); return '<button class="shoprow' + (st.open ? '' : ' shut') + (st.finished ? ' fin' : '') + '" data-shop="' + s.id + '" style="--c:' + s.color + ';--s:' + s.sign + '"><span class="sr-ic">' + s.icon + '</span><span class="sr-b"><b>' + esc(s.name) + '</b><small>' + esc(s.kind) + ' · ' + esc(s.who.n) + '</small></span><span class="sr-p">' + (st.open ? st.done + '/' + st.all : '🔒') + '</span></button>';
    }).join('') + '</div>';
    shell('street', h);
    var sw = $('#sw'), curG = $('.fac.cur', sw); if (curG && sw.scrollWidth > sw.clientWidth) { var bb = curG.getBoundingClientRect(), sr = sw.getBoundingClientRect(); sw.scrollLeft = bb.left - sr.left - sr.width / 2 + bb.width / 2; }
    $$('[data-shop]').forEach(function (b) { b.addEventListener('click', function () { shopSheet(b.getAttribute('data-shop')); }); b.addEventListener('keydown', function (e) { if (e.key === 'Enter') shopSheet(b.getAttribute('data-shop')); }); });
  }
  function shopSheet(sid) {
    var sh = shop(sid), st = shopState(sid);
    var d = sheet('<div class="shead" style="--c:' + sh.color + ';--s:' + sh.sign + '"><span>' + sh.icon + '</span><div><h3>' + esc(sh.name) + '</h3><p class="sub">' + esc(sh.kind) + ' · ' + esc(t('from')) + ': ' + sh.who.e + ' ' + esc(sh.who.n) + '</p></div></div><div class="olist">' + st.orders.map(function (o) {
      var u = unlocked(o), dn = isDone(o.id);
      return '<button class="orow' + (u ? '' : ' shut') + (dn ? ' fin' : '') + '" data-o="' + o.id + '"' + (u ? '' : ' disabled') + '><span class="on">' + (dn ? ic('check') : u ? (o.n + 1) : ic('lock')) + '</span><span class="ob"><b>' + esc(o.title) + '</b><small>' + esc(o.tool.title) + '</small></span><span class="of">' + (dn ? (S.done[o.id].perfect ? '⭐ ' : '') + esc(t('done')) : '🪙 ' + money(o.fee)) + '</span></button>';
    }).join('') + '</div>', 'tall');
    $$('[data-o]', d).forEach(function (b) { b.onclick = function () { closeSheet(d); location.hash = 'o/' + b.getAttribute('data-o'); }; });
  }

  /* ======================================================================= the workshop: one order */
  function startCode(o) {
    if (o.start) return { html: o.start.html, css: o.start.css || '' };
    var prev = data().orders[o.n - 1];
    if (prev && prev.shop === o.shop) {
      var own = S.done[prev.id] && S.done[prev.id].code; if (own) return { html: own.html, css: own.css || '' };
      var pt = prev.rev ? prev.rev.target : prev.target; return { html: pt.html, css: pt.css || '' };
    }
    return { html: '', css: '' };
  }
  function workshop(o) {
    var sh = shop(o.shop), draft = S.drafts[o.id], redo = isDone(o.id) && !draft;
    var W = { o: o, sh: sh, rev: draft ? !!draft.rev : false, code: draft ? { html: draft.html, css: draft.css || '' } : startCode(o), file: 'html', hints: draft ? draft.hints || 0 : 0, peek: draft ? draft.peek || 0 : 0, score: 0, res: null, tab: 'chat', lastSnap: 0 };
    if (o.files.indexOf('css') >= 0 && draft && draft.file) W.file = draft.file;
    function task() { return W.rev && o.rev ? { target: o.rev.target, watch: o.rev.watch || o.watch, rules: o.rules } : o; }
    app.className = 'app ws' + (o.files.length > 1 ? ' two' : '');
    app.innerHTML = '<header class="wtop"><a class="ib" href="#street" aria-label="' + esc(t('back')) + '">' + ic('back') + '</a><div class="wt"><small>' + sh.icon + ' ' + esc(sh.name) + ' · ' + (o.n + 1) + '/' + data().orders.length + '</small><b>' + esc(o.title) + '</b></div>' +
      '<div class="score" id="score" title="' + esc(t('match')) + '"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" class="sc-bg"/><circle cx="20" cy="20" r="16" class="sc-fg" id="scfg"/></svg><b id="scn">0%</b></div>' +
      '<button class="btn pri dl" id="dl" disabled>' + ic('send') + '<span>' + esc(t('deliver')) + '</span></button></header>' +
      '<div class="mtabs" role="tablist">' + [['chat', 'chat'], ['code', 'code'], ['page', 'eye']].map(function (x) { return '<button role="tab" data-tab="' + x[0] + '">' + ic(x[1]) + '<span>' + esc(t(x[0] === 'chat' ? 'chat' : x[0])) + '</span><i class="dot" hidden></i></button>'; }).join('') + '</div>' +
      '<main class="panes"><section class="pane p-chat" id="p-chat"><div class="chatlog" id="log"></div></section>' +
      '<section class="pane p-code" id="p-code"><div class="ftabs">' + o.files.map(function (f) { return '<button data-f="' + f + '">' + (f === 'html' ? 'index.html' : 'style.css') + '</button>'; }).join('') + '<span class="fsp"></span><span class="fhint">Tab ⇥</span></div><div class="edwrap"><div id="ed"></div></div><div class="keys" id="keys">' + ['<', '>', '/', '=', '"', '{', '}', ':', ';', '.', '#', '-', '(', ')', '⇥'].map(function (k) { return '<button data-k="' + esc(k) + '">' + esc(k) + '</button>'; }).join('') + '</div></section>' +
      '<section class="pane p-page" id="p-page"><div class="ptools"><div class="seg sm" id="gseg">' + [['off', 'eye', 'yours'], ['ghost', 'ghost', 'ghost'], ['swipe', 'swipe', 'swipe']].map(function (x) { return '<button data-g="' + x[0] + '" title="' + esc(t(x[2])) + '">' + ic(x[1]) + '<span>' + esc(t(x[2])) + '</span></button>'; }).join('') + '</div><span class="fsp"></span><button class="tgl2" id="xr" title="' + esc(t('xray')) + '">' + ic('xray') + '<span>' + esc(t('xray')) + '</span></button><div class="seg sm" id="wseg"><button data-w="1024" title="' + esc(t('desk')) + '">' + ic('desk') + '</button><button data-w="390" title="' + esc(t('phone')) + '">' + ic('phone') + '</button></div></div><div class="stagewrap"><div id="stage"></div></div><div class="insp" id="insp" hidden></div></section></main>';
    var stage = new UXM.Stage($('#stage'), { onPick: onPick });
    var ed = new UXE.Editor($('#ed'), { lang: W.file, value: W.code[W.file], onChange: onEdit, onCaret: function (pos) { if (W.file === 'html') stage.selectAt(pos); }, label: 'code' });
    document.documentElement.style.setProperty('--codefs', S.prefs.fs + 'px');
    if (o.free) { $('#gseg').hidden = true; }
    var tgt = task().target; if (tgt) stage.target(tgt);
    stage.setWidth(S.prefs.width || 1024); stage.ghost(o.free ? 'off' : S.prefs.ghost || 'ghost'); stage.xray(!!S.prefs.xray);
    var rT = 0, cT = 0;
    function files() { return { html: W.code.html, css: W.code.css }; }
    function onEdit(v) { W.code[W.file] = v; clearTimeout(rT); rT = setTimeout(function () { stage.render(files()); }, 90); clearTimeout(cT); cT = setTimeout(runCheck, 380); persist(); }
    var pT = 0; function persist() { clearTimeout(pT); pT = setTimeout(function () { S.drafts[o.id] = { html: W.code.html, css: W.code.css, rev: W.rev, hints: W.hints, peek: W.peek, file: W.file, at: Date.now() }; save(); }, 400); }
    function setFile(f) { W.file = f; ed.lang = f; ed.set(W.code[f]); ed.hideScrub(); $$('[data-f]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-f') === f); }); }
    $$('[data-f]').forEach(function (b) { b.onclick = function () { setFile(b.getAttribute('data-f')); ed.ta.focus(); }; });
    setFile(W.file);
    $$('#keys [data-k]').forEach(function (b) { b.addEventListener('pointerdown', function (e) { e.preventDefault(); }); b.onclick = function () { var k = b.getAttribute('data-k'); if (k === '⇥') ed.expandOrTab(); else ed.insert(k); }; });
    /* tabs on phones */
    function tab(x) { W.tab = x; app.setAttribute('data-tab', x); $$('[data-tab]').forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-tab') === x ? 'true' : 'false'); if (b.getAttribute('data-tab') === x) $('.dot', b).hidden = true; }); if (x === 'page') setTimeout(function () { stage.fit(); }, 30); }
    $$('[data-tab]').forEach(function (b) { b.onclick = function () { tab(b.getAttribute('data-tab')); }; });
    tab(draft ? 'code' : 'chat');
    /* page tools */
    function paintTools() { $$('#gseg [data-g]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-g') === stage.ghostMode); }); $$('#wseg [data-w]').forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-w') === stage.width); }); $('#xr').classList.toggle('on', stage.x); }
    $$('#gseg [data-g]').forEach(function (b) { b.onclick = function () { stage.ghost(b.getAttribute('data-g')); S.prefs.ghost = stage.ghostMode; save(); paintTools(); }; });
    $$('#wseg [data-w]').forEach(function (b) { b.onclick = function () { stage.setWidth(+b.getAttribute('data-w')); S.prefs.width = stage.width; save(); paintTools(); }; });
    $('#xr').onclick = function () { stage.xray(!stage.x); S.prefs.xray = stage.x ? 1 : 0; save(); paintTools(); };
    paintTools();
    /* the mirror: tap the page, land in the code */
    function onPick(el, off) {
      var box = $('#insp'); if (!el) { box.hidden = true; return; }
      var html = W.code.html, end = html.indexOf('>', off); if (end < 0) end = off + 1;
      if (W.file !== 'html' && o.files.length === 1) setFile('html');
      if (window.innerWidth > 860 || W.tab === 'code') { if (W.file === 'html') ed.reveal(off, end + 1); }
      inspector(el, off, end);
    }
    function inspector(el, off, end) {
      var box = $('#insp'), hasCss = o.files.indexOf('css') >= 0, rules = hasCss ? UXM.rulesFor(el, W.code.css) : [];
      var r = el.getBoundingClientRect();
      var h = '<div class="in-h"><b>&lt;' + esc(UXM.tagName(el)) + '&gt;</b><small>' + Math.round(r.width) + ' × ' + Math.round(r.height) + '</small><span class="fsp"></span><button class="lnk" id="in-code">' + ic('code') + esc(t('toCode')) + '</button><button class="ib sm" id="in-x" aria-label="' + esc(t('close')) + '">✕</button></div>';
      if (hasCss) {
        h += rules.length ? rules.map(function (ru, ri) { return '<div class="in-r"><code class="in-s" data-ri="' + ri + '">' + esc(ru.sel) + (ru.media ? ' <i>' + esc(ru.media) + '</i>' : '') + '</code>' + ru.decls.map(function (dc, di) { return '<div class="in-d"><span class="in-p">' + esc(dc.prop) + ':</span> ' + valueChips(dc, ri, di) + '</div>'; }).join('') + '</div>'; }).join('') : '<p class="in-none">' + esc(t('noRules')) + '</p>';
        h += '<form class="in-add" id="in-add"><input placeholder="' + esc(t('propPh')) + '" aria-label="' + esc(t('addProp')) + '" autocapitalize="off" spellcheck="false"><button class="ib sm" aria-label="' + esc(t('addProp')) + '">' + ic('plus') + '</button></form>';
      }
      box.innerHTML = h; box.hidden = false;
      $('#in-x').onclick = function () { stage.select(null); box.hidden = true; };
      $('#in-code').onclick = function () { if (W.file !== 'html') setFile('html'); tab('code'); setTimeout(function () { ed.reveal(off, end + 1); }, 60); };
      $$('.in-s', box).forEach(function (c) { c.onclick = function () { var ru = rules[+c.getAttribute('data-ri')]; if (W.file !== 'css') setFile('css'); tab('code'); setTimeout(function () { ed.reveal(ru.start, ru.close + 1); }, 60); }; });
      bindChips(box, rules, el, off, end);
      var add = $('#in-add'); if (add) add.onsubmit = function (e) {
        e.preventDefault(); var v = add.querySelector('input').value.trim().replace(/;+$/, ''); if (!/^[a-z-]+\s*:\s*.+$/i.test(v)) return;
        var css = W.code.css, ins;
        if (rules.length) { var ru = rules[rules.length - 1], close = ru.close, before = css.slice(0, close).replace(/\s*$/, ''); ins = before + '\n  ' + v + ';\n' + css.slice(close); }
        else { var sel = el.classList.length ? '.' + el.classList[0] : el.tagName.toLowerCase(); ins = css.replace(/\s*$/, '') + '\n\n' + sel + ' {\n  ' + v + ';\n}\n'; }
        W.code.css = ins; if (W.file === 'css') ed.set(ins, true); stage.render(files()); runCheck(); persist();
        var again = stage.doc.querySelector('[data-u="' + off + '"]'); if (again) { stage.select(again); }
      };
    }
    function valueChips(dc, ri, di) {
      var out = '', i = 0, v = dc.value, re = /#[0-9a-fA-F]{3,8}\b|-?\d*\.?\d+(?:px|rem|em|%|vh|vw|s|ms|deg|fr)?/g, m;
      while ((m = re.exec(v))) { out += esc(v.slice(i, m.index)); var isC = m[0][0] === '#'; out += '<span class="chip ' + (isC ? 'c' : 'n') + '" data-ri="' + ri + '" data-di="' + di + '" data-o="' + m.index + '" data-v="' + esc(m[0]) + '"' + (isC ? ' style="--sw:' + m[0] + '"' : '') + ' tabindex="0">' + esc(m[0]) + '</span>'; i = m.index + m[0].length; }
      return out + esc(v.slice(i));
    }
    function bindChips(box, rules, el, off, end) {
      $$('.chip.n', box).forEach(function (ch) {
        var dragging = false, x0 = 0, v0 = 0, unit = '', step = 1, abs = 0, len = 0;
        ch.addEventListener('pointerdown', function (e) {
          e.preventDefault(); ch.setPointerCapture(e.pointerId); dragging = true; x0 = e.clientX;
          var ru = rules[+ch.getAttribute('data-ri')], dc = ru.decls[+ch.getAttribute('data-di')], tok = ch.getAttribute('data-v'), mm = /^(-?\d*\.?\d+)(.*)$/.exec(tok);
          v0 = parseFloat(mm[1]); unit = mm[2]; step = unit === 'em' || unit === 'rem' || unit === 's' || (!unit && Math.abs(v0) <= 3) ? .1 : 1; abs = dc.vs + (+ch.getAttribute('data-o')); len = tok.length; ch.classList.add('drag');
        });
        ch.addEventListener('pointermove', function (e) {
          if (!dragging) return; var nv = v0 + Math.round((e.clientX - x0) / 3) * step; if (unit && unit !== 'deg' && nv < 0 && v0 >= 0) nv = 0;
          var txt = (step < 1 ? nv.toFixed(1).replace(/\.0$/, '') : String(nv)) + unit, css = W.code.css;
          W.code.css = css.slice(0, abs) + txt + css.slice(abs + len); len = txt.length; ch.textContent = txt;
          if (W.file === 'css') ed.set(W.code.css, true);
          stage.render(files());
        });
        var up = function () { if (!dragging) return; dragging = false; ch.classList.remove('drag'); runCheck(); persist(); var again = stage.doc.querySelector('[data-u="' + off + '"]'); if (again) { stage.select(again); } };
        ch.addEventListener('pointerup', up); ch.addEventListener('pointercancel', up);
      });
      $$('.chip.c', box).forEach(function (ch) {
        ch.addEventListener('click', function () {
          var ru = rules[+ch.getAttribute('data-ri')], dc = ru.decls[+ch.getAttribute('data-di')], tok = ch.getAttribute('data-v'), abs = dc.vs + (+ch.getAttribute('data-o'));
          var inp = document.createElement('input'); inp.type = 'color'; inp.value = /^#[0-9a-f]{6}$/i.test(tok) ? tok : '#000000'; inp.style.cssText = 'position:fixed;opacity:0;pointer-events:none;left:50%;top:50%'; document.body.appendChild(inp);
          var len = tok.length;
          inp.addEventListener('input', function () { var css = W.code.css, nv = inp.value.toUpperCase(); W.code.css = css.slice(0, abs) + nv + css.slice(abs + len); len = nv.length; ch.textContent = nv; ch.style.setProperty('--sw', nv); if (W.file === 'css') ed.set(W.code.css, true); stage.render(files()); });
          inp.addEventListener('change', function () { inp.remove(); runCheck(); persist(); var again = stage.doc.querySelector('[data-u="' + off + '"]'); if (again) stage.select(again); });
          inp.click();
        });
      });
    }
    /* the conversation */
    var log = $('#log');
    function bubble(who, html, cls) { var d = document.createElement('div'); d.className = 'msg ' + (cls || '') + (who === 'karim' ? ' karim' : who === 'me' ? ' me' : ' cl'); var w = who === 'karim' ? o.karim : sh.who; d.innerHTML = (who !== 'me' ? '<span class="mav" style="--c:' + (who === 'karim' ? '#5B3FD9' : sh.color) + '">' + w.e + '</span>' : '') + '<div class="mb">' + (who !== 'me' ? '<small>' + esc(w.n) + '</small>' : '') + html + '</div>'; log.appendChild(d); return d; }
    function para(s) { return s.split('\n').map(function (l) { return '<p>' + esc(l).replace(/«([^»]+)»|“([^”]+)”/g, function (m) { return '<q>' + m.slice(1, -1) + '</q>'; }).replace(/(#[0-9A-Fa-f]{6}|#[0-9A-Fa-f]{3}\b)/g, '<span class="sw" style="--sw:$1"></span>$1').replace(/(\d+px|\d+(\.\d+)?\s?(soniya|seconds|секунды))/g, '<b>$1</b>') + '</p>'; }).join(''); }
    o.brief.forEach(function (b) { bubble('client', para(b)); });
    var tl = o.tool; if (tl) bubble('karim', '<div class="tool"><span class="tbadge">🧰 ' + esc(t('newTool')) + '</span><h4>' + esc(tl.title) + '</h4><p>' + esc(tl.text) + '</p>' + (tl.code ? '<pre class="tcode"><code>' + (/^[\s\S]*[{]/.test(tl.code) && !/^</.test(tl.code.trim()) ? UXE.hiCss(tl.code) : UXE.hiHtml(tl.code)) + '</code></pre><button class="lnk" id="trycode">' + ic('code') + esc(t('tryIt')) + '</button>' : '') + '</div>');
    S.tools[tl.k] = 1;
    var tc = $('#trycode'); if (tc) tc.onclick = function () { tab('code'); ed.ta.focus(); };
    if (W.rev && o.rev) revMsg(true);
    var ckBox = bubble('client', '<div class="ck" id="ck"></div>', 'cklist');
    var hintBox = document.createElement('div'); hintBox.className = 'ckacts'; hintBox.innerHTML = (o.free ? '' : '<button class="btn sm" id="hint">' + ic('bulb') + esc(t('hint')) + '</button><button class="btn sm ghost" id="peek">' + ic('eye') + esc(t('peek')) + '</button>'); ckBox.querySelector('.mb').appendChild(hintBox);
    function revMsg(quiet) { var m = bubble('client', '<div class="rev"><span class="tbadge rv">✏️ ' + esc(t('revTitle')) + '</span>' + para(o.rev.msg) + '<small>' + esc(t('revNote')) + '</small></div>'); if (ckBox) log.insertBefore(m, ckBox); if (!quiet) m.classList.add('pop'); }
    /* scoring */
    function runCheck() {
      var tk = task(), res; try { res = UXM.check(o, files(), L(), tk); } catch (e) { console.error(e); return; }
      W.res = res; var pct = Math.round(res.score * 100), prev = W.score; W.score = pct;
      $('#scn').textContent = pct + '%'; $('#scfg').style.strokeDashoffset = (100.5 * (1 - res.score)).toFixed(1); $('#score').classList.toggle('full', pct === 100);
      $('#dl').disabled = pct < 100; $('#dl').classList.toggle('ready', pct === 100);
      var fails = res.items.filter(function (x) { return !x.ok; });
      var ck = $('#ck'), h = '<div class="ck-h"><b>' + esc(pct === 100 ? t('allGood') : t('checklist')) + '</b><span>' + res.ok + '/' + res.total + '</span></div><div class="ck-bar"><i style="width:' + pct + '%"></i></div>';
      h += '<ul>' + res.items.map(function (x, i) { return '<li class="' + (x.ok ? 'ok' : 'no') + '" data-i="' + i + '"><i>' + (x.ok ? '✓' : '') + '</i><span><b>' + esc(x.label) + '</b>' + (x.what ? ' · <code>' + esc(x.what) + '</code>' : '') + (!x.ok && x.want ? '<em>' + esc(t('want')) + ': <code>' + esc(x.want) + '</code>' + (x.got && x.got !== '—' ? ' · ' + esc(t('now')) + ': <code>' + esc(x.got) + '</code>' : '') + '</em>' : '') + '</span></li>'; }).join('') + '</ul>';
      if (pct === 100) h += '<button class="btn pri big" id="dl2">' + ic('send') + esc(t('deliver')) + '</button>';
      ck.innerHTML = h;
      $$('li[data-i]', ck).forEach(function (li) { li.onclick = function () { var it = res.items[+li.getAttribute('data-i')]; if (it.sel) { tab('page'); stage.markTarget(it.sel, it.idx); var me = stage.doc && stage.doc.querySelectorAll(it.sel)[it.idx || 0]; if (me) stage.select(me); setTimeout(function () { stage.markTarget(null); }, 2600); } }; });
      var d2 = $('#dl2'); if (d2) d2.onclick = deliver;
      if (pct === 100 && prev < 100) { var dt = $('[data-tab="chat"] .dot'); if (dt && W.tab !== 'chat') dt.hidden = false; burst($('#score')); }
      snap(pct > prev);
    }
    function snap(better) {
      var now = Date.now(); if (!better && now - W.lastSnap < 4000) return; W.lastSnap = now;
      var arr = TL[o.id] = TL[o.id] || [], last = arr[arr.length - 1], cur = { h: W.code.html, c: W.code.css, s: W.score };
      if (last && last.h === cur.h && last.c === cur.c) return;
      arr.push(cur); if (arr.length > 40) arr.splice(1, 1);
      clearTimeout(W.tlT); W.tlT = setTimeout(saveTL, 1500);
    }
    $('#hint') && ($('#hint').onclick = function () {
      var f = W.res && W.res.items.filter(function (x) { return !x.ok; })[0]; if (!f) return; W.hints++; persist();
      var code = f.key === 'link' ? '<link rel="stylesheet" href="style.css">' : f.prop ? ((f.sel || '') + ' {\n  ' + f.prop + ': ' + f.want + ';\n}') : f.missing ? f.want : f.what === 'text' || f.what === t('ckText') ? f.want : (f.what || '') + f.want;
      var m = bubble('karim', '<div class="hint"><span class="tbadge">💡 ' + esc(t('hint')) + '</span><p><b>' + esc(f.label) + '</b></p><pre class="tcode"><code>' + (f.prop ? UXE.hiCss(code) : UXE.hiHtml(code)) + '</code></pre></div>'); log.insertBefore(m, ckBox); m.classList.add('pop'); m.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
    $('#peek') && ($('#peek').onclick = async function () {
      if (!W.peek && !(await ask(t('peek'), t('peekQ'), t('peek')))) return; W.peek++; persist();
      var tg = task().target; sheet('<h3>' + esc(t('sketch')) + '</h3>' + o.files.map(function (f) { return '<p class="lab">' + (f === 'html' ? 'index.html' : 'style.css') + '</p><pre class="peekc"><code>' + (f === 'css' ? UXE.hiCss(tg.css || '') : UXE.hiHtml(tg.html)) + '</code></pre>'; }).join(''), 'tall');
    });
    async function deliver() {
      if (W.score < 100) return;
      if (o.rev && !W.rev) {
        W.rev = true; persist(); stage.target(task().target); revMsg(false); tab('chat'); runCheck();
        setTimeout(function () { log.scrollTop = log.scrollHeight; }, 50); return;
      }
      var first = !isDone(o.id), perfect = !W.hints && !W.peek;
      S.done[o.id] = { at: Date.now(), perfect: perfect || (S.done[o.id] && S.done[o.id].perfect), hints: W.hints, code: { html: W.code.html, css: W.code.css } };
      if (first) S.earned += o.fee + (perfect ? Math.round(o.fee * .2) : 0);
      delete S.drafts[o.id]; snap(true); saveTL(); save();
      delivered(o, first, perfect);
    }
    $('#dl').onclick = deliver;
    stage.render(files()); runCheck(); setTimeout(function () { log.scrollTop = 0; }, 30);
    if (!S.onboard) onboard();
    var onKey = function (e) { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); deliver(); } };
    document.addEventListener('keydown', onKey);
    leaveFn = function () { document.removeEventListener('keydown', onKey); clearTimeout(pT); S.drafts[o.id] = { html: W.code.html, css: W.code.css, rev: W.rev, hints: W.hints, peek: W.peek, file: W.file, at: Date.now() }; if (isDone(o.id) && S.done[o.id].code.html === W.code.html && (S.done[o.id].code.css || '') === (W.code.css || '')) delete S.drafts[o.id]; save(); saveTL(); };
  }
  function burst(el) { if (!el) return; for (var i = 0; i < 14; i++) { var s = document.createElement('i'); s.className = 'spark'; s.style.setProperty('--a', (i / 14 * 360) + 'deg'); s.style.setProperty('--d', (30 + Math.random() * 26) + 'px'); el.appendChild(s); setTimeout(function (x) { x.remove(); }.bind(null, s), 800); } }
  function onboard() {
    var steps = [['obH1', 'obP1', 'chat'], ['obH2', 'obP2', 'code'], ['obH3', 'obP3', 'eye']], i = 0;
    var d = sheet('<div class="ob" id="ob"></div>', 'small ob-s');
    function draw() { var s = steps[i]; $('#ob', d).innerHTML = '<div class="ob-ic">' + ic(s[2]) + '</div><h3>' + esc(t(s[0])) + '</h3><p class="sub">' + esc(t(s[1])) + '</p><div class="ob-dots">' + steps.map(function (_, k) { return '<i class="' + (k === i ? 'on' : '') + '"></i>'; }).join('') + '</div><button class="btn pri big" id="obn">' + esc(i < steps.length - 1 ? '→' : t('obGo')) + '</button>'; $('#obn', d).onclick = function () { if (i < steps.length - 1) { i++; draw(); } else { S.onboard = 1; save(); closeSheet(d); } }; }
    draw();
  }

  /* ---------------- delivered: payment, the build replay ---------------- */
  function delivered(o, first, perfect) {
    var sh = shop(o.shop), st = shopState(o.shop), nx = nextOrder(), frames = (TL[o.id] || []).slice(), newShop = nx && nx.shop !== o.shop && shopState(nx.shop).done === 0 ? shop(nx.shop) : null, grad = o.id === 'z1';
    var d = sheet('<div class="dlv">' + confetti() + '<div class="dl-av" style="--c:' + sh.color + '">' + sh.who.e + '</div><h2>' + esc(grad ? t('gradH') : t('thanks')) + '</h2><p class="sub">' + esc(grad ? t('gradP') : st.finished ? t('shopDone') : o.title) + '</p>' +
      (first ? '<div class="pay"><small>' + esc(t('paid')) + '</small><b id="payn">0</b>' + (perfect ? '<em>⭐ ' + esc(t('perfect')) + ' +20%</em>' : '') + '</div>' : '') +
      (frames.length > 1 ? '<div class="replay"><div class="rp-h"><b>🎞️ ' + esc(t('replay')) + '</b><small>' + esc(tf('steps', { n: frames.length })) + '</small></div><div class="rp-v"><iframe sandbox="allow-same-origin" id="rpf" title="replay"></iframe></div><div class="rp-bar"><i id="rpb"></i></div><button class="lnk" id="rpa">' + ic('play') + esc(t('replay')) + '</button></div>' : '') +
      (newShop ? '<p class="newshop">🚪 ' + esc(tf('newShop', { s: newShop.name })) + '</p>' : '') +
      '<div class="row2">' + (grad ? '<a class="btn" href="#folio">' + esc(t('folio')) + '</a><button class="btn pri" id="cert">🎓 ' + esc(t('certificate')) + '</button>' : '<a class="btn" href="#street" id="tost">' + esc(t('backStreet')) + '</a>' + (nx ? '<a class="btn pri" href="#o/' + nx.id + '" id="tonx">' + esc(t('nextOrder')) + ' →</a>' : '<a class="btn pri" href="#folio">' + esc(t('folio')) + '</a>')) + '</div></div>', 'tall deliver');
    if (first) { var total = o.fee + (perfect ? Math.round(o.fee * .2) : 0), t0 = performance.now(); (function tick(now) { var k = Math.min(1, (now - t0) / 1100), v = total * (1 - Math.pow(1 - k, 3)); var el = $('#payn', d); if (!el) return; el.textContent = money(v); if (k < 1) requestAnimationFrame(tick); })(t0); }
    var rpf = $('#rpf', d), timer = 0;
    function play() { clearInterval(timer); var i = 0, n = frames.length; timer = setInterval(function () { if (!document.body.contains(rpf)) return clearInterval(timer); var f = frames[i], doc = rpf.contentDocument; doc.open(); doc.write(UXM.compose({ html: f.h, css: f.c }).doc); doc.close(); $('#rpb', d).style.width = ((i + 1) / n * 100) + '%'; i++; if (i >= n) clearInterval(timer); }, Math.max(140, Math.min(600, 4200 / n))); }
    if (rpf) { setTimeout(play, 500); $('#rpa', d).onclick = play; }
    var cert = $('#cert', d); if (cert) cert.onclick = function () { closeSheet(d); certificate(); };
    $$('a', d).forEach(function (a) { a.addEventListener('click', function () { closeSheet(d); }); });
  }
  function confetti() { var h = '<div class="conf" aria-hidden="true">'; for (var i = 0; i < 24; i++) h += '<i style="--x:' + (Math.random() * 100).toFixed(1) + '%;--d:' + (Math.random() * .6).toFixed(2) + 's;--r:' + Math.floor(Math.random() * 720 - 360) + 'deg">' + ['</>', '{ }', '🪙', '✦', '<h1>', '#'][i % 6] + '</i>'; return h + '</div>'; }
  function certificate() {
    var n = Object.keys(S.done).length, date = new Date().toLocaleDateString({ u: 'uz', e: 'en', r: 'ru' }[L()], { day: 'numeric', month: 'long', year: 'numeric' });
    sheet('<div class="cert"><div class="ce-in">' + LOGO + '<small>Ustaxona · ' + esc(t('certificate')) + '</small><h2>' + esc(S.studio || t('rank4')) + '</h2><p>' + esc(t('gradP')) + '</p><div class="ce-row"><span>' + esc(tf('ordersDone', { n: n })) + '</span><span>🪙 ' + esc(money(S.earned)) + '</span><span>' + esc(date) + '</span></div><div class="ce-seal">' + esc(t('rank4')) + '</div></div></div><button class="btn" id="cshare">' + esc(t('share')) + '</button>', 'tall');
    var b = $('#cshare'); if (b) b.onclick = function () { var txt = '🎓 Ustaxona — ' + t('rank4') + ' · ' + (S.studio || '') + ' · ' + tf('ordersDone', { n: n }); if (window.ClivoLink && window.ClivoLink.share) window.ClivoLink.share({ text: txt }); else copy(txt); };
  }

  /* ---------------- portfolio ---------------- */
  function folioScreen() {
    var D = data(), done = D.orders.filter(function (o) { return isDone(o.id); });
    var h = '<h2 class="ttl">' + esc(t('folioH')) + '</h2><p class="sub">' + esc(t('folioP')) + '</p>';
    if (!done.length) h += '<div class="empty card"><span>🖼️</span><p>' + esc(t('folioEmpty')) + '</p><a class="btn pri" href="#street">' + esc(t('street')) + '</a></div>';
    else h += '<div class="fgrid">' + done.slice().reverse().map(function (o) { var sh = shop(o.shop), dn = S.done[o.id]; return '<a class="fcard" href="#p/' + o.id + '" style="--c:' + sh.color + '"><div class="fthumb"><iframe sandbox="allow-same-origin" data-o="' + o.id + '" tabindex="-1" title="' + esc(o.title) + '" loading="lazy"></iframe></div><div class="fmeta"><b>' + esc(sh.name) + '</b><small>' + esc(o.title) + (dn.perfect ? ' · ⭐' : '') + '</small></div></a>'; }).join('') + '</div>';
    shell('folio', h);
    $$('.fthumb iframe').forEach(function (f) { var dn = S.done[f.getAttribute('data-o')]; var doc = f.contentDocument; doc.open(); doc.write(UXM.compose(dn.code).doc); doc.close(); });
  }
  function pageView(id) {
    var o = order(id), dn = S.done[id]; if (!o || !dn) { location.hash = 'folio'; return; }
    var sh = shop(o.shop);
    app.className = 'app pv';
    app.innerHTML = '<header class="wtop"><a class="ib" href="#folio" aria-label="' + esc(t('back')) + '">' + ic('back') + '</a><div class="wt"><small>' + sh.icon + ' ' + esc(sh.name) + '</small><b>' + esc(o.title) + '</b></div><div class="seg sm" id="pw"><button data-w="1024" class="on">' + ic('desk') + '</button><button data-w="390">' + ic('phone') + '</button></div><button class="ib" id="pcopy" title="' + esc(t('copyCode')) + '">' + ic('copy') + '</button><button class="ib" id="pshare" title="' + esc(t('share')) + '">' + ic('send') + '</button><a class="btn sm" href="#o/' + id + '">' + esc(t('redo')) + '</a></header><div class="pvstage"><div id="pvs"></div></div>';
    var st = new UXM.Stage($('#pvs'), {}); st.pick = false; st.render(dn.code); st.setWidth(1024);
    $$('#pw [data-w]').forEach(function (b) { b.onclick = function () { st.setWidth(+b.getAttribute('data-w')); $$('#pw [data-w]').forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
    $('#pcopy').onclick = function () { copy(dn.code.html + (dn.code.css ? '\n\n/* style.css */\n' + dn.code.css : '')); };
    $('#pshare').onclick = function () { var txt = '🛠️ Ustaxona · ' + sh.name + ' — ' + o.title + (dn.perfect ? ' ⭐' : ''); if (window.ClivoLink && window.ClivoLink.share) window.ClivoLink.share({ text: txt }); else copy(txt); };
  }

  /* ---------------- toolbox ---------------- */
  function toolsScreen() {
    var D = data();
    var h = '<h2 class="ttl">🧰 ' + esc(t('toolsH')) + '</h2><p class="sub">' + esc(t('toolsP')) + '</p><div class="tgrid">' + D.orders.map(function (o) {
      var tl = o.tool, got = S.tools[tl.k] || isDone(o.id), sh = shop(o.shop);
      return '<details class="tcard' + (got ? '' : ' shut') + '" style="--c:' + sh.color + '"' + (got ? '' : ' aria-disabled="true"') + '><summary><span class="tc-ic">' + (got ? sh.icon : '🔒') + '</span><span class="tc-b"><b>' + esc(got ? tl.title : t('toolLocked')) + '</b><small>' + esc(sh.name) + ' · ' + esc(o.title) + '</small></span></summary>' + (got ? '<p>' + esc(tl.text) + '</p>' + (tl.code ? '<pre class="tcode"><code>' + (!/^</.test(tl.code.trim()) ? UXE.hiCss(tl.code) : UXE.hiHtml(tl.code)) + '</code></pre>' : '') : '') + '</details>';
    }).join('') + '</div>';
    shell('tools', h);
    $$('.tcard.shut').forEach(function (d) { d.addEventListener('toggle', function () { d.open = false; }); });
  }

  /* ---------------- me ---------------- */
  function meScreen() {
    var r = rank(), CS = window.CID_SYNC, signed = CS && CS.auth && CS.auth(), D = data(), perf = Object.keys(S.done).filter(function (k) { return S.done[k].perfect; }).length;
    var h = '<div class="mecard"><div class="me-av">' + LOGO + '</div><div><h2>' + esc(S.studio || 'Ustaxona') + '</h2><p class="sub">' + esc(t(r.k)) + '</p><div class="chips"><span>🪙 ' + esc(money(S.earned)) + '</span><span>✅ ' + Object.keys(S.done).length + '/' + D.orders.length + '</span><span>⭐ ' + perf + '</span></div></div></div>' +
      (isDone('z1') ? '<button class="btn big" id="mcert">🎓 ' + esc(t('certificate')) + '</button>' : '') +
      '<h3 class="lab">' + esc(t('settings')) + '</h3><div class="card set"><label class="fld"><span>' + esc(t('studioQ')) + '</span><input id="st" maxlength="28" value="' + esc(S.studio) + '" placeholder="' + esc(t('studioPh')) + '"></label>' +
      '<div class="fld"><span>' + esc(t('lang')) + '</span><div class="seg">' + [['u', 'O‘zbekcha'], ['e', 'English'], ['r', 'Русский']].map(function (l) { return '<button data-l="' + l[0] + '" class="' + (L() === l[0] ? 'on' : '') + '">' + l[1] + '</button>'; }).join('') + '</div></div>' +
      '<div class="fld"><span>' + esc(t('fontSize')) + '</span><div class="seg">' + [12, 14, 16, 18].map(function (n) { return '<button data-fs="' + n + '" class="' + (S.prefs.fs === n ? 'on' : '') + '">' + n + '</button>'; }).join('') + '</div></div></div>' +
      '<div class="card cid' + (signed ? ' on' : '') + '"><b>c-ID</b><p>' + esc(signed ? t('cidOn') : t('cidOff')) + '</p>' + (signed ? '' : '<button class="btn pri" id="cidin">' + esc(t('cidBtn')) + '</button>') + '</div>' +
      '<button class="btn ghost danger-t" id="rst">' + esc(t('reset')) + '</button>';
    shell('me', h);
    $('#st').onchange = function () { S.studio = this.value.trim().slice(0, 28); save(); };
    $$('[data-l]').forEach(function (b) { b.onclick = function () { S.lang = b.getAttribute('data-l'); save(); document.documentElement.lang = { u: 'uz', e: 'en', r: 'ru' }[L()]; meScreen(); }; });
    $$('[data-fs]').forEach(function (b) { b.onclick = function () { S.prefs.fs = +b.getAttribute('data-fs'); save(); meScreen(); }; });
    var ci = $('#cidin'); if (ci) ci.onclick = function () { CS.signIn('Ustaxona'); };
    var mc = $('#mcert'); if (mc) mc.onclick = certificate;
    $('#rst').onclick = async function () { if (await ask(t('reset'), t('resetQ'), t('reset'), true)) { S = Object.assign(blank(), { lang: S.lang, welcomed: 1, onboard: 1, studio: S.studio }); TL = {}; saveTL(); save(); location.hash = 'street'; route(); } };
  }

  document.addEventListener('cid:synced', function () { S = load(); route(); });
  window.clivoTopic = function () { var m = /^#o\/(\w+)/.exec(location.hash), o = m && order(m[1]); return 'Ustaxona' + (o ? ' · ' + o.title : ''); };
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(function () {});
  window.Ustaxona = { state: function () { return S; }, data: data, order: order };
  route();
})();
