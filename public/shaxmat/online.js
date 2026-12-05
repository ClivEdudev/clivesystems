/* Shaxmat online: one chess game kept as a Clivo "game" (a list of moves the server stamps with who and when).
   reduce(g) replays it into a position, both players, clocks and a result. Shaxmat and Clivo both use it,
   so the two always agree. Moves:
     {a:'join'}  the second player sits down       {a:'mv', m:'e2e4'}  a move (illegal ones are ignored)
     {a:'resign'} {a:'draw'} offer or accept       {a:'nodraw'} decline       {a:'flag'} claim a win on time
     {a:'abort'} before both sides have moved
     {a:'look', set, board}  the host's piece set and board, which both players see (also opts.look)
   opts: { tc: [minutes, increment seconds] or null, c: 'w' | 'b' | 'r' (the creator's colour) } */
(function (G) {
  'use strict';
  function reduce(g) {
    var E = G.SXE, o = g.opts || {}, pos = new E.Pos(), st = { pos: pos, moves: [], sans: [], times: [], players: { w: null, b: null }, result: null, draw: null, tc: null, startT: 0, lastT: 0, clock: null, look: o.look && o.look.set ? { set: String(o.look.set), board: String(o.look.board || '') } : null };
    var mine = o.c === 'w' ? 'w' : o.c === 'b' ? 'b' : ((g.seed || 0) % 2 ? 'b' : 'w');
    st.players[mine] = g.created_by;
    if (o.tc && o.tc[0]) { st.tc = { base: Math.round(o.tc[0] * 60000), inc: Math.round((o.tc[1] || 0) * 1000) }; st.clock = { w: st.tc.base, b: st.tc.base }; }
    var colorOf = function (u) { return st.players.w === u ? 'w' : st.players.b === u ? 'b' : null; };
    var other = function (c) { return c === 'w' ? 'b' : 'w'; };
    function end(result, reason, winC) { st.result = { result: result, reason: reason, winner: winC ? st.players[winC] : null, color: winC || null }; }
    (g.moves || []).forEach(function (mv) {
      if (st.result) return;
      var u = mv.u, c = colorOf(u), t = mv.t || 0;
      if (mv.a === 'look') { if (u === g.created_by && mv.set) st.look = { set: String(mv.set), board: String(mv.board || '') }; return; }
      if (mv.a === 'join') { if (!c && (!st.players.w || !st.players.b)) { st.players[st.players.w ? 'b' : 'w'] = u; st.startT = st.lastT = t; } return; }
      if (!st.players.w || !st.players.b) { if (mv.a === 'abort' && c) end('*', 'aborted', null); return; }
      var turn = pos.side ? 'b' : 'w', ply = st.moves.length;
      if (mv.a === 'mv') {
        if (c !== turn) return;
        var m = pos.fromUci(String(mv.m || '')); if (!m) return;
        if (st.tc && ply >= 2) { st.clock[c] -= t - st.lastT; if (st.clock[c] <= 0) { st.clock[c] = 0; end(c === 'w' ? '0-1' : '1-0', 'time', other(c)); return; } }
        if (st.tc && ply >= 2) st.clock[c] += st.tc.inc;
        var san = pos.san(m); pos.make(m); st.moves.push(pos.uci(m)); st.sans.push(san); st.times.push(t); st.lastT = t;
        if (st.draw && st.draw !== u) st.draw = null;
        var s = pos.status(); if (s.over) end(s.result, s.reason, s.winner === 0 ? 'w' : s.winner === 1 ? 'b' : null);
        return;
      }
      if (!c) return;
      if (mv.a === 'resign') return end(c === 'w' ? '0-1' : '1-0', 'resign', other(c));
      if (mv.a === 'abort' && ply < 2) return end('*', 'aborted', null);
      if (mv.a === 'draw') { if (st.draw && st.draw !== u) end('1/2-1/2', 'agreed', null); else st.draw = u; return; }
      if (mv.a === 'nodraw') { if (st.draw && st.draw !== u) st.draw = null; return; }
      if (mv.a === 'flag' && st.tc && ply >= 2) { var tc2 = pos.side ? 'b' : 'w'; if (t - st.lastT >= st.clock[tc2]) { st.clock[tc2] = 0; end(tc2 === 'w' ? '0-1' : '1-0', 'time', other(tc2)); } }
    });
    st.turn = pos.side ? 'b' : 'w';
    st.started = !!(st.players.w && st.players.b);
    st.colorOf = colorOf;
    /* time left right now (needs the server-clock offset) */
    st.left = function (c, now) { if (!st.tc) return null; if (st.result || !st.started || st.moves.length < 2 || c !== st.turn) return st.clock[c]; return Math.max(0, st.clock[c] - (now - st.lastT)); };
    return st;
  }
  function pgn(st, names, date) {
    var tags = '[Event "Shaxmat"]\n[Site "clivesystems.netlify.app/shaxmat"]\n[Date "' + (date || new Date().toISOString().slice(0, 10)).replace(/-/g, '.') + '"]\n[White "' + (names && names.w || '?') + '"]\n[Black "' + (names && names.b || '?') + '"]\n[Result "' + (st.result ? st.result.result : '*') + '"]\n\n';
    var out = []; st.sans.forEach(function (s, i) { out.push((i % 2 ? '' : (i / 2 + 1) + '. ') + s); });
    return tags + out.join(' ') + ' ' + (st.result ? st.result.result : '*');
  }
  G.SXO = { reduce: reduce, pgn: pgn };
})(typeof self !== 'undefined' ? self : typeof globalThis !== 'undefined' ? globalThis : this);
