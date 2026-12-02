/* Clivo preferences: saved on this device, applied as CSS variables and classes. */
(function () {
  'use strict';
  var KEY = 'clivo.prefs';
  /* the first accent is monochrome: white on night, black on day. The rest are quiet, realistic tones. */
  var ACCENTS = [null, '#525252', '#4A6FA5', '#3B82F6', '#2F7F78', '#5F7F6B', '#A68A64', '#8E3B46', '#6B5B95'];
  var WALLS = ['plain', 'grain', 'dots', 'grid', 'lines', 'fog', 'waves', 'paper', 'tashkent'];
  var D = {
    theme: 'site', accent: 0, wall: 'plain', radius: 16, text: 15.5, density: 'comfy', bigEmoji: true, motion: true,
    previews: true, listAvatars: true, enterSend: true, h24: true, spell: true, quick: ['❤️', '👍', '😂', '😮', '🔥', '👏', '🙏'], dbl: '❤️',
    sound: true, notifPreview: true, inapp: true, autoPhotos: true, chatWall: {}, swipeReply: true
  };
  var P = {};
  function load() { try { P = Object.assign({}, D, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { P = Object.assign({}, D); } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} }
  var subs = [];
  function siteTheme() { try { return (JSON.parse(localStorage.getItem('clive.settings') || '{}') || {}).theme || 'dark'; } catch (e) { return 'dark'; } }
  function apply() {
    var r = document.documentElement, th = P.theme === 'site' ? siteTheme() : P.theme;
    if (th === 'auto') th = window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    r.setAttribute('data-theme', th);
    var a = ACCENTS[P.accent], dark = th !== 'light';
    if (!a) { a = dark ? '#EDEDED' : '#0A0A0A'; r.style.setProperty('--on-acc', dark ? '#0A0A0A' : '#FFFFFF'); r.style.setProperty('--mine-ink', dark ? '#0A0A0A' : '#FFFFFF'); r.style.setProperty('--mo', dark ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.14)'); }
    else { r.style.setProperty('--on-acc', '#FFFFFF'); r.style.setProperty('--mine-ink', '#FFFFFF'); r.style.setProperty('--mo', 'rgba(255,255,255,.14)'); }
    r.style.setProperty('--acc', a); r.style.setProperty('--mine1', a); r.style.setProperty('--mine2', a);
    r.style.setProperty('--br', P.radius + 'px'); r.style.setProperty('--fs', P.text + 'px');
    r.classList.toggle('dense', P.density === 'compact');
    r.classList.toggle('still', !P.motion || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches));
    r.classList.toggle('nopv', !P.previews);
    r.classList.toggle('noav', !P.listAvatars);
    var m = document.querySelector('meta[name=theme-color]'); if (m) m.content = th === 'light' ? '#FFFFFF' : '#0A0A0A';
  }
  load(); apply();
  window.ClivoPrefs = {
    ACCENTS: ACCENTS, WALLS: WALLS,
    get: function (k) { return P[k]; },
    set: function (k, v) { P[k] = v; save(); apply(); subs.forEach(function (f) { f(k, v); }); },
    wall: function (chatId) { var w = (chatId && P.chatWall[chatId]) || P.wall; return WALLS.indexOf(w) >= 0 ? w : 'plain'; },
    setWall: function (chatId, w) { var cw = Object.assign({}, P.chatWall); if (w) cw[chatId] = w; else delete cw[chatId]; this.set('chatWall', cw); },
    reset: function () { P = Object.assign({}, D); save(); apply(); subs.forEach(function (f) { f('*'); }); },
    on: function (f) { subs.push(f); },
    apply: apply
  };
})();
