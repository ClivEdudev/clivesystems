/* Clivo preferences: saved on this device, applied as CSS variables and classes. */
(function () {
  'use strict';
  var KEY = 'clivo.prefs';
  var ACCENTS = [['#5B7CFF', '#8C6DFF'], ['#2AABEE', '#5B7CFF'], ['#22CFC6', '#2AABEE'], ['#3DDC97', '#22CFC6'], ['#F5C04A', '#FF9B3D'], ['#FF9B3D', '#FF5C7A'], ['#FF5C7A', '#C04CFF'], ['#9B7BFF', '#5B7CFF'], ['#64748B', '#334155']];
  var WALLS = ['stars', 'plain', 'aurora', 'dots', 'grid', 'waves', 'sunset', 'mint', 'tashkent'];
  var D = {
    theme: 'site', accent: 0, wall: 'stars', radius: 20, text: 15.5, density: 'comfy', bigEmoji: true, motion: true,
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
    var a = ACCENTS[P.accent] || ACCENTS[0];
    r.style.setProperty('--acc', a[0]); r.style.setProperty('--mine1', a[0]); r.style.setProperty('--mine2', a[1]);
    r.style.setProperty('--br', P.radius + 'px'); r.style.setProperty('--fs', P.text + 'px');
    r.classList.toggle('dense', P.density === 'compact');
    r.classList.toggle('still', !P.motion || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches));
    r.classList.toggle('nopv', !P.previews);
    r.classList.toggle('noav', !P.listAvatars);
    var m = document.querySelector('meta[name=theme-color]'); if (m) m.content = th === 'light' ? '#FFFFFF' : '#0D1124';
  }
  load(); apply();
  window.ClivoPrefs = {
    ACCENTS: ACCENTS, WALLS: WALLS,
    get: function (k) { return P[k]; },
    set: function (k, v) { P[k] = v; save(); apply(); subs.forEach(function (f) { f(k, v); }); },
    wall: function (chatId) { return (chatId && P.chatWall[chatId]) || P.wall; },
    setWall: function (chatId, w) { var cw = Object.assign({}, P.chatWall); if (w) cw[chatId] = w; else delete cw[chatId]; this.set('chatWall', cw); },
    reset: function () { P = Object.assign({}, D); save(); apply(); subs.forEach(function (f) { f('*'); }); },
    on: function (f) { subs.push(f); },
    apply: apply
  };
})();
