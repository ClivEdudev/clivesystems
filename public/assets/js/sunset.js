/* Home hero: one day in Tashkent. The page scroll sets the time of day (--p from 0 to 1): the sun sets,
   the moon and stars come out, windows light up like screens and the nine apps appear on the rooftops.
   The skyline is drawn for the real width of the screen, so nothing is cropped on phones. */
(function () {
  'use strict';
  var APPS = [
    ['class', 'ClivEdu Class', '#4fd1c5'], ['gap', 'Gap', '#ff8fa3'], ['ustaxona', 'Ustaxona', '#ffa94d'],
    ['sprachwerk', 'Sprachwerk', '#f5c04a'], ['vaqt', 'Vaqt', '#5ed39a'], ['hisob', 'Hisob', '#ffb347'],
    ['shaxmat', 'Shaxmat', '#e7c07d'], ['clivo', 'Clivo', '#7c95ff'], ['reja', 'Reja', '#a985ff']];
  function go() {
    var run = document.getElementById('sun-run'), scene = document.getElementById('sun-scene');
    if (!run || !scene) return;
    var root = document.documentElement, reduced = function () { return root.getAttribute('data-motion') === 'reduced'; };
    var svg = document.getElementById('sun-city'), signs = document.getElementById('sun-signs'), stars = document.getElementById('sun-stars'), time = document.getElementById('sun-time');
    var NS = 'http://www.w3.org/2000/svg', lastW = 0;

    function city() {
      var W = Math.round(svg.clientWidth), H = Math.round(svg.clientHeight); if (!W || !H) return;
      if (Math.abs(W - lastW) < 2 && svg.childNodes.length) return; lastW = W;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      var seed = 7, rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      var u = Math.max(.62, Math.min(1, W / 1200)), out = [], wins = [], tops = [], x = -10;
      while (x < W + 10) {
        var w = (54 + rnd() * 84) * u, h = H * (W < 700 ? .22 + rnd() * .4 : .28 + rnd() * .5), y = H - h, kind = rnd();
        out.push('<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" fill="url(#sbg)"/>');
        if (kind < .12) out.push('<path d="M' + (x + w * .14).toFixed(1) + ' ' + y.toFixed(1) + ' a' + (w * .36).toFixed(1) + ' ' + (w * .36).toFixed(1) + ' 0 0 1 ' + (w * .72).toFixed(1) + ' 0z" fill="#2a6fb5"/>');
        else if (kind < .2) out.push('<rect x="' + (x + w * .45).toFixed(1) + '" y="' + (y - h * .18).toFixed(1) + '" width="' + (w * .1).toFixed(1) + '" height="' + (h * .18).toFixed(1) + '" fill="#26355f"/>');
        var ww = 9 * u, wh = 13 * u;
        for (var wy = y + 14 * u; wy < H - 12; wy += 24 * u) for (var wx = x + 9 * u; wx < x + w - 14 * u; wx += 18 * u)
          if (rnd() < .58) wins.push('<rect class="w' + (rnd() < .33 ? ' a' : '') + '" x="' + wx.toFixed(1) + '" y="' + wy.toFixed(1) + '" width="' + ww.toFixed(1) + '" height="' + wh.toFixed(1) + '" rx="1.5" style="--d:' + rnd().toFixed(3) + '"/>');
        tops.push({ x: x + w / 2, y: y, w: w }); x += w + 4 * u;
      }
      svg.innerHTML = '<defs><linearGradient id="sbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#26355f"/><stop offset="1" stop-color="#111a36"/></linearGradient></defs>' + out.join('') + '<g>' + wins.join('') + '</g>';
      /* the apps stand on the rooftops, evenly spread, on three stem heights so neighbouring names never collide */
      var narrow = W < 700, lv = [10, 32, 54], minTop = H;
      tops.forEach(function (t) { if (t.x > 0 && t.x < W) minTop = Math.min(minTop, t.y); });
      function roofAt(x) { var y = H; tops.forEach(function (t) { if (Math.abs(t.x - x) <= t.w / 2 + 2) y = Math.min(y, t.y); }); return y; }
      signs.innerHTML = APPS.map(function (a, i) {
        var tx = (i + .5) / APPS.length * W, row = i % 3;
        if (narrow) { row = Math.floor(i / 3); tx = Math.max(58, Math.min(W - 58, ((i % 3) + .5) / 3 * W + (row - 1) * W * .1)); }
        var top = roofAt(tx), stem = narrow ? (H - minTop) - (H - top) + 8 + row * 29 : lv[i % 3];
        return '<a href="ecosystem.html#' + a[0] + '" style="left:' + (tx / W * 100).toFixed(2) + '%;bottom:' + (H - top).toFixed(0) + 'px;--c:' + a[2] + ';--stem:' + stem + 'px;--dl:' + (i * .06).toFixed(2) + 's" tabindex="-1"><i></i>' + a[1] + '</a>';
      }).join('');
    }
    function drawStars() {
      var c = stars, w = c.clientWidth, h = c.clientHeight; if (!w) return; var d = Math.min(2, window.devicePixelRatio || 1);
      c.width = w * d; c.height = h * d; var x = c.getContext('2d'); x.scale(d, d); var s = 3, r = function () { s = (s * 16807) % 2147483647; return s / 2147483647; };
      for (var i = 0; i < Math.round(w * h / 4200); i++) { x.fillStyle = 'rgba(255,255,255,' + (.3 + r() * .7) + ')'; x.beginPath(); x.arc(r() * w, r() * h * .6, r() * 1.3 + .3, 0, 7); x.fill(); }
    }
    city(); drawStars();
    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { city(); drawStars(); }, 150); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(city);

    var p = 0, goal = 0, signsOn = false, running = false;
    function read() { var r = run.getBoundingClientRect(), span = r.height - window.innerHeight; goal = span > 0 ? Math.max(0, Math.min(1, -r.top / span)) : 0; kick(); }
    function apply() {
      scene.style.setProperty('--p', p.toFixed(4));
      scene.style.setProperty('--s2', Math.max(0, Math.min(1, 1 - Math.abs(p - .5) * 3.2)).toFixed(3));
      scene.classList.toggle('late', p > .55);
      var on = p > .62; if (on !== signsOn) { signsOn = on; signs.classList.toggle('on', on); [].forEach.call(signs.children, function (a) { a.tabIndex = on ? 0 : -1; }); }
      var mins = 8 * 60 + p * 14.5 * 60; if (time) time.textContent = String(Math.floor(mins / 60) % 24).padStart(2, '0') + ':' + String(Math.floor(mins % 60 / 15) * 15).padStart(2, '0');
    }
    function step() {
      p += (goal - p) * (reduced() ? 1 : .14); if (Math.abs(goal - p) < .0006) p = goal; apply();
      if (p !== goal) requestAnimationFrame(step); else running = false;
    }
    function kick() { if (!running) { running = true; requestAnimationFrame(step); } }
    window.addEventListener('scroll', read, { passive: true }); read();
  }
  if (window.Clive && Clive.booted) go(); else document.addEventListener('clive:ready', go);
})();
