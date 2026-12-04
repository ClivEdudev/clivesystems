/* Shaxmat engine: every rule of chess and a bot that searches.
   Board: 0x88 (sq = rank * 16 + file, rank 0 is White's first rank). Pieces: type 1..6 (P N B R Q K), +8 for Black.
   A move is one integer: from | to << 7 | promotion << 14 | flags << 17.
   Works in a page (window.SXE) and in a worker (self.SXE). */
(function (G) {
  'use strict';
  var P = 1, N = 2, B = 3, R = 4, Q = 5, K = 6;
  var F_CAP = 1, F_EP = 2, F_CASTLE = 4, F_DOUBLE = 8, F_PROMO = 16;
  var ND = [-33, -31, -18, -14, 14, 18, 31, 33], BD = [-17, -15, 15, 17], RD = [-16, -1, 1, 16], KD = [-17, -16, -15, -1, 1, 15, 16, 17];
  var SYM = ' PNBRQK', VAL = [0, 100, 320, 330, 500, 900, 0];
  /* castling rights lost when a piece leaves or lands on these squares */
  var CR = new Int8Array(128); for (var i = 0; i < 128; i++) CR[i] = 15;
  CR[0] &= ~2; CR[7] &= ~1; CR[4] &= ~3; CR[112] &= ~8; CR[119] &= ~4; CR[116] &= ~12;

  /* zobrist keys from a fixed seed, so a position always hashes the same */
  var seed = 0x9E3779B9; function rnd() { seed ^= seed << 13; seed >>>= 0; seed ^= seed >>> 17; seed ^= seed << 5; seed >>>= 0; return seed; }
  var ZL = [], ZH = []; for (var p = 0; p < 16; p++) { ZL.push(new Uint32Array(128)); ZH.push(new Uint32Array(128)); for (var s = 0; s < 128; s++) { ZL[p][s] = rnd(); ZH[p][s] = rnd(); } }
  var ZSL = rnd(), ZSH = rnd(), ZCL = new Uint32Array(16), ZCH = new Uint32Array(16), ZEL = new Uint32Array(8), ZEH = new Uint32Array(8);
  for (i = 0; i < 16; i++) { ZCL[i] = rnd(); ZCH[i] = rnd(); } for (i = 0; i < 8; i++) { ZEL[i] = rnd(); ZEH[i] = rnd(); }

  function sqName(sq) { return 'abcdefgh'[sq & 7] + ((sq >> 4) + 1); }
  function sqOf(n) { return (n.charCodeAt(1) - 49) * 16 + (n.charCodeAt(0) - 97); }
  function mFrom(m) { return m & 127; } function mTo(m) { return (m >> 7) & 127; } function mPromo(m) { return (m >> 14) & 7; } function mFlags(m) { return m >>> 17; }
  function mk(f, t, pr, fl) { return f | (t << 7) | (pr << 14) | (fl << 17); }

  function Pos(fen) { this.b = new Int8Array(128); this.load(fen || Pos.START); }
  Pos.START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  var PP = Pos.prototype;
  PP.load = function (fen) {
    var f = String(fen).trim().split(/\s+/), rows = f[0].split('/'); if (rows.length !== 8) throw new Error('bad fen');
    this.b.fill(0); this.king = [-1, -1];
    for (var r = 0; r < 8; r++) { var file = 0, row = rows[r]; for (var k = 0; k < row.length; k++) { var c = row[k]; if (c >= '1' && c <= '8') { file += +c; continue; } var t = ' pnbrqk'.indexOf(c.toLowerCase()); if (t < 1 || file > 7) throw new Error('bad fen'); var sq = (7 - r) * 16 + file, col = c === c.toLowerCase() ? 1 : 0; this.b[sq] = t | (col << 3); if (t === K) this.king[col] = sq; file++; } if (file !== 8) throw new Error('bad fen'); }
    if (this.king[0] < 0 || this.king[1] < 0) throw new Error('bad fen');
    this.side = f[1] === 'b' ? 1 : 0;
    var cs = f[2] || '-'; this.castle = (cs.indexOf('K') >= 0 ? 1 : 0) | (cs.indexOf('Q') >= 0 ? 2 : 0) | (cs.indexOf('k') >= 0 ? 4 : 0) | (cs.indexOf('q') >= 0 ? 8 : 0);
    if (this.b[4] !== K || this.b[7] !== R) this.castle &= ~1; if (this.b[4] !== K || this.b[0] !== R) this.castle &= ~2;
    if (this.b[116] !== (K | 8) || this.b[119] !== (R | 8)) this.castle &= ~4; if (this.b[116] !== (K | 8) || this.b[112] !== (R | 8)) this.castle &= ~8;
    this.ep = f[3] && f[3] !== '-' ? sqOf(f[3]) : -1;
    this.half = +(f[4] || 0); this.full = +(f[5] || 1);
    this.stack = []; this.rehash(); this.keys = [this.key()];
  };
  PP.rehash = function () {
    var l = 0, h = 0; for (var s = 0; s < 128; s++) { if (s & 0x88) { s += 7; continue; } var p = this.b[s]; if (p) { l ^= ZL[p][s]; h ^= ZH[p][s]; } }
    if (this.side) { l ^= ZSL; h ^= ZSH; } l ^= ZCL[this.castle]; h ^= ZCH[this.castle]; if (this.ep >= 0) { l ^= ZEL[this.ep & 7]; h ^= ZEH[this.ep & 7]; }
    this.hl = l >>> 0; this.hh = h >>> 0;
  };
  PP.key = function () { return (this.hh & 0x1FFFFF) * 4294967296 + this.hl; };
  PP.fen = function () {
    var out = []; for (var r = 7; r >= 0; r--) { var row = '', e = 0; for (var f = 0; f < 8; f++) { var p = this.b[r * 16 + f]; if (!p) { e++; continue; } if (e) { row += e; e = 0; } var ch = SYM[p & 7]; row += p & 8 ? ch.toLowerCase() : ch; } if (e) row += e; out.push(row); }
    var c = (this.castle & 1 ? 'K' : '') + (this.castle & 2 ? 'Q' : '') + (this.castle & 4 ? 'k' : '') + (this.castle & 8 ? 'q' : '');
    return out.join('/') + ' ' + (this.side ? 'b' : 'w') + ' ' + (c || '-') + ' ' + (this.ep >= 0 ? sqName(this.ep) : '-') + ' ' + this.half + ' ' + this.full;
  };
  PP.clone = function () { var p = Object.create(PP); p.b = new Int8Array(this.b); p.king = this.king.slice(); p.side = this.side; p.castle = this.castle; p.ep = this.ep; p.half = this.half; p.full = this.full; p.hl = this.hl; p.hh = this.hh; p.stack = []; p.keys = this.keys.slice(); return p; };

  /* is square sq attacked by colour `by`? */
  PP.attacked = function (sq, by) {
    var b = this.b, s, d, i, p;
    if (by === 0) { s = sq - 15; if (!(s & 0x88) && b[s] === P) return true; s = sq - 17; if (!(s & 0x88) && b[s] === P) return true; }
    else { s = sq + 15; if (!(s & 0x88) && b[s] === (P | 8)) return true; s = sq + 17; if (!(s & 0x88) && b[s] === (P | 8)) return true; }
    var kn = N | (by << 3), kg = K | (by << 3), bq = Q | (by << 3), bb = B | (by << 3), rr = R | (by << 3);
    for (i = 0; i < 8; i++) { s = sq + ND[i]; if (!(s & 0x88) && b[s] === kn) return true; s = sq + KD[i]; if (!(s & 0x88) && b[s] === kg) return true; }
    for (i = 0; i < 4; i++) { d = BD[i]; s = sq + d; while (!(s & 0x88)) { p = b[s]; if (p) { if (p === bb || p === bq) return true; break; } s += d; } }
    for (i = 0; i < 4; i++) { d = RD[i]; s = sq + d; while (!(s & 0x88)) { p = b[s]; if (p) { if (p === rr || p === bq) return true; break; } s += d; } }
    return false;
  };
  PP.inCheck = function (side) { side = side == null ? this.side : side; return this.attacked(this.king[side], side ^ 1); };

  /* pseudo-legal moves (captures only when caps) */
  PP.gen = function (caps) {
    var out = [], b = this.b, us = this.side, them = us ^ 1, s, t, p, ty, i, d;
    for (s = 0; s < 128; s++) {
      if (s & 0x88) { s += 7; continue; }
      p = b[s]; if (!p || (p >> 3) !== us) continue; ty = p & 7;
      if (ty === P) {
        var fw = us ? -16 : 16, last = us ? 0 : 7, startR = us ? 6 : 1;
        t = s + fw;
        if (!(t & 0x88) && !b[t]) {
          if ((t >> 4) === last) { out.push(mk(s, t, Q, F_PROMO), mk(s, t, N, F_PROMO)); if (!caps) out.push(mk(s, t, R, F_PROMO), mk(s, t, B, F_PROMO)); }
          else if (!caps) { out.push(mk(s, t, 0, 0)); if ((s >> 4) === startR && !b[t + fw]) out.push(mk(s, t + fw, 0, F_DOUBLE)); }
        }
        for (i = -1; i <= 1; i += 2) {
          t = s + fw + i; if (t & 0x88) continue;
          if (b[t] && (b[t] >> 3) === them) { if ((t >> 4) === last) { out.push(mk(s, t, Q, F_CAP | F_PROMO), mk(s, t, N, F_CAP | F_PROMO)); if (!caps) out.push(mk(s, t, R, F_CAP | F_PROMO), mk(s, t, B, F_CAP | F_PROMO)); } else out.push(mk(s, t, 0, F_CAP)); }
          else if (t === this.ep) out.push(mk(s, t, 0, F_CAP | F_EP));
        }
      } else if (ty === N || ty === K) {
        var dirs = ty === N ? ND : KD;
        for (i = 0; i < 8; i++) { t = s + dirs[i]; if (t & 0x88) continue; if (!b[t]) { if (!caps) out.push(mk(s, t, 0, 0)); } else if ((b[t] >> 3) === them) out.push(mk(s, t, 0, F_CAP)); }
        if (ty === K && !caps) {
          if (us === 0 && s === 4) {
            if ((this.castle & 1) && !b[5] && !b[6] && !this.attacked(4, 1) && !this.attacked(5, 1) && !this.attacked(6, 1)) out.push(mk(4, 6, 0, F_CASTLE));
            if ((this.castle & 2) && !b[3] && !b[2] && !b[1] && !this.attacked(4, 1) && !this.attacked(3, 1) && !this.attacked(2, 1)) out.push(mk(4, 2, 0, F_CASTLE));
          } else if (us === 1 && s === 116) {
            if ((this.castle & 4) && !b[117] && !b[118] && !this.attacked(116, 0) && !this.attacked(117, 0) && !this.attacked(118, 0)) out.push(mk(116, 118, 0, F_CASTLE));
            if ((this.castle & 8) && !b[115] && !b[114] && !b[113] && !this.attacked(116, 0) && !this.attacked(115, 0) && !this.attacked(114, 0)) out.push(mk(116, 114, 0, F_CASTLE));
          }
        }
      } else {
        var ds = ty === B ? BD : ty === R ? RD : KD;
        for (i = 0; i < ds.length; i++) { d = ds[i]; t = s + d; while (!(t & 0x88)) { if (!b[t]) { if (!caps) out.push(mk(s, t, 0, 0)); } else { if ((b[t] >> 3) === them) out.push(mk(s, t, 0, F_CAP)); break; } t += d; } }
      }
    }
    return out;
  };

  /* play a move; returns false (and takes it back) if it leaves the king in check */
  PP.make = function (m) {
    var b = this.b, f = m & 127, t = (m >> 7) & 127, fl = m >>> 17, us = this.side, p = b[f], cap = b[t], l = this.hl, h = this.hh;
    this.stack.push(m, cap, this.castle, this.ep, this.half, l, h);
    if (this.ep >= 0) { l ^= ZEL[this.ep & 7]; h ^= ZEH[this.ep & 7]; }
    l ^= ZCL[this.castle]; h ^= ZCH[this.castle];
    if (fl & F_EP) { var cs = t + (us ? 16 : -16); cap = b[cs]; b[cs] = 0; l ^= ZL[cap][cs]; h ^= ZH[cap][cs]; }
    else if (cap) { l ^= ZL[cap][t]; h ^= ZH[cap][t]; }
    l ^= ZL[p][f]; h ^= ZH[p][f]; b[f] = 0;
    var np = fl & F_PROMO ? ((m >> 14) & 7) | (us << 3) : p;
    b[t] = np; l ^= ZL[np][t]; h ^= ZH[np][t];
    if (fl & F_CASTLE) { var rf = t > f ? t + 1 : t - 2, rt = t > f ? t - 1 : t + 1, rk = b[rf]; b[rf] = 0; b[rt] = rk; l ^= ZL[rk][rf] ^ ZL[rk][rt]; h ^= ZH[rk][rf] ^ ZH[rk][rt]; }
    if ((p & 7) === K) this.king[us] = t;
    this.castle &= CR[f] & CR[t]; l ^= ZCL[this.castle]; h ^= ZCH[this.castle];
    this.ep = -1; if (fl & F_DOUBLE) { this.ep = (f + t) >> 1; l ^= ZEL[this.ep & 7]; h ^= ZEH[this.ep & 7]; }
    this.half = (p & 7) === P || cap ? 0 : this.half + 1; if (us) this.full++;
    this.side = us ^ 1; l ^= ZSL; h ^= ZSH; this.hl = l >>> 0; this.hh = h >>> 0;
    this.keys.push(this.key());
    if (this.attacked(this.king[us], us ^ 1)) { this.unmake(); return false; }
    return true;
  };
  PP.unmake = function () {
    var st = this.stack, n = st.length, h = st[n - 1], l = st[n - 2], half = st[n - 3], ep = st[n - 4], castle = st[n - 5], cap = st[n - 6], m = st[n - 7];
    st.length = n - 7; this.keys.pop();
    var b = this.b, f = m & 127, t = (m >> 7) & 127, fl = m >>> 17, us = this.side ^ 1, p = b[t];
    if (fl & F_PROMO) p = P | (us << 3);
    b[f] = p; b[t] = 0;
    if (fl & F_EP) b[t + (us ? 16 : -16)] = P | ((us ^ 1) << 3); else b[t] = cap;
    if (fl & F_CASTLE) { var rf = t > f ? t + 1 : t - 2, rt = t > f ? t - 1 : t + 1; b[rf] = b[rt]; b[rt] = 0; }
    if ((p & 7) === K) this.king[us] = f;
    this.side = us; this.castle = castle; this.ep = ep; this.half = half; if (us) this.full--; this.hl = l; this.hh = h;
  };
  PP.nullMove = function () { this.stack.push(0, 0, this.castle, this.ep, this.half, this.hl, this.hh); var l = this.hl, h = this.hh; if (this.ep >= 0) { l ^= ZEL[this.ep & 7]; h ^= ZEH[this.ep & 7]; } this.ep = -1; this.side ^= 1; l ^= ZSL; h ^= ZSH; this.hl = l >>> 0; this.hh = h >>> 0; this.keys.push(this.key()); };
  PP.unNull = function () { var st = this.stack, n = st.length; this.hh = st[n - 1]; this.hl = st[n - 2]; this.half = st[n - 3]; this.ep = st[n - 4]; this.castle = st[n - 5]; st.length = n - 7; this.keys.pop(); this.side ^= 1; };

  PP.legal = function () { var out = [], ms = this.gen(false); for (var i = 0; i < ms.length; i++) if (this.make(ms[i])) { this.unmake(); out.push(ms[i]); } return out; };
  PP.perft = function (d) { if (!d) return 1; var n = 0, ms = this.gen(false); for (var i = 0; i < ms.length; i++) if (this.make(ms[i])) { n += d === 1 ? 1 : this.perft(d - 1); this.unmake(); } return n; };
  PP.reps = function () { var k = this.keys[this.keys.length - 1], c = 0, lim = Math.max(0, this.keys.length - 1 - this.half); for (var i = this.keys.length - 1; i >= lim; i -= 2) if (this.keys[i] === k) c++; return c; };
  PP.insufficient = function () {
    var minors = 0, bishops = [0, 0], other = false;
    for (var s = 0; s < 128; s++) { if (s & 0x88) { s += 7; continue; } var t = this.b[s] & 7; if (!t || t === K) continue; if (t === N) minors++; else if (t === B) { minors++; bishops[((s >> 4) + (s & 7)) & 1]++; } else { other = true; break; } }
    if (other) return false; if (minors <= 1) return true; return minors === bishops[0] + bishops[1] && (!bishops[0] || !bishops[1]);
  };
  /* is the game over? */
  PP.status = function () {
    var leg = this.legal();
    if (!leg.length) return this.inCheck() ? { over: true, result: this.side ? '1-0' : '0-1', reason: 'checkmate', winner: this.side ^ 1 } : { over: true, result: '1/2-1/2', reason: 'stalemate' };
    if (this.insufficient()) return { over: true, result: '1/2-1/2', reason: 'material' };
    if (this.half >= 100) return { over: true, result: '1/2-1/2', reason: 'fifty' };
    if (this.reps() >= 3) return { over: true, result: '1/2-1/2', reason: 'repetition' };
    return { over: false, check: this.inCheck(), moves: leg };
  };

  /* names */
  PP.uci = function (m) { return sqName(m & 127) + sqName((m >> 7) & 127) + (mPromo(m) ? ' pnbrqk'[mPromo(m)] : ''); };
  PP.fromUci = function (u) { if (!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(u || '')) return 0; var f = sqOf(u.slice(0, 2)), t = sqOf(u.slice(2, 4)), pr = u[4] ? ' pnbrqk'.indexOf(u[4]) : 0, leg = this.legal(); for (var i = 0; i < leg.length; i++) { var m = leg[i]; if (mFrom(m) === f && mTo(m) === t && (mPromo(m) || 0) === (pr || (mFlags(m) & F_PROMO ? Q : 0))) return m; } return 0; };
  PP.san = function (m, leg) {
    leg = leg || this.legal(); var f = m & 127, t = (m >> 7) & 127, fl = m >>> 17, p = this.b[f] & 7, s;
    if (fl & F_CASTLE) s = t > f ? 'O-O' : 'O-O-O';
    else {
      s = p === P ? '' : SYM[p];
      if (p !== P) { var amb = leg.filter(function (x) { return x !== m && ((x >> 7) & 127) === t && (this.b[x & 127] & 7) === p; }, this); if (amb.length) { var sf = amb.some(function (x) { return ((x & 127) & 7) === (f & 7); }), sr = amb.some(function (x) { return ((x & 127) >> 4) === (f >> 4); }); s += !sf ? 'abcdefgh'[f & 7] : !sr ? (f >> 4) + 1 : sqName(f); } }
      if (fl & F_CAP) s += (p === P ? 'abcdefgh'[f & 7] : '') + 'x';
      s += sqName(t); if (fl & F_PROMO) s += '=' + SYM[(m >> 14) & 7];
    }
    if (this.make(m)) { if (this.inCheck()) s += this.legal().length ? '+' : '#'; this.unmake(); }
    return s;
  };
  PP.fromSan = function (san) { var clean = String(san).replace(/[+#?!]/g, '').replace(/0/g, 'O'), leg = this.legal(); for (var i = 0; i < leg.length; i++) if (this.san(leg[i], leg).replace(/[+#]/g, '') === clean) return leg[i]; return 0; };
  PP.piece = function (name) { var p = this.b[sqOf(name)]; return p ? ((p & 8) ? 'b' : 'w') + 'pnbrqk'[(p & 7) - 1] : null; };
  PP.material = function () { var m = [0, 0], caps = [[], []], cnt = [[0, 8, 2, 2, 2, 1, 1], [0, 8, 2, 2, 2, 1, 1]]; for (var s = 0; s < 128; s++) { if (s & 0x88) { s += 7; continue; } var p = this.b[s]; if (!p) continue; m[p >> 3] += VAL[p & 7]; cnt[p >> 3][p & 7]--; } return { w: m[0], b: m[1], lost: cnt }; };

  /* ---------------------------------------------------------------- evaluation */
  /* piece-square tables from White's side, a8..h8 first (the "simplified evaluation function"), plus an endgame king */
  var PST = {
    1: [0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5, 0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0],
    2: [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50],
    3: [-20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20],
    4: [0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5, 5, 0, 0, 0],
    5: [-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5, 0, 5, 5, 5, 5, 0, -5, 0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20],
    6: [-30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20],
    7: [-50, -40, -30, -20, -20, -30, -40, -50, -30, -20, -10, 0, 0, -10, -20, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -30, 0, 0, 0, 0, -30, -30, -50, -30, -30, -30, -30, -30, -30, -50]
  };
  var PH = [0, 0, 1, 1, 2, 4, 0];
  PP.evaluate = function () {
    var b = this.b, mg = [0, 0], eg = [0, 0], phase = 0, bish = [0, 0];
    for (var s = 0; s < 128; s++) {
      if (s & 0x88) { s += 7; continue; } var p = b[s]; if (!p) continue;
      var c = p >> 3, t = p & 7, idx = c ? (s >> 4) * 8 + (s & 7) : (7 - (s >> 4)) * 8 + (s & 7);
      phase += PH[t]; if (t === B) bish[c]++;
      if (t === K) { mg[c] += PST[6][idx]; eg[c] += PST[7][idx]; }
      else { var v = VAL[t] + PST[t][idx]; mg[c] += v; eg[c] += v + (t === P ? (c ? 7 - (s >> 4) : (s >> 4)) * 6 : 0); }
    }
    if (bish[0] >= 2) { mg[0] += 30; eg[0] += 40; } if (bish[1] >= 2) { mg[1] += 30; eg[1] += 40; }
    phase = Math.min(24, phase);
    var w = ((mg[0] - mg[1]) * phase + (eg[0] - eg[1]) * (24 - phase)) / 24;
    return (this.side ? -w : w) + 10;
  };

  /* ---------------------------------------------------------------- search */
  var MATE = 100000, INF = 1000000;
  function Searcher(pos) { this.pos = pos; this.tt = new Map(); this.killers = []; this.hist = new Int32Array(128 * 128); this.nodes = 0; this.stop = false; this.deadline = 0; }
  var SP = Searcher.prototype;
  SP.order = function (ms, ttm, ply) {
    var b = this.pos.b, k = this.killers[ply] || [], sc = new Array(ms.length);
    for (var i = 0; i < ms.length; i++) {
      var m = ms[i], s = 0;
      if (m === ttm) s = 1e7;
      else if ((m >>> 17) & F_CAP) s = 1e6 + VAL[b[(m >> 7) & 127] & 7 || 1] * 10 - VAL[b[m & 127] & 7];
      else if ((m >>> 17) & F_PROMO) s = 9e5;
      else if (m === k[0]) s = 8e5; else if (m === k[1]) s = 7e5;
      else s = this.hist[(m & 127) * 128 + ((m >> 7) & 127)];
      sc[i] = s;
    }
    var idx = ms.map(function (_, i) { return i; }).sort(function (a, b2) { return sc[b2] - sc[a]; });
    return idx.map(function (i) { return ms[i]; });
  };
  SP.time = function () { if ((++this.nodes & 2047) === 0 && this.deadline && Date.now() > this.deadline) this.stop = true; return this.stop; };
  SP.qs = function (a, bt, ply) {
    if (this.time()) return 0;
    var stand = this.pos.evaluate(); if (stand >= bt) return stand; if (stand > a) a = stand;
    var ms = this.order(this.pos.gen(true), 0, 60);
    for (var i = 0; i < ms.length; i++) {
      var m = ms[i]; if (!((m >>> 17) & F_PROMO) && stand + VAL[this.pos.b[(m >> 7) & 127] & 7] + 200 < a) continue;
      if (!this.pos.make(m)) continue; var v = -this.qs(-bt, -a, ply + 1); this.pos.unmake();
      if (this.stop) return 0; if (v >= bt) return v; if (v > a) a = v;
    }
    return a;
  };
  SP.nm = function (a, bt, d, ply, allowNull) {
    var pos = this.pos;
    if (ply && (pos.half >= 100 || pos.reps() >= 2 || pos.insufficient())) return 0;
    var inC = pos.inCheck(); if (inC) d++;
    if (d <= 0) return this.qs(a, bt, ply);
    if (this.time()) return 0;
    var key = pos.key(), e = this.tt.get(key), ttm = 0;
    if (e) { ttm = e.m; if (ply && e.d >= d) { var v0 = e.v; if (v0 > MATE - 500) v0 -= ply; else if (v0 < -MATE + 500) v0 += ply; if (e.f === 0 || (e.f === 1 && v0 >= bt) || (e.f === 2 && v0 <= a)) return v0; } }
    if (allowNull && !inC && d >= 3 && ply && pos.evaluate() >= bt && this.hasPieces()) {
      pos.nullMove(); var nv = -this.nm(-bt, -bt + 1, d - 3, ply + 1, false); pos.unNull(); if (this.stop) return 0; if (nv >= bt) return bt;
    }
    var ms = this.order(pos.gen(false), ttm, ply), best = -INF, bm = 0, a0 = a, n = 0;
    for (var i = 0; i < ms.length; i++) {
      var m = ms[i]; if (!pos.make(m)) continue; n++;
      var v;
      if (n === 1) v = -this.nm(-bt, -a, d - 1, ply + 1, true);
      else { var red = n > 4 && d >= 3 && !inC && !((m >>> 17) & (F_CAP | F_PROMO)) && !pos.inCheck() ? 1 : 0; v = -this.nm(-a - 1, -a, d - 1 - red, ply + 1, true); if (v > a && v < bt) v = -this.nm(-bt, -a, d - 1, ply + 1, true); }
      pos.unmake(); if (this.stop) return 0;
      if (v > best) { best = v; bm = m; }
      if (v > a) { a = v; if (a >= bt) { if (!((m >>> 17) & F_CAP)) { var kk = this.killers[ply] = this.killers[ply] || [0, 0]; if (kk[0] !== m) { kk[1] = kk[0]; kk[0] = m; } this.hist[(m & 127) * 128 + ((m >> 7) & 127)] += d * d; } break; } }
    }
    if (!n) return inC ? -MATE + ply : 0;
    var sv = best; if (sv > MATE - 500) sv += ply; else if (sv < -MATE + 500) sv -= ply;
    if (this.tt.size > 400000) this.tt.clear();
    this.tt.set(key, { d: d, v: sv, f: best <= a0 ? 2 : best >= bt ? 1 : 0, m: bm });
    return best;
  };
  SP.hasPieces = function () { var b = this.pos.b, us = this.pos.side; for (var s = 0; s < 128; s++) { if (s & 0x88) { s += 7; continue; } var p = b[s]; if (p && (p >> 3) === us && (p & 7) > 1 && (p & 7) < 6) return true; } return false; };
  SP.pv = function (n) { var out = [], pos = this.pos, made = 0; for (var i = 0; i < n; i++) { var e = this.tt.get(pos.key()); if (!e || !e.m) break; var leg = pos.legal(); if (leg.indexOf(e.m) < 0) break; out.push(pos.uci(e.m)); pos.make(e.m); made++; } while (made--) pos.unmake(); return out; };
  /* find a move: {depth, ms, noise (centipawns of randomness), blunder (chance of a random reasonable move)} */
  SP.go = function (o) {
    o = o || {}; var pos = this.pos, maxD = o.depth || 64, t0 = Date.now(); this.deadline = o.ms ? t0 + o.ms : 0; this.stop = false; this.nodes = 0;
    var leg = pos.legal(); if (!leg.length) return null;
    var res = { move: leg[0], score: 0, depth: 0 };
    if (o.noise || o.blunder) {
      /* the friendly levels: score every root move shallowly, then choose with a little human error */
      var d0 = Math.min(maxD, 3), scored = [];
      /* never think forever on a slow phone: after a couple of seconds, choose among the moves looked at so far */
      if (!this.deadline) this.deadline = t0 + 2500;
      for (var i = 0; i < leg.length; i++) { pos.make(leg[i]); var v = -this.nm(-INF, INF, d0 - 1, 1, true); pos.unmake(); if (this.stop) break; scored.push({ m: leg[i], v: v }); }
      if (!scored.length) { var any = leg[Math.floor((o.rand || Math.random)() * leg.length)]; return { move: any, uci: pos.uci(any), score: 0, depth: 0, pv: [pos.uci(any)] }; }
      scored.sort(function (x, y) { return y.v - x.v; });
      var rnd2 = o.rand || Math.random, pick;
      if (o.blunder && rnd2() < o.blunder) { var ok = scored.filter(function (x) { return x.v > scored[0].v - 350; }); pick = ok[Math.floor(rnd2() * ok.length)]; }
      else { var bestS = -INF; scored.forEach(function (x) { var nv = x.v + (rnd2() * 2 - 1) * o.noise; if (x.v > MATE - 500) nv = x.v; if (nv > bestS) { bestS = nv; pick = x; } }); }
      return { move: pick.m, uci: pos.uci(pick.m), score: pick.v, depth: d0, pv: [pos.uci(pick.m)] };
    }
    for (var d = 1; d <= maxD; d++) {
      var v2 = this.nm(-INF, INF, d, 0, false);
      if (this.stop && d > 1) break;
      var e = this.tt.get(pos.key()); if (e && e.m) res = { move: e.m, score: v2, depth: d };
      if (Math.abs(v2) > MATE - 500 && d > 2) break;
      if (o.ms && Date.now() - t0 > o.ms * 0.55) break;
    }
    res.uci = pos.uci(res.move); res.pv = this.pv(10); if (!res.pv.length) res.pv = [res.uci]; res.nodes = this.nodes; res.ms = Date.now() - t0;
    res.mate = Math.abs(res.score) > MATE - 500 ? Math.sign(res.score) * Math.ceil((MATE - Math.abs(res.score)) / 2) : 0;
    return res;
  };

  /* the bots: from "just learned the moves" to a proper fight */
  var LEVELS = [
    { depth: 1, noise: 220, blunder: 0.35 }, { depth: 1, noise: 120, blunder: 0.2 }, { depth: 2, noise: 70, blunder: 0.12 }, { depth: 2, noise: 35, blunder: 0.06 },
    { depth: 3, noise: 18, blunder: 0.03 }, { depth: 4, ms: 700 }, { depth: 6, ms: 1500 }, { depth: 64, ms: 3000 }
  ];

  var API = { Pos: Pos, Searcher: Searcher, LEVELS: LEVELS, sqName: sqName, sqOf: sqOf, from: mFrom, to: mTo, promo: mPromo, flags: mFlags, F: { CAP: F_CAP, EP: F_EP, CASTLE: F_CASTLE, DOUBLE: F_DOUBLE, PROMO: F_PROMO }, MATE: MATE,
    think: function (fen, moves, o) { var p = new Pos(fen); (moves || []).forEach(function (u) { var m = p.fromUci(u); if (m) p.make(m); }); p.stack = []; return new Searcher(p).go(o); } };
  G.SXE = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof self !== 'undefined' ? self : typeof globalThis !== 'undefined' ? globalThis : this);
