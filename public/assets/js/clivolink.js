/* Clivo link: a small Clivo chat head on every Clive project.
   Tap it to talk about what you are doing in Clivo, share a screenshot, or ask for help.
   A project may also call ClivoLink.share({ text: 'ready-made message' }) to open Clivo with that message filled in.
   Usage: <script src=".../clivolink.js" data-app="vaqt" data-name="Vaqt" [data-clivo="https://clivesystems.netlify.app/clivo/"]></script>
   A project may set window.clivoTopic = function () { return 'what the learner is doing now'; } */
(function () {
  'use strict';
  if (window.ClivoLink || window.top !== window.self) return;
  var me = document.currentScript;
  if (!me) return;
  var APP = me.getAttribute('data-app') || 'site', NAME = me.getAttribute('data-name') || document.title.split(/[·|–-]/)[0].trim();
  var CLIVO = new URL(me.getAttribute('data-clivo') || '../../clivo/', me.src).href;
  var LIB = new URL('vendor/modern-screenshot.js', me.src).href;
  var SAME = new URL(CLIVO).origin === location.origin;
  var CHAT = { vaqt: 'Vaqt', reja: 'Reja', gap: 'Русский', hisob: 'Hisob', sprachwerk: 'Deutsch', class: 'English', site: 'Clive' }[APP] || 'Clive';
  var TX = {
    en: { talk: 'Talk about this', talkS: 'in the {c} chat on Clivo', shot: 'Share a screenshot', shotS: 'show others what you are doing', help: 'Ask for help', helpS: 'send a screenshot with a question', open: 'Open Clivo', hide: 'Hide this button', taking: 'Taking a screenshot…', ready: 'Screenshot ready', go: 'Continue in Clivo', retake: 'Retake', fail: 'Couldn’t take a screenshot. You can still talk about it.', drag: 'Clivo: drag to move' },
    uz: { talk: 'Bu haqida gaplashish', talkS: 'Clivodagi {c} chatida', shot: 'Skrinshot ulashish', shotS: 'nima qilayotganingizni ko‘rsating', help: 'Yordam so‘rash', helpS: 'savol bilan skrinshot yuboring', open: 'Clivoni ochish', hide: 'Tugmani yashirish', taking: 'Skrinshot olinmoqda…', ready: 'Skrinshot tayyor', go: 'Clivoda davom etish', retake: 'Qayta olish', fail: 'Skrinshot olinmadi. Baribir bu haqida yozishingiz mumkin.', drag: 'Clivo: surib joyini o‘zgartiring' },
    ru: { talk: 'Обсудить это', talkS: 'в чате {c} в Clivo', shot: 'Поделиться скриншотом', shotS: 'покажите, чем вы заняты', help: 'Попросить помощи', helpS: 'скриншот с вопросом', open: 'Открыть Clivo', hide: 'Скрыть кнопку', taking: 'Делаю скриншот…', ready: 'Скриншот готов', go: 'Продолжить в Clivo', retake: 'Переснять', fail: 'Не удалось сделать скриншот. Обсудить всё равно можно.', drag: 'Clivo: перетащите, чтобы сдвинуть' }
  };
  function lang() { var l = (document.documentElement.lang || 'en').slice(0, 2); return TX[l] ? l : 'en'; }
  function t(k) { return TX[lang()][k].replace('{c}', CHAT); }
  try { if (sessionStorage.getItem('clivolink.off')) return; } catch (e) {}

  var LOGO = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 5C13.5 5 5 12.6 5 22c0 5.2 2.6 9.9 6.8 13L10 43l9.3-4.6c1.5.4 3.1.6 4.7.6 10.5 0 19-7.6 19-17S34.5 5 24 5z" fill="#F2F2F2"/><ellipse cx="24" cy="22" rx="12" ry="5" fill="none" stroke="#0A0A0A" stroke-width="2.4" transform="rotate(-22 24 22)"/><circle cx="24" cy="22" r="4.2" fill="#0A0A0A"/><circle cx="34.5" cy="17" r="2.4" fill="#0A0A0A"/></svg>';
  var I = {
    talk: '<path d="M12 3.5c-5 0-9 3.4-9 7.7 0 2.4 1.3 4.6 3.3 6L5.5 21l4.4-2.2c.7.2 1.4.3 2.1.3 5 0 9-3.4 9-7.9s-4-7.7-9-7.7z"/>',
    shot: '<path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.8l1.4-2h4.6l1.4 2h1.8A2.5 2.5 0 0 1 20 8.5v9a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5z"/><circle cx="12" cy="12.8" r="3.6"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.2a2.6 2.6 0 0 1 5 .9c0 1.8-2.5 2.3-2.5 4"/><circle cx="12" cy="17.3" r=".9" fill="currentColor"/>',
    open: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    hide: '<path d="M3 3l18 18M10.6 6.1A9.8 9.8 0 0 1 12 6c5 0 9 6 9 6a17 17 0 0 1-3 3.5M6.6 7.6A16.6 16.6 0 0 0 3 12s4 6 9 6a9 9 0 0 0 4.1-1"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>', back: '<path d="M15 5l-7 7 7 7"/>'
  };
  function ic(n) { return '<svg class="ck-i" viewBox="0 0 24 24" aria-hidden="true">' + I[n] + '</svg>'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var CSS = '.ck-ui{all:initial;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-tap-highlight-color:transparent}' +
    '.ck-head{position:fixed;z-index:2147483000;width:50px;height:50px;border-radius:50%;border:1px solid rgba(255,255,255,.14);background:#0A0A0A;display:grid;place-items:center;cursor:pointer;box-shadow:0 10px 30px -8px rgba(0,0,0,.55),0 2px 6px rgba(0,0,0,.25);touch-action:none;user-select:none;-webkit-user-select:none;transition:transform .25s cubic-bezier(.34,1.45,.55,1),opacity .2s,left .38s cubic-bezier(.2,.8,.2,1),top .38s cubic-bezier(.2,.8,.2,1);animation:ck-in .5s cubic-bezier(.34,1.45,.55,1) both;opacity:.92}' +
    'html[data-clivo=off] .ck-head{transform:scale(0)!important;opacity:0!important;pointer-events:none}' +
    '.ck-head.drag{transition:transform .2s;transform:scale(1.1);opacity:1;cursor:grabbing}' +
    '.ck-head:hover{opacity:1;transform:scale(1.06)}.ck-head:active{transform:scale(.94)}' +
    '.ck-head svg{width:28px;height:28px;display:block}' +
    '.ck-head:focus-visible{outline:2px solid #fff;outline-offset:3px}' +
    '.ck-pop{position:fixed;z-index:2147483001;width:min(300px,calc(100vw - 20px));padding:6px;border-radius:18px;background:rgba(18,18,18,.96);color:#F2F2F2;border:1px solid rgba(255,255,255,.12);box-shadow:0 24px 60px -18px rgba(0,0,0,.7);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);transform-origin:var(--ox,100%) var(--oy,50%);animation:ck-pop .26s cubic-bezier(.34,1.4,.55,1) both;box-sizing:border-box}' +
    '.ck-pop.out{animation:ck-out .16s ease-in both}' +
    '.ck-pop *{box-sizing:border-box}' +
    '.ck-t .ck-i{fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}.ck-t{display:flex;align-items:center;gap:8px;padding:8px 10px 6px;font-weight:800;font-size:13px;line-height:1.2;color:#9A9A9A;letter-spacing:.02em}.ck-t svg{width:18px;height:18px}' +
    '.ck-b{display:flex;align-items:center;gap:12px;width:100%;padding:10px;border:0;border-radius:12px;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer;animation:ck-it .24s cubic-bezier(.2,.8,.2,1) both}' +
    '.ck-b:nth-child(3){animation-delay:.03s}.ck-b:nth-child(4){animation-delay:.06s}.ck-b:nth-child(5){animation-delay:.09s}.ck-b:nth-child(6){animation-delay:.12s}' +
    '.ck-b:hover,.ck-b:focus-visible{background:rgba(255,255,255,.08);outline:none}.ck-b:active{transform:scale(.97)}' +
    '.ck-b .ck-i{width:20px;height:20px;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}' +
    '.ck-b span{display:grid;gap:2px;min-width:0}.ck-b b{font-weight:700;font-size:14.5px;line-height:1.2}.ck-b small{font-weight:500;font-size:12px;line-height:1.25;color:#9A9A9A}' +
    '.ck-b.sm{padding:8px 10px;color:#9A9A9A}.ck-b.sm b{font-size:13px;font-weight:600}' +
    '.ck-sep{height:1px;margin:4px 8px;background:rgba(255,255,255,.09)}' +
    '.ck-prev{margin:4px 4px 8px;border-radius:12px;overflow:hidden;border:1px solid rgba(255,255,255,.12);background:#000;animation:ck-shot .45s cubic-bezier(.34,1.3,.55,1) both}.ck-prev img{display:block;width:100%;max-height:220px;object-fit:contain}' +
    '.ck-row{display:flex;gap:6px;padding:2px 4px 4px}.ck-btn{flex:1;min-height:42px;border-radius:12px;border:1px solid rgba(255,255,255,.14);background:none;color:inherit;font-weight:700;font-size:14px;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px}.ck-btn.pri{flex:2.2;white-space:nowrap;background:#F2F2F2;color:#0A0A0A;border-color:#F2F2F2}.ck-btn:active{transform:scale(.97)}.ck-btn .ck-i{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}' +
    '.ck-wait{display:flex;align-items:center;gap:12px;padding:16px 12px;font-weight:600;font-size:14px}.ck-spin{width:20px;height:20px;border-radius:50%;border:2px solid rgba(255,255,255,.2);border-top-color:#fff;animation:ck-spin .7s linear infinite}' +
    '.ck-note{margin:2px 8px 8px;font-weight:500;font-size:12.5px;line-height:1.35;color:#C9C9C9}' +
    '.ck-flash{position:fixed;inset:0;z-index:2147483002;background:#fff;pointer-events:none;animation:ck-flash .45s ease-out forwards}' +
    '@keyframes ck-in{from{transform:scale(.2);opacity:0}}@keyframes ck-pop{from{transform:scale(.6);opacity:0}}@keyframes ck-out{to{transform:scale(.85);opacity:0}}' +
    '@keyframes ck-it{from{transform:translateY(-6px);opacity:0}}@keyframes ck-spin{to{transform:rotate(360deg)}}@keyframes ck-flash{from{opacity:.85}to{opacity:0}}@keyframes ck-shot{from{transform:scale(1.25) rotate(-3deg);opacity:0}}' +
    '@media (prefers-reduced-motion:reduce){.ck-head,.ck-pop,.ck-b,.ck-prev,.ck-flash{animation:none!important;transition:none!important}}';
  var st = document.createElement('style'); st.textContent = CSS; (document.head || document.documentElement).appendChild(st);

  /* ---------- the chat head: draggable, snaps to the nearest side, remembers where it was ---------- */
  var KEY = 'clivolink.pos';
  var head = document.createElement('button');
  head.type = 'button'; head.className = 'ck-ui ck-head'; head.innerHTML = LOGO; head.setAttribute('aria-label', 'Clivo'); head.title = t('drag');
  var pos = { side: 'r', y: 0.42 }; try { pos = JSON.parse(localStorage.getItem(KEY)) || pos; } catch (e) {}
  function place() {
    var s = 50, m = 10, y = Math.max(m + 56, Math.min(innerHeight - s - 90, pos.y * innerHeight));
    head.style.left = (pos.side === 'l' ? m : innerWidth - s - m) + 'px'; head.style.top = y + 'px';
  }
  function mount() { if (!document.body) return setTimeout(mount, 50); document.body.appendChild(head); place(); }
  mount();
  addEventListener('resize', place);
  var dn = null, moved = false;
  head.addEventListener('pointerdown', function (e) { dn = { x: e.clientX, y: e.clientY, l: head.offsetLeft, t: head.offsetTop }; moved = false; head.setPointerCapture(e.pointerId); });
  head.addEventListener('pointermove', function (e) {
    if (!dn) return; var dx = e.clientX - dn.x, dy = e.clientY - dn.y;
    if (!moved && Math.abs(dx) + Math.abs(dy) < 6) return;
    if (!moved) { moved = true; head.classList.add('drag'); close(); }
    head.style.transition = 'transform .2s'; head.style.left = (dn.l + dx) + 'px'; head.style.top = (dn.t + dy) + 'px';
  });
  function up() {
    if (!dn) return; dn = null; head.style.transition = '';
    if (!moved) return;
    head.classList.remove('drag');
    pos = { side: head.offsetLeft + 25 < innerWidth / 2 ? 'l' : 'r', y: Math.max(0, Math.min(1, head.offsetTop / innerHeight)) };
    try { localStorage.setItem(KEY, JSON.stringify(pos)); } catch (e) {}
    place();
  }
  head.addEventListener('pointerup', up); head.addEventListener('pointercancel', up);
  head.addEventListener('click', function (e) { if (moved) { e.preventDefault(); return; } pop ? close() : menu(); });

  /* ---------- the little menu ---------- */
  var pop = null;
  function open(html) {
    close(true);
    pop = document.createElement('div'); pop.className = 'ck-ui ck-pop'; pop.setAttribute('role', 'menu'); pop.innerHTML = html;
    document.body.appendChild(pop);
    var r = head.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight, left = pos.side === 'l' ? r.right + 10 : r.left - w - 10;
    if (left < 10 || left + w > innerWidth - 10) left = Math.max(10, Math.min(innerWidth - w - 10, r.left + 25 - w / 2));
    var top = Math.max(10, Math.min(innerHeight - h - 10, r.top + 25 - h / 2));
    pop.style.left = left + 'px'; pop.style.top = top + 'px';
    pop.style.setProperty('--ox', (pos.side === 'l' ? 0 : w) + 'px'); pop.style.setProperty('--oy', (r.top + 25 - top) + 'px');
    var f = pop.querySelector('button'); if (f) f.focus({ preventScroll: true });
    return pop;
  }
  function close(now) {
    if (!pop) return; var p = pop; pop = null;
    if (now === true) return p.remove();
    p.classList.add('out'); setTimeout(function () { p.remove(); }, 160);
  }
  document.addEventListener('pointerdown', function (e) { if (pop && !pop.contains(e.target) && !head.contains(e.target)) close(); }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && pop) close(); });
  function item(a, n, b, s, cls) { return '<button type="button" class="ck-b' + (cls ? ' ' + cls : '') + '" data-a="' + a + '">' + ic(n) + '<span><b>' + esc(b) + '</b>' + (s ? '<small>' + esc(s) + '</small>' : '') + '</span></button>'; }
  function menu() {
    var p = open('<div class="ck-t">' + LOGO.replace('<svg', '<svg style="width:18px;height:18px"') + 'Clivo · ' + esc(NAME) + '</div>' +
      item('talk', 'talk', t('talk'), t('talkS')) + item('shot', 'shot', t('shot'), t('shotS')) + item('help', 'help', t('help'), t('helpS')) +
      '<div class="ck-sep"></div>' + item('open', 'open', t('open'), '', 'sm') + item('hide', 'hide', t('hide'), '', 'sm'));
    p.addEventListener('click', function (e) {
      var b = e.target.closest('[data-a]'); if (!b) return; var a = b.getAttribute('data-a');
      if (a === 'talk') go({});
      if (a === 'shot') shoot(false);
      if (a === 'help') shoot(true);
      if (a === 'open') { close(); window.open(CLIVO + '#to/' + slug(), '_blank'); }
      if (a === 'hide') { close(); try { sessionStorage.setItem('clivolink.off', '1'); } catch (er) {} head.style.transform = 'scale(0)'; head.style.opacity = '0'; setTimeout(function () { head.remove(); }, 300); }
    });
  }
  function slug() { return { vaqt: 'vaqt', reja: 'reja', gap: 'russian', hisob: 'math', sprachwerk: 'german', class: 'english' }[APP] || 'clive'; }
  function shown(el) { if (!el || !el.getClientRects().length) return false; var r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && getComputedStyle(el).visibility !== 'hidden'; }
  function txt(el) { return (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim(); }
  function firstShown(sel) { var l = document.querySelectorAll(sel); for (var i = 0; i < l.length; i++) if (shown(l[i]) && !l[i].closest('.ck-ui') && txt(l[i])) return l[i]; return null; }
  function topic() {
    var s = '';
    try { if (typeof window.clivoTopic === 'function') s = window.clivoTopic() || ''; } catch (e) {}
    if (!s) {
      var parts = [], a = firstShown('[aria-current="page"],[aria-selected="true"]'), h = firstShown('[role=dialog]:not([hidden]) h2,[role=dialog]:not([hidden]) h3,main h1,main h2,h1,h2,.pbar b');
      if (a) parts.push(txt(a));
      if (h && (!a || txt(h) !== txt(a))) parts.push(txt(h));
      var tm = APP === 'vaqt' && firstShown('#time'); if (tm) parts.push(txt(tm));
      s = parts.map(function (x) { return x.slice(0, 60); }).join(' · ') || document.title;
    }
    return String(s).replace(/\s+/g, ' ').trim().slice(0, 140);
  }

  /* ---------- the screenshot: the page as it looks right now, without this button ---------- */
  var lib = null;
  function loadLib() {
    if (window.modernScreenshot) return Promise.resolve(window.modernScreenshot);
    if (lib) return lib;
    lib = new Promise(function (ok, no) { var s = document.createElement('script'); s.src = LIB; s.onload = function () { ok(window.modernScreenshot); }; s.onerror = function () { lib = null; no(new Error('lib')); }; document.head.appendChild(s); });
    return lib;
  }
  function bgColor() {
    var c = getComputedStyle(document.body).backgroundColor;
    if (!c || /rgba\(0, 0, 0, 0\)|transparent/.test(c)) c = getComputedStyle(document.documentElement).backgroundColor;
    return !c || /rgba\(0, 0, 0, 0\)|transparent/.test(c) ? '#111111' : c;
  }
  async function capture() {
    var ms = await loadLib(), W = innerWidth, H = innerHeight, sy = scrollY || document.documentElement.scrollTop || 0;
    var scale = Math.max(1, Math.min(window.devicePixelRatio || 1, 2, 1920 / Math.max(W, H)));
    var b = document.body, mt = parseFloat(getComputedStyle(b).marginTop) || 0;
    var cv = await ms.domToCanvas(b, {
      width: W, height: H, scale: scale, backgroundColor: bgColor(),
      filter: function (n) { return !(n.classList && (n.classList.contains('ck-ui'))); },
      style: { margin: '0', marginTop: (mt - sy) + 'px', width: W + 'px', height: 'auto', minHeight: H + 'px', overflow: 'hidden' },
      timeout: 15000, fetch: { requestInit: { cache: 'force-cache' } }
    });
    return cv;
  }
  function blobOf(cv, type, q) { return new Promise(function (ok) { cv.toBlob(ok, type, q); }); }
  async function shoot(help) {
    close(true); head.style.visibility = 'hidden';
    var cv = null, err = null;
    await new Promise(function (r) { requestAnimationFrame(function () { requestAnimationFrame(r); }); });
    try { cv = await capture(); } catch (e) { err = e; }
    head.style.visibility = '';
    if (!err && cv) { var f = document.createElement('div'); f.className = 'ck-ui ck-flash'; document.body.appendChild(f); setTimeout(function () { f.remove(); }, 460); }
    if (err || !cv) {
      if (window.console) console.warn('Clivo screenshot', err);
      var p0 = open('<p class="ck-note">' + esc(t('fail')) + '</p><div class="ck-row"><button type="button" class="ck-btn" data-a="x">' + ic('x') + '</button><button type="button" class="ck-btn pri" data-a="talk">' + ic('talk') + esc(t('talk')) + '</button></div>');
      p0.addEventListener('click', function (e) { var b = e.target.closest('[data-a]'); if (!b) return; if (b.getAttribute('data-a') === 'talk') go({ help: help }); else close(); });
      return;
    }
    var blob = await blobOf(cv, 'image/webp', 0.86) || await blobOf(cv, 'image/png');
    var url = URL.createObjectURL(blob);
    var p = open('<div class="ck-t">' + ic('shot') + esc(t('ready')) + '</div><div class="ck-prev"><img alt="" src="' + url + '"></div>' +
      '<div class="ck-row"><button type="button" class="ck-btn" data-a="re">' + esc(t('retake')) + '</button><button type="button" class="ck-btn pri" data-a="go">' + LOGO.replace('<svg', '<svg style="width:18px;height:18px" class="dk"') + esc(t('go')) + '</button></div>');
    p.querySelector('.dk path').setAttribute('fill', '#0A0A0A');
    [].forEach.call(p.querySelectorAll('.dk ellipse,.dk circle'), function (x) { if (x.getAttribute('stroke')) x.setAttribute('stroke', '#F2F2F2'); else x.setAttribute('fill', '#F2F2F2'); });
    p.addEventListener('click', function (e) {
      var b = e.target.closest('[data-a]'); if (!b) return;
      URL.revokeObjectURL(url);
      if (b.getAttribute('data-a') === 're') shoot(help); else go({ help: help, img: blob, cv: cv });
    });
  }

  /* ---------- hand over to Clivo ---------- */
  function put(o) {
    return new Promise(function (ok) {
      if (!window.indexedDB) return ok(false);
      var rq = indexedDB.open('clivo-share', 1);
      rq.onupgradeneeded = function () { rq.result.createObjectStore('kv'); };
      rq.onerror = function () { ok(false); };
      rq.onsuccess = function () { try { var tx = rq.result.transaction('kv', 'readwrite'); tx.objectStore('kv').put(o, 'pending'); tx.oncomplete = function () { rq.result.close(); ok(true); }; tx.onerror = function () { ok(false); }; } catch (e) { ok(false); } };
    });
  }
  function small(cv, max, q) {
    var sc = Math.min(1, max / Math.max(cv.width, cv.height)), c = document.createElement('canvas');
    c.width = Math.round(cv.width * sc); c.height = Math.round(cv.height * sc); c.getContext('2d').drawImage(cv, 0, 0, c.width, c.height);
    var u = c.toDataURL('image/webp', q); return /^data:image\/webp/.test(u) ? u : c.toDataURL('image/jpeg', q);
  }
  function b64(s) { return btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  async function go(x) {
    close();
    var o = { v: 1, app: APP, name: NAME, topic: topic(), url: location.href.split('#')[0] + (location.hash.length < 120 ? location.hash : ''), chat: slug(), help: !!x.help, at: Date.now() };
    if (x.text) o.text = String(x.text).slice(0, 600);
    if (SAME) {
      if (x.img) o.img = x.img;
      var w = window.open('about:blank', '_blank');
      await put(o);
      if (w) w.location.href = CLIVO; else location.href = CLIVO;
      return;
    }
    if (x.cv) { var d = small(x.cv, 1280, 0.72); if (d.length > 1400000) d = small(x.cv, 900, 0.6); o.img = d; }
    window.open(CLIVO + '#share=' + b64(JSON.stringify(o)), '_blank');
  }

  window.ClivoLink = { open: menu, share: go, shoot: shoot };
})();
