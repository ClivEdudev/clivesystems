/* Shaxmat openings: the name of the line on the board, found by the longest known move prefix. */
(function (G) {
  'use strict';
  var L = [
    ['e4', "King's Pawn Opening"], ['d4', "Queen's Pawn Opening"], ['c4', 'English Opening'], ['Nf3', 'Réti Opening'], ['g3', "King's Fianchetto Opening"], ['b3', 'Nimzo-Larsen Attack'], ['f4', "Bird's Opening"], ['Nc3', 'Van Geet Opening'], ['b4', 'Polish Opening'],
    ['e4 e5', 'Open Game'], ['e4 e5 Nf3', "King's Knight Opening"], ['e4 e5 Nf3 Nc6 Bb5', 'Ruy López'], ['e4 e5 Nf3 Nc6 Bb5 a6', 'Ruy López: Morphy Defence'], ['e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7', 'Ruy López: Closed'],
    ['e4 e5 Nf3 Nc6 Bb5 a6 Bxc6', 'Ruy López: Exchange Variation'], ['e4 e5 Nf3 Nc6 Bb5 Nf6', 'Ruy López: Berlin Defence'], ['e4 e5 Nf3 Nc6 Bb5 d6', 'Ruy López: Steinitz Defence'],
    ['e4 e5 Nf3 Nc6 Bc4', 'Italian Game'], ['e4 e5 Nf3 Nc6 Bc4 Bc5', 'Italian Game: Giuoco Piano'], ['e4 e5 Nf3 Nc6 Bc4 Bc5 c3', 'Giuoco Piano: Main Line'], ['e4 e5 Nf3 Nc6 Bc4 Bc5 d3', 'Giuoco Pianissimo'], ['e4 e5 Nf3 Nc6 Bc4 Bc5 b4', 'Evans Gambit'],
    ['e4 e5 Nf3 Nc6 Bc4 Nf6', 'Two Knights Defence'], ['e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5', 'Two Knights Defence: Knight Attack'], ['e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7', 'Fried Liver Attack'], ['e4 e5 Nf3 Nc6 Bc4 Nf6 d4', 'Two Knights: Modern Attack'],
    ['e4 e5 Nf3 Nc6 Bc4 Be7', 'Hungarian Defence'], ['e4 e5 Nf3 Nc6 Bc4 Nd4', 'Blackburne Shilling Gambit'], ['e4 e5 Nf3 Nc6 d4', 'Scotch Game'], ['e4 e5 Nf3 Nc6 d4 exd4 Nxd4', 'Scotch Game: Main Line'], ['e4 e5 Nf3 Nc6 d4 exd4 Bc4', 'Scotch Gambit'],
    ['e4 e5 Nf3 Nc6 Nc3', 'Three Knights Game'], ['e4 e5 Nf3 Nc6 Nc3 Nf6', 'Four Knights Game'], ['e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5', 'Four Knights: Spanish Variation'], ['e4 e5 Nf3 Nc6 c3', 'Ponziani Opening'],
    ['e4 e5 Nf3 Nf6', 'Petrov Defence'], ['e4 e5 Nf3 d6', 'Philidor Defence'], ['e4 e5 Nf3 f6', 'Damiano Defence'], ['e4 e5 Nf3 d5', 'Elephant Gambit'], ['e4 e5 Nf3 f5', 'Latvian Gambit'], ['e4 e5 Nf3 Qe7', 'Gunderam Defence'],
    ['e4 e5 f4', "King's Gambit"], ['e4 e5 f4 exf4', "King's Gambit Accepted"], ['e4 e5 f4 Bc5', "King's Gambit Declined: Classical"], ['e4 e5 f4 d5', 'Falkbeer Countergambit'],
    ['e4 e5 Nc3', 'Vienna Game'], ['e4 e5 Nc3 Nf6 f4', 'Vienna Gambit'], ['e4 e5 Bc4', "Bishop's Opening"], ['e4 e5 d4 exd4', 'Centre Game'], ['e4 e5 d4 exd4 c3', 'Danish Gambit'], ['e4 e5 Qh5', 'Wayward Queen Attack'],
    ['e4 e5 Bc4 Nc6 Qh5 Nf6 Qxf7#', "Scholar's Mate"], ['e4 e5 Qh5 Nc6 Bc4 Nf6 Qxf7#', "Scholar's Mate"], ['f3 e5 g4 Qh4#', "Fool's Mate"], ['f3 e6 g4 Qh4#', "Fool's Mate"],
    ['e4 c5', 'Sicilian Defence'], ['e4 c5 Nf3 d6', 'Sicilian Defence: Modern Variations'], ['e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6', 'Sicilian: Najdorf Variation'], ['e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6', 'Sicilian: Dragon Variation'],
    ['e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6', 'Sicilian: Classical Variation'], ['e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 e6', 'Sicilian: Scheveningen Variation'], ['e4 c5 Nf3 d6 Bb5+', 'Sicilian: Moscow Variation'],
    ['e4 c5 Nf3 Nc6', 'Sicilian: Old Sicilian'], ['e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5', 'Sicilian: Sveshnikov Variation'], ['e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6', 'Sicilian: Accelerated Dragon'], ['e4 c5 Nf3 Nc6 Bb5', 'Sicilian: Rossolimo Variation'],
    ['e4 c5 Nf3 e6', 'Sicilian: French Variation'], ['e4 c5 Nf3 e6 d4 cxd4 Nxd4 a6', 'Sicilian: Kan Variation'], ['e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6', 'Sicilian: Taimanov Variation'],
    ['e4 c5 Nc3', 'Sicilian: Closed'], ['e4 c5 c3', 'Sicilian: Alapin Variation'], ['e4 c5 d4 cxd4 c3', 'Sicilian: Smith–Morra Gambit'], ['e4 c5 f4', 'Sicilian: Grand Prix Attack'], ['e4 c5 b4', 'Sicilian: Wing Gambit'],
    ['e4 e6', 'French Defence'], ['e4 e6 d4 d5', 'French Defence: Normal Variation'], ['e4 e6 d4 d5 Nc3 Bb4', 'French: Winawer Variation'], ['e4 e6 d4 d5 Nc3 Nf6', 'French: Classical Variation'], ['e4 e6 d4 d5 Nd2', 'French: Tarrasch Variation'],
    ['e4 e6 d4 d5 e5', 'French: Advance Variation'], ['e4 e6 d4 d5 exd5', 'French: Exchange Variation'],
    ['e4 c6', 'Caro-Kann Defence'], ['e4 c6 d4 d5 e5', 'Caro-Kann: Advance Variation'], ['e4 c6 d4 d5 Nc3', 'Caro-Kann: Main Line'], ['e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5', 'Caro-Kann: Classical Variation'], ['e4 c6 d4 d5 exd5 cxd5', 'Caro-Kann: Exchange Variation'],
    ['e4 c6 d4 d5 exd5 cxd5 c4', 'Caro-Kann: Panov Attack'], ['e4 c6 Nc3 d5 Nf3', 'Caro-Kann: Two Knights Attack'],
    ['e4 d5', 'Scandinavian Defence'], ['e4 d5 exd5 Qxd5', 'Scandinavian: Main Line'], ['e4 d5 exd5 Qxd5 Nc3 Qa5', 'Scandinavian: Main Line, Qa5'], ['e4 d5 exd5 Nf6', 'Scandinavian: Modern Variation'],
    ['e4 d6', 'Pirc Defence'], ['e4 d6 d4 Nf6 Nc3 g6', 'Pirc Defence: Main Line'], ['e4 d6 d4 Nf6 Nc3 g6 f4', 'Pirc: Austrian Attack'], ['e4 g6', 'Modern Defence'], ['e4 Nf6', 'Alekhine’s Defence'], ['e4 Nf6 e5 Nd5 d4 d6', 'Alekhine’s Defence: Modern'],
    ['e4 Nc6', 'Nimzowitsch Defence'], ['e4 b6', 'Owen Defence'], ['e4 a6', 'St. George Defence'], ['e4 f5', 'Duras Gambit'],
    ['d4 d5', "Queen's Pawn Game"], ['d4 d5 c4', "Queen's Gambit"], ['d4 d5 c4 dxc4', "Queen's Gambit Accepted"], ['d4 d5 c4 e6', "Queen's Gambit Declined"], ['d4 d5 c4 e6 Nc3 Nf6 Bg5', "QGD: Orthodox Variation"], ['d4 d5 c4 e6 Nc3 c5', 'QGD: Tarrasch Defence'],
    ['d4 d5 c4 c6', 'Slav Defence'], ['d4 d5 c4 c6 Nf3 Nf6 Nc3 e6', 'Semi-Slav Defence'], ['d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4', 'Slav: Main Line'], ['d4 d5 c4 Nc6', 'Chigorin Defence'], ['d4 d5 c4 e5', 'Albin Countergambit'], ['d4 d5 c4 Bf5', 'Baltic Defence'],
    ['d4 d5 Bf4', 'London System'], ['d4 d5 Nf3 Nf6 Bf4', 'London System'], ['d4 Nf6 Bf4', 'London System'], ['d4 Nf6 Nf3 d5 Bf4', 'London System'], ['d4 d5 Nf3 Nf6 e3', 'Colle System'], ['d4 d5 e4', 'Blackmar–Diemer Gambit'], ['d4 d5 Bg5', 'Pseudo-Trompowsky'],
    ['d4 Nf6', 'Indian Defence'], ['d4 Nf6 c4 e6 Nc3 Bb4', 'Nimzo-Indian Defence'], ['d4 Nf6 c4 e6 Nf3 b6', "Queen's Indian Defence"], ['d4 Nf6 c4 e6 g3', 'Catalan Opening'], ['d4 Nf6 c4 e6 g3 d5', 'Catalan Opening'], ['d4 Nf6 c4 e6 Nf3 Bb4+', 'Bogo-Indian Defence'],
    ['d4 Nf6 c4 g6', "King's Indian Defence"], ['d4 Nf6 c4 g6 Nc3 Bg7 e4 d6', "King's Indian: Main Line"], ['d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f3', "King's Indian: Sämisch Variation"], ['d4 Nf6 c4 g6 Nc3 d5', 'Grünfeld Defence'],
    ['d4 Nf6 c4 c5', 'Benoni Defence'], ['d4 Nf6 c4 c5 d5 b5', 'Benko Gambit'], ['d4 Nf6 c4 c5 d5 e6', 'Modern Benoni'], ['d4 Nf6 c4 e5', 'Budapest Gambit'], ['d4 Nf6 Bg5', 'Trompowsky Attack'], ['d4 Nf6 c4 d6', 'Old Indian Defence'],
    ['d4 f5', 'Dutch Defence'], ['d4 f5 c4 Nf6 g3 e6', 'Dutch: Classical'], ['d4 f5 c4 Nf6 g3 g6', 'Dutch: Leningrad'], ['d4 g6', 'Modern Defence'], ['d4 c5', 'Old Benoni'], ['d4 e6', 'Horwitz Defence'], ['d4 Nc6', 'Queen’s Pawn: Chigorin Variation'],
    ['c4 e5', 'English: Reversed Sicilian'], ['c4 c5', 'English: Symmetrical'], ['c4 Nf6', 'English: Anglo-Indian'], ['c4 e6', 'English: Agincourt Defence'], ['c4 c6', 'English: Caro-Kann Defensive System'],
    ['Nf3 d5', 'Réti Opening'], ['Nf3 d5 c4', 'Réti Gambit'], ['Nf3 Nf6', 'Réti: King’s Indian Attack'], ['Nf3 d5 g3', 'King’s Indian Attack']
  ];
  var MAP = {}; L.forEach(function (x) { MAP[x[0]] = x[1]; });
  function clean(s) { return s.replace(/[+#!?]/g, ''); }
  function name(sans) {
    var s = (sans || []).map(clean);
    for (var n = Math.min(s.length, 14); n > 0; n--) { var k = s.slice(0, n).join(' '); if (MAP[k]) return { name: MAP[k], ply: n }; }
    return null;
  }
  var cleanMap = {}; Object.keys(MAP).forEach(function (k) { cleanMap[clean(k)] = MAP[k]; }); MAP = cleanMap;
  G.SXOP = { name: name };
})(typeof self !== 'undefined' ? self : typeof globalThis !== 'undefined' ? globalThis : this);
