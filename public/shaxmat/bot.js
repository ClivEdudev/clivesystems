/* Shaxmat bot: thinks in the background so the board never freezes.
   message in:  { id, fen, moves: [uci...], level (0..7) | depth/ms, mode: 'move' | 'hint' | 'eval' }
   message out: { id, uci, score (centipawns for the side to move), mate, depth, pv } */
importScripts('engine.js?v=1');
self.onmessage = function (e) {
  var q = e.data || {}, o;
  try {
    if (q.mode === 'eval') o = { depth: q.depth || 64, ms: q.ms || 900 };
    else if (q.mode === 'hint') o = { depth: 64, ms: q.ms || 1200 };
    else o = Object.assign({}, SXE.LEVELS[Math.max(0, Math.min(7, q.level | 0))]);
    var r = SXE.think(q.fen, q.moves || [], o);
    self.postMessage({ id: q.id, uci: r && r.uci, score: r ? r.score : 0, mate: r ? r.mate : 0, depth: r ? r.depth : 0, pv: r ? r.pv : [] });
  } catch (err) { self.postMessage({ id: q.id, error: String(err && err.message || err) }); }
};
