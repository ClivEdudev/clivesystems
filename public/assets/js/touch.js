/* Shared by the Clive apps: instant press feedback on touch, the layout follows the on-screen keyboard,
   and the focused field stays in view while typing. Loaded with touch.css. */
(function () {
  'use strict';
  if (window.__cliveTouch) return; window.__cliveTouch = 1;
  var root = document.documentElement, coarse = window.matchMedia && matchMedia('(pointer: coarse)').matches;
  if (!coarse) return;
  root.classList.add('touchy');
  var SEL = 'button,a[href],[role=button],summary,label.sw,label.srow,.row,.tile,.node,.opt,.pk,.opb,.po,.qk,.mu,.card[href]';
  var cur = null, x0 = 0, y0 = 0, relT = 0;
  function release() {
    if (!cur) return; var el = cur; cur = null;
    el.classList.remove('is-press'); el.classList.add('is-rel');
    clearTimeout(relT); relT = setTimeout(function () { el.classList.remove('is-rel', 'is-wide'); }, 240);
  }
  document.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse') return;
    var el = e.target && e.target.closest && e.target.closest(SEL);
    if (!el || el.disabled || el.getAttribute('aria-disabled') === 'true' || el.closest('[data-nopress]')) return;
    release(); cur = el; x0 = e.clientX; y0 = e.clientY;
    if (el.offsetWidth > 220) el.classList.add('is-wide');
    el.classList.add('is-press');
  }, { passive: true, capture: true });
  document.addEventListener('pointermove', function (e) { if (cur && (Math.abs(e.clientX - x0) > 10 || Math.abs(e.clientY - y0) > 10)) release(); }, { passive: true, capture: true });
  ['pointerup', 'pointercancel', 'dragstart', 'contextmenu'].forEach(function (ev) { document.addEventListener(ev, function () { setTimeout(release, 40); }, { passive: true, capture: true }); });
  document.addEventListener('scroll', release, { passive: true, capture: true });
  /* the on-screen keyboard: expose the visible height and keep the focused field in sight */
  var vv = window.visualViewport;
  if (vv) {
    var fit = function () { root.style.setProperty('--vvh', vv.height + 'px'); var a = document.activeElement; if (a && /^(INPUT|TEXTAREA)$/.test(a.tagName) && a.getBoundingClientRect().bottom > vv.height) a.scrollIntoView({ block: 'nearest' }); };
    vv.addEventListener('resize', fit);
    fit();
  }
})();
