/* Shaxmat board: squares, pieces that glide, drag or tap to move, legal-move dots, check glow, arrows,
   a promotion picker and a king that tips over at the end. Knows nothing about the rules: the game tells it
   which pieces may move (canMove), where they may go (targets) and what to do with a move (onMove). */
(function (G) {
  'use strict';
  var FILES = 'abcdefgh';
  function Board(host, o) {
    this.o = o || {}; this.host = host; this.orient = this.o.orient || 'w'; this.pieces = {}; this.sel = null; this.tg = []; this.marks = {}; this.userArrows = []; this.sysArrows = [];
    host.innerHTML = '<div class="bd" tabindex="-1"><div class="sqs"></div><svg class="arw" viewBox="0 0 800 800" aria-hidden="true"><defs>' +
      ['g', 'u', 'r', 'b'].map(function (k) { return '<marker id="ah' + k + '" viewBox="0 0 10 10" refX="5.2" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto"><path d="M0 0L10 5L0 10Z" class="ah ' + k + '"/></marker>'; }).join('') +
      '</defs><g class="al"></g></svg><div class="pcs"></div><div class="prm" hidden></div></div>';
    this.el = host.querySelector('.bd'); this.sqEl = this.el.querySelector('.sqs'); this.pcEl = this.el.querySelector('.pcs'); this.arEl = this.el.querySelector('.al');
    this.drawSquares(); this.theme(this.o.set, this.o.board); this.bind();
  }
  var BP = Board.prototype;
  BP.xy = function (n) { var f = n.charCodeAt(0) - 97, r = n.charCodeAt(1) - 49; return this.orient === 'w' ? [f, 7 - r] : [7 - f, r]; };
  BP.nameAt = function (x, y) { return this.orient === 'w' ? FILES[x] + (8 - y) : FILES[7 - x] + (y + 1); };
  BP.drawSquares = function () {
    var h = '', coords = this.o.coords !== false;
    for (var y = 0; y < 8; y++) for (var x = 0; x < 8; x++) {
      var n = this.nameAt(x, y), light = (n.charCodeAt(0) - 97 + n.charCodeAt(1) - 49) % 2 === 1;
      var fi = n.charCodeAt(0) - 97, ri = n.charCodeAt(1) - 49;
      h += '<div class="sq ' + (light ? 'l' : 'd') + '" data-s="' + n + '" style="background-position:' + ((fi * 97 + ri * 41) % 240) + 'px ' + ((fi * 59 + ri * 113) % 240) + 'px">' + (coords && x === 0 ? '<i class="cr">' + n[1] + '</i>' : '') + (coords && y === 7 ? '<i class="cf">' + n[0] + '</i>' : '') + '</div>';
    }
    this.sqEl.innerHTML = h; this.sq = {}; var self = this; Array.prototype.forEach.call(this.sqEl.children, function (e) { self.sq[e.getAttribute('data-s')] = e; });
    this.applyMarks();
  };
  BP.theme = function (set, board) {
    this.setId = set || this.setId || 'klassik'; var B = G.SXP.boards[board || this.boardId || 'yongoq'] || G.SXP.boards.yongoq; this.boardId = board || this.boardId || 'yongoq';
    var X = G.SXP, s = this.el.style; s.setProperty('--l', B.l); s.setProperty('--d', B.d); s.setProperty('--tex', X.tex(B.tex) || 'none'); s.setProperty('--texd', X.tex(B.texd || B.tex) || 'none'); s.setProperty('--gloss', B.gloss || 'none'); s.setProperty('--frame', X.tex(B.frame)); s.setProperty('--hl', B.hl);
    this.el.setAttribute('data-board', this.boardId);
    var self = this; Object.keys(this.pieces).forEach(function (k) { var p = self.pieces[k], u = X.img(self.setId, p.code); if (p.el.firstChild.getAttribute('src') !== u) p.el.firstChild.src = u; });
    /* once the bitmaps are ready, swap them in (once per set and board) */
    var key = this.setId + '|' + this.boardId;
    if (this.rasKey !== key) { this.rasKey = key; X.prep(this.setId, this.boardId).then(function () { if (self.rasKey === key && self.el.isConnected) self.theme(); }); }
  };
  BP.flip = function (o) { this.orient = o || (this.orient === 'w' ? 'b' : 'w'); this.drawSquares(); var self = this; Object.keys(this.pieces).forEach(function (k) { self.place(self.pieces[k], false); }); this.drawArrows(); };
  BP.place = function (p, anim) { var c = this.xy(p.sq); p.el.classList.toggle('na', !anim); p.el.style.transform = 'translate(' + c[0] * 100 + '%,' + c[1] * 100 + '%)'; };
  /* show a position: pieces keep their identity, so moves, castling and captures glide */
  BP.set = function (pos, o) {
    o = o || {}; var want = [], b = pos.b, self = this, anim = o.anim !== false && this.o.anim !== 0;
    for (var s = 0; s < 128; s++) { if (s & 0x88) { s += 7; continue; } var p = b[s]; if (p) want.push({ sq: FILES[s & 7] + ((s >> 4) + 1), code: ((p & 8) ? 'b' : 'w') + 'pnbrqk'[(p & 7) - 1] }); }
    var old = this.pieces, next = {}, free = [];
    want = want.filter(function (w) { var e = old[w.sq]; if (e && e.code === w.code) { next[w.sq] = e; delete old[w.sq]; return false; } return true; });
    Object.keys(old).forEach(function (k) { free.push(old[k]); });
    want.forEach(function (w) {
      var best = -1, bd = 99, c = self.xy(w.sq);
      free.forEach(function (f, i) { if (f.code !== w.code && !(o.promo && f.code[1] === 'p' && f.code[0] === w.code[0])) return; var fc = self.xy(f.sq), d = Math.abs(fc[0] - c[0]) + Math.abs(fc[1] - c[1]); if (d < bd) { bd = d; best = i; } });
      var p;
      if (best >= 0) { p = free.splice(best, 1)[0]; if (p.code !== w.code) { p.code = w.code; p.el.firstChild.src = G.SXP.img(self.setId, w.code); } p.sq = w.sq; self.place(p, anim); }
      else { var el = document.createElement('div'); el.className = 'pc na' + (anim ? ' new' : ''); el.innerHTML = '<img alt="" draggable="false" src="' + G.SXP.img(self.setId, w.code) + '">'; p = { el: el, code: w.code, sq: w.sq }; self.place(p, false); self.pcEl.appendChild(el); }
      p.el.setAttribute('data-p', w.code); next[w.sq] = p;
    });
    free.forEach(function (f) { f.el.classList.add('gone'); setTimeout(function () { f.el.remove(); }, 260); });
    this.pieces = next;
    this.last = o.last || null; this.check = o.check || null; this.tip = o.tip || null;
    Object.keys(next).forEach(function (k) { next[k].el.classList.toggle('tip', k === self.tip); });
    this.unselect(); this.applyMarks();
  };
  BP.applyMarks = function () {
    var self = this; if (!this.sq) return;
    Object.keys(this.sq).forEach(function (n) { var e = self.sq[n]; e.classList.remove('last', 'sel', 'chk', 'mv', 'cap', 'mk', 'hint', 'pre'); });
    if (this.last) this.last.forEach(function (n) { if (self.sq[n]) self.sq[n].classList.add('last'); });
    if (this.check && this.sq[this.check]) this.sq[this.check].classList.add('chk');
    if (this.sel) this.sq[this.sel].classList.add('sel');
    this.tg.forEach(function (t) { if (self.sq[t.to]) self.sq[t.to].classList.add(t.cap ? 'cap' : 'mv'); });
    Object.keys(this.marks).forEach(function (n) { if (self.sq[n]) self.sq[n].classList.add('mk'); });
    if (this.hintSq && this.sq[this.hintSq]) this.sq[this.hintSq].classList.add('hint');
    if (this.pre) this.pre.forEach(function (n) { if (self.sq[n]) self.sq[n].classList.add('pre'); });
  };
  BP.select = function (n) { this.sel = n; this.tg = this.o.targets ? this.o.targets(n) : []; this.applyMarks(); };
  BP.unselect = function () { this.sel = null; this.tg = []; this.applyMarks(); };
  BP.at = function (e) { var r = this.sqEl.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * 8), y = Math.floor((e.clientY - r.top) / r.height * 8); return x < 0 || y < 0 || x > 7 || y > 7 ? null : this.nameAt(x, y); };
  BP.bind = function () {
    var self = this, el = this.el, drag = null, arrow = null;
    el.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    el.addEventListener('pointerdown', function (e) {
      if (self.promoOpen) return;
      var n = self.at(e); if (!n) return;
      if (e.button === 2) { arrow = { from: n }; return; }
      if (e.button !== 0) return;
      if (self.userArrows.length || Object.keys(self.marks).length) { self.userArrows = []; self.marks = {}; self.drawArrows(); self.applyMarks(); }
      var p = self.pieces[n], mine = p && self.o.canMove && self.o.canMove(p.code[0]);
      if (self.sel && self.sel !== n && self.tg.some(function (t) { return t.to === n; }) && !(mine && !self.tg.some(function (t) { return t.to === n && t.cap; }))) { self.tryMove(self.sel, n, true); return; }
      if (mine) {
        e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) {}
        var was = self.sel === n; self.select(n);
        drag = { from: n, p: p, x: e.clientX, y: e.clientY, on: false, was: was };
        if (self.o.onPick) self.o.onPick(n);
      } else self.unselect();
    });
    el.addEventListener('pointermove', function (e) {
      if (!drag) return;
      if (!drag.on && Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) < 4) return;
      var r = self.pcEl.getBoundingClientRect(), sz = r.width / 8;
      if (!drag.on) { drag.on = true; drag.p.el.classList.add('drag', 'na'); }
      drag.p.el.style.transform = 'translate(' + (e.clientX - r.left - sz / 2) + 'px,' + (e.clientY - r.top - sz * 0.62) + 'px)';
      var over = self.at(e); if (over !== self.over) { if (self.over && self.sq[self.over]) self.sq[self.over].classList.remove('ov'); self.over = over; if (over && self.sq[over] && self.tg.some(function (t) { return t.to === over; })) self.sq[over].classList.add('ov'); }
    });
    function up(e) {
      if (arrow) { var to = self.at(e); if (to) { if (to === arrow.from) { if (self.marks[to]) delete self.marks[to]; else self.marks[to] = 1; self.applyMarks(); } else { var i = -1; self.userArrows.forEach(function (a, k) { if (a.f === arrow.from && a.t === to) i = k; }); if (i >= 0) self.userArrows.splice(i, 1); else self.userArrows.push({ f: arrow.from, t: to, c: e.shiftKey ? 'r' : e.altKey ? 'b' : 'g' }); self.drawArrows(); } } arrow = null; return; }
      if (!drag) return; var d = drag; drag = null;
      if (self.over && self.sq[self.over]) self.sq[self.over].classList.remove('ov'); self.over = null;
      d.p.el.classList.remove('drag');
      if (!d.on) { if (d.was) self.unselect(); return; }
      var to2 = self.at(e);
      if (to2 && to2 !== d.from && self.tg.some(function (t) { return t.to === to2; })) self.tryMove(d.from, to2, false);
      else { self.place(d.p, true); }
    }
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', function () { if (drag) { drag.p.el.classList.remove('drag'); self.place(drag.p, true); drag = null; } });
  };
  BP.tryMove = function (from, to, anim) {
    var self = this, p = this.pieces[from];
    if (!anim && p) { var c = this.xy(to); p.el.classList.add('na'); p.el.style.transform = 'translate(' + c[0] * 100 + '%,' + c[1] * 100 + '%)'; }
    this.unselect();
    var res = this.o.onMove ? this.o.onMove(from, to) : false;
    Promise.resolve(res).then(function (ok) { if (!ok && p && self.pieces[from] === p) self.place(p, true); });
  };
  /* promotion picker over the file the pawn reaches */
  BP.promo = function (to, color) {
    var self = this, box = this.el.querySelector('.prm'), c = this.xy(to), down = c[1] === 0;
    this.promoOpen = true;
    return new Promise(function (ok) {
      box.hidden = false;
      box.innerHTML = '<div class="pbg"></div><div class="pcol" style="left:' + c[0] * 12.5 + '%;' + (down ? 'top:0' : 'bottom:0') + '">' + ['q', 'n', 'r', 'b'].map(function (k) { return '<button data-k="' + k + '"><img alt="' + k + '" src="' + G.SXP.img(self.setId, color + k) + '"></button>'; }).join('') + '</div>';
      function done(v) { box.hidden = true; box.innerHTML = ''; self.promoOpen = false; ok(v); }
      box.querySelector('.pbg').onclick = function () { done(null); };
      Array.prototype.forEach.call(box.querySelectorAll('[data-k]'), function (b) { b.onclick = function () { done(b.getAttribute('data-k')); }; });
    });
  };
  BP.arrows = function (list) { this.sysArrows = list || []; this.drawArrows(); };
  BP.drawArrows = function () {
    var self = this, all = this.sysArrows.concat(this.userArrows), h = '';
    all.forEach(function (a) {
      var f = self.xy(a.f), t = self.xy(a.t), x1 = f[0] * 100 + 50, y1 = f[1] * 100 + 50, x2 = t[0] * 100 + 50, y2 = t[1] * 100 + 50, dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy), k = (L - 26) / L;
      var knight = Math.abs(f[0] - t[0]) * Math.abs(f[1] - t[1]) === 2;
      if (knight) { var mx = Math.abs(dx) > Math.abs(dy) ? x2 : x1, my = Math.abs(dx) > Math.abs(dy) ? y1 : y2, ex = x2 - (x2 - mx) * 0.26, ey = y2 - (y2 - my) * 0.26; h += '<path class="ar ' + (a.c || 'g') + '" d="M' + x1 + ' ' + y1 + 'L' + mx + ' ' + my + 'L' + ex + ' ' + ey + '" marker-end="url(#ah' + (a.c || 'g') + ')"/>'; }
      else h += '<line class="ar ' + (a.c || 'g') + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + (x1 + dx * k) + '" y2="' + (y1 + dy * k) + '" marker-end="url(#ah' + (a.c || 'g') + ')"/>';
    });
    this.arEl.innerHTML = h;
  };
  BP.premove = function (list) { this.pre = list || null; this.applyMarks(); };
  BP.hint = function (sq) { this.hintSq = sq; this.applyMarks(); };
  BP.shake = function () { this.el.classList.remove('shk'); void this.el.offsetWidth; this.el.classList.add('shk'); };

  /* a still picture of a position for cards and previews */
  function mini(fen, o) {
    o = o || {}; var set = o.set || 'klassik', B = G.SXP.boards[o.board || 'yongoq'] || G.SXP.boards.yongoq, rows = String(fen || '').split(' ')[0].split('/'), h = '', flip = o.orient === 'b', last = o.last || [];
    var grid = []; rows.forEach(function (row) { var r = []; row.split('').forEach(function (ch) { if (/\d/.test(ch)) for (var i = 0; i < +ch; i++) r.push(''); else r.push(ch); }); grid.push(r); });
    for (var y = 0; y < 8; y++) for (var x = 0; x < 8; x++) {
      var ry = flip ? 7 - y : y, rx = flip ? 7 - x : x, ch = (grid[ry] || [])[rx] || '', n = FILES[rx] + (8 - ry), light = (rx + ry) % 2 === 0;
      var code = ch ? (ch === ch.toUpperCase() ? 'w' : 'b') + ch.toLowerCase() : '';
      h += '<i class="' + (light ? 'l' : 'd') + (last.indexOf(n) >= 0 ? ' last' : '') + '">' + (code ? '<img alt="" src="' + G.SXP.img(set, code) + '">' : '') + '</i>';
    }
    return '<div class="mini" style="' + ('--l:' + B.l + ';--d:' + B.d + ';--frame:' + B.frame + ';--hl:' + B.hl + ';--tex:' + (G.SXP.tex(B.tex) || 'none') + ';--texd:' + (G.SXP.tex(B.texd || B.tex) || 'none')).replace(/&/g, '&amp;').replace(/"/g, '&quot;') + '">' + h + '</div>';
  }
  G.SXB = { Board: Board, mini: mini };
})(window);
