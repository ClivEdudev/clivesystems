/* Clivo preferences: saved on this device, applied as CSS variables and classes. */
(function () {
  'use strict';
  var KEY = 'clivo.prefs';
  /* the first accent is monochrome: white on night, black on day. The rest are quiet, realistic tones. */
  var ACCENTS = [null, '#525252', '#4A6FA5', '#3B82F6', '#2F7F78', '#5F7F6B', '#A68A64', '#8E3B46', '#6B5B95'];
  var WALLS = ['custom', 'plain', 'grain', 'dots', 'grid', 'lines', 'fog', 'waves', 'paper', 'tashkent'];
  var FONTS = { manrope: "'Manrope',system-ui,-apple-system,'Segoe UI',sans-serif", system: "system-ui,-apple-system,'Segoe UI',Roboto,sans-serif", serif: "Georgia,'Iowan Old Style','Times New Roman',serif", rounded: "ui-rounded,'SF Pro Rounded','Nunito','Varela Round',system-ui,sans-serif", mono: "ui-monospace,'SF Mono','JetBrains Mono',Menlo,Consolas,monospace" };
  var BGK = 'clivo.bg';
  var D = {
    theme: 'site', accent: 0, wall: 'plain', radius: 16, text: 15.5, density: 'comfy', bigEmoji: true, motion: true,
    previews: true, listAvatars: true, enterSend: true, h24: true, spell: true, quick: ['❤️', '👍', '😂', '😮', '🔥', '👏', '🙏'], dbl: '❤️',
    sound: true, notifPreview: true, inapp: true, autoPhotos: true, chatWall: {}, swipeReply: true,
    font: 'manrope', bubble: 'round', mw: 76, mine: 'accent', wdim: 25, wblur: 0, accentHex: '#7C5CFF', listSize: 'normal'
  };
  var P = {};
  function load() { try { P = Object.assign({}, D, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { P = Object.assign({}, D); } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} }
  var subs = [];
  function siteTheme() { try { return (JSON.parse(localStorage.getItem('clive.settings') || '{}') || {}).theme || 'dark'; } catch (e) { return 'dark'; } }
  function apply() {
    var r = document.documentElement, th = P.theme === 'site' ? siteTheme() : P.theme, oled = th === 'oled';
    if (oled) th = 'dark';
    r.classList.toggle('oled', oled);
    if (th === 'auto') th = window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    r.setAttribute('data-theme', th);
    var a = P.accent === -1 ? P.accentHex : ACCENTS[P.accent], dark = th !== 'light';
    if (!a) { a = dark ? '#EDEDED' : '#0A0A0A'; r.style.setProperty('--on-acc', dark ? '#0A0A0A' : '#FFFFFF'); r.style.setProperty('--mine-ink', dark ? '#0A0A0A' : '#FFFFFF'); r.style.setProperty('--mo', dark ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.14)'); }
    else { r.style.setProperty('--on-acc', '#FFFFFF'); r.style.setProperty('--mine-ink', '#FFFFFF'); r.style.setProperty('--mo', 'rgba(255,255,255,.14)'); }
    r.style.setProperty('--acc', a); r.style.setProperty('--mine1', a); r.style.setProperty('--mine2', a);
    r.style.setProperty('--br', P.radius + 'px'); r.style.setProperty('--fs', P.text + 'px');
    r.classList.toggle('dense', P.density === 'compact');
    r.style.setProperty('--body', FONTS[P.font] || FONTS.manrope); r.style.setProperty('--head', FONTS[P.font] || FONTS.manrope);
    ['round', 'tail', 'sharp'].forEach(function (b) { r.classList.toggle('bt-' + b, P.bubble === b); });
    r.style.setProperty('--mw', P.mw + '%');
    r.classList.toggle('mine-soft', P.mine === 'soft'); r.classList.toggle('mine-line', P.mine === 'line');
    r.classList.toggle('list-big', P.listSize === 'big');
    r.style.setProperty('--wdim', (P.wdim / 100).toFixed(2)); r.style.setProperty('--wdc', dark ? '0,0,0' : '255,255,255');
    paintBg();
    r.classList.toggle('still', !P.motion);
    r.classList.toggle('nopv', !P.previews);
    r.classList.toggle('noav', !P.listAvatars);
    var m = document.querySelector('meta[name=theme-color]'); if (m) m.content = th === 'light' ? '#FFFFFF' : '#0A0A0A';
  }
  /* your own photo as the chat background: kept on this device, blurred here if you want */
  var bgCache = { k: '', u: '' };
  function paintBg() {
    var r = document.documentElement, src = null;
    try { src = localStorage.getItem(BGK); } catch (e) {}
    if (!src) { r.style.removeProperty('--wimg'); return; }
    var b = +P.wblur || 0, k = b + ':' + src.length;
    if (!b) { r.style.setProperty('--wimg', 'url("' + src + '")'); return; }
    if (bgCache.k === k) { r.style.setProperty('--wimg', 'url("' + bgCache.u + '")'); return; }
    var im = new Image();
    im.onload = function () {
      var w = Math.round(im.naturalWidth / 2), h = Math.round(im.naturalHeight / 2), c = document.createElement('canvas'); c.width = w; c.height = h;
      var g = c.getContext('2d'); g.filter = 'blur(' + (b / 2) + 'px)'; g.drawImage(im, -b, -b, w + b * 2, h + b * 2);
      try { bgCache = { k: k, u: c.toDataURL('image/jpeg', 0.85) }; r.style.setProperty('--wimg', 'url("' + bgCache.u + '")'); } catch (e) {}
    };
    im.src = src;
  }
  function setBg(file) {
    return new Promise(function (ok, no) {
      var u = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        var sc = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
        c.width = Math.round(im.naturalWidth * sc); c.height = Math.round(im.naturalHeight * sc); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(u);
        var d = c.toDataURL('image/jpeg', 0.82);
        try { localStorage.setItem(BGK, d); } catch (e) { return no(e); }
        paintBg(); ok(d);
      };
      im.onerror = function () { URL.revokeObjectURL(u); no(new Error('img')); };
      im.src = u;
    });
  }
  load(); apply();
  window.ClivoPrefs = {
    ACCENTS: ACCENTS, WALLS: WALLS,
    get: function (k) { return P[k]; },
    set: function (k, v) { P[k] = v; save(); apply(); subs.forEach(function (f) { f(k, v); }); },
    wall: function (chatId) { var w = (chatId && P.chatWall[chatId]) || P.wall; if (w === 'custom' && !this.hasBg()) w = 'plain'; return WALLS.indexOf(w) >= 0 ? w : 'plain'; },
    setWall: function (chatId, w) { var cw = Object.assign({}, P.chatWall); if (w) cw[chatId] = w; else delete cw[chatId]; this.set('chatWall', cw); },
    reset: function () { P = Object.assign({}, D); save(); apply(); subs.forEach(function (f) { f('*'); }); },
    hasBg: function () { try { return !!localStorage.getItem(BGK); } catch (e) { return false; } },
    setBg: setBg, dropBg: function () { try { localStorage.removeItem(BGK); } catch (e) {} paintBg(); },
    on: function (f) { subs.push(f); },
    apply: apply
  };
})();
