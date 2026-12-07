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
      geo = { W: W, H: H, tops: tops };
      place();
    }
    var geo = null;
    function roofAt(x) { var y = geo.H; geo.tops.forEach(function (t) { if (Math.abs(t.x - x) <= t.w / 2 + 2) y = Math.min(y, t.y); }); return y; }
    /* the apps stand on the rooftops. Each sign tries its own spot first, then nearby roofs and other stem heights,
       and takes the first spot that clears the buttons, the text and the other signs. */
    function place() {
      if (!geo) return;
      var W = geo.W, H = geo.H, narrow = W < 700;
      signs.innerHTML = APPS.map(function (a, i) { return '<a href="ecosystem.html#' + a[0] + '" style="left:0;bottom:0;--c:' + a[2] + ';--dl:' + (i * .06).toFixed(2) + 's" tabindex="' + (signsOn ? 0 : -1) + '"><i></i>' + a[1] + '</a>'; }).join('');
      var box = signs.getBoundingClientRect(), pad = 8, obs = [];
      ['.sun-txt .ctas .btn', '.sun-txt .when', '.sun-night .h', '.sun-night p:not(.h)', '.sun-end', '.sun-time'].forEach(function (q) {
        [].forEach.call(scene.querySelectorAll(q), function (el) {
          var r = el.getBoundingClientRect(); if (!r.width) return;
          obs.push({ l: r.left - box.left - pad, r: r.right - box.left + pad, t: r.top - box.top - pad, b: r.bottom - box.top + pad });
        });
      });
      var lv = narrow ? [10, 34, 58, 82, 106] : [16, 44, 72, 100], placed = [], stemsUsed = [];
      function hit(r) { for (var k = 0; k < obs.length; k++) { var o = obs[k]; if (r.l < o.r && r.r > o.l && r.t < o.b && r.b > o.t) return true; } return false; }
      [].forEach.call(signs.children, function (el, i) {
        var w = el.offsetWidth, h = el.offsetHeight + 6, half = w / 2 + 6;
        var home = narrow ? ((i % 3) + .5) / 3 * W + (Math.floor(i / 3) - 1) * W * .1 : (i + .5) / APPS.length * W;
        var pref = narrow ? Math.floor(i / 3) : i % 3, stems = [lv[pref]].concat(lv.filter(function (_, j) { return j !== pref; }));
        var best = null, X2 = function (p, q) { return p.l < q.r && p.r > q.l && p.t < q.b && p.b > q.t; };
        for (var d = 0; d <= .4 && !(best && best.score === 0); d += .02) {
          var xs = d ? [home + d * W, home - d * W] : [home];
          for (var xi = 0; xi < xs.length; xi++) {
            var x = Math.max(half, Math.min(W - half, xs[xi])), roof = roofAt(x);
            for (var si = 0; si < stems.length; si++) {
              var bot = roof - stems[si], r = { l: x - w / 2 - 4, r: x + w / 2 + 4, t: bot - h, b: bot }, st = { l: x - 3, r: x + 3, t: bot, b: roof };
              if (r.t < 0) continue;
              /* a label over a button, the text or another label is bad; a stem crossing a label is only untidy */
              var score = (hit(r) ? 100 : 0) + placed.filter(function (q) { return X2(r, q); }).length * 40 +
                placed.filter(function (q) { return X2(st, q); }).length * 3 + stemsUsed.filter(function (q) { return X2(r, q); }).length * 3 + d * 4 + si * .5;
              if (!best || score < best.score) best = { x: x, roof: roof, stem: stems[si], r: r, st: st, score: score };
            }
          }
          if (best && best.score < 3) break;
        }
        placed.push(best.r); if (best.st) stemsUsed.push(best.st);
        el.style.left = (best.x / W * 100).toFixed(2) + '%';
        el.style.bottom = (H - best.roof).toFixed(0) + 'px';
        el.style.setProperty('--stem', best.stem + 'px');
      });
    }
    function drawStars() {
      var c = stars, w = c.clientWidth, h = c.clientHeight; if (!w) return; var d = Math.min(2, window.devicePixelRatio || 1);
      c.width = w * d; c.height = h * d; var x = c.getContext('2d'); x.scale(d, d); var s = 3, r = function () { s = (s * 16807) % 2147483647; return s / 2147483647; };
      for (var i = 0; i < Math.round(w * h / 4200); i++) { x.fillStyle = 'rgba(255,255,255,' + (.3 + r() * .7) + ')'; x.beginPath(); x.arc(r() * w, r() * h * .6, r() * 1.3 + .3, 0, 7); x.fill(); }
    }
    city(); drawStars();
    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { city(); place(); drawStars(); }, 150); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
    document.addEventListener('clive:lang', function () { setTimeout(place, 60); });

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
