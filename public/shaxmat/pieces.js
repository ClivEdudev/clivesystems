/* Shaxmat pieces: hand-drawn Staunton shapes, dressed in materials.
   Each set is a material for White and for Black (gradients, outline, sheen); a few sets bring their own shapes
   (the wolf knight, pixel art). SXP.img(set, 'wq') gives a data: URL to use as an <img> or background. */
(function (G) {
  'use strict';
  /* ---- shapes, drawn on a 100 × 100 grid, base on the floor at y ≈ 95 ---- */
  var BASE = 'M22 84C22 81 25 79.5 29 79.5L71 79.5C75 79.5 78 81 78 84L78.6 87.5C78.8 89 77.8 90 76.2 90L23.8 90C22.2 90 21.2 89 21.4 87.5Z' +
    'M19.5 90.5L80.5 90.5L81.6 94C81.9 95.2 81 96 79.8 96L20.2 96C19 96 18.1 95.2 18.4 94Z';
  var S = {
    p: { body: 'M50 14.5A12.5 12.5 0 1 1 49.99 14.5Z' + 'M37.5 40.5C37.5 38.3 43 37 50 37C57 37 62.5 38.3 62.5 40.5C62.5 42.7 58 44 56.8 44.4C57.4 52 61 61 66.5 69.5C68 72 69 74.5 69.5 79.5L30.5 79.5C31 74.5 32 72 33.5 69.5C39 61 42.6 52 43.2 44.4C42 44 37.5 42.7 37.5 40.5Z' + BASE,
      lines: 'M38 40.6C42 43 58 43 62 40.6M34.5 70.5C42 73 58 73 65.5 70.5' },
    r: { body: 'M28 12H37.5V19.5H45V12H55V19.5H62.5V12H72V27.5C72 30 70 31.5 67.5 31.5H32.5C30 31.5 28 30 28 27.5Z' +
        'M34 31.5H66L64.6 36C64 38 63.5 40 63.4 42L62.4 66C62.3 68 63.5 69.5 66 70.5C69 71.7 70.5 74 70.8 79.5H29.2C29.5 74 31 71.7 34 70.5C36.5 69.5 37.7 68 37.6 66L36.6 42C36.5 40 36 38 35.4 36Z' + BASE,
      lines: 'M28 27.4H72M35.5 36.4H64.5M36.5 66.5H63.5' },
    n: { body: 'M33.5 79.5C33 72 33.4 66 37.5 60.5C40.3 56.8 42.3 54 41.2 50.6C37.6 52.6 33.6 54.7 29.4 54.8C24.2 55 19.8 51.6 20.3 46.6C20.6 42.9 23.7 39.7 27.5 34.6C32.2 28.2 37 22.4 44.2 18.1L46.6 10.6L51.5 15.8L56.3 8.3L59.4 15.6C68.2 20.6 74.4 31 74.2 45.2C74 57.4 69.6 67.5 68.8 79.5Z' + BASE,
      lines: 'M58.2 17.4C66.5 24.2 70.7 34.4 70.4 46.6C70.2 58 66.7 67.6 65.8 77M60.6 22.6C64.8 27.8 66.6 34.5 66.6 41.5M33.7 71.5C44 74 58 74 68.6 71.5',
      eye: 'M43.2 26.6C45.6 25.4 48.4 26 49.3 28.2C47 29.8 44.4 29.4 43.2 26.6Z', nose: 'M24.6 44.2C25.8 43.4 27.4 43.8 27.8 45.2C26.6 46 25.2 45.6 24.6 44.2Z' },
    b: { body: 'M50 4.8A4.6 4.6 0 1 1 49.99 4.8Z' + 'M50 13.6C59 19.6 64.8 28.6 64.2 37.6C63.8 43.6 59.2 47.6 54.6 48.8L54.6 50.4C58.6 50.8 61.6 52 61.6 53.8C61.6 55.6 58.6 56.6 56.6 57C57 62 60 66.6 64.6 70.6C67.4 73 68.8 75.6 69.2 79.5H30.8C31.2 75.6 32.6 73 35.4 70.6C40 66.6 43 62 43.4 57C41.4 56.6 38.4 55.6 38.4 53.8C38.4 52 41.4 50.8 45.4 50.4L45.4 48.8C40.8 47.6 36.2 43.6 35.8 37.6C35.2 28.6 41 19.6 50 13.6Z' + BASE,
      lines: 'M38.6 53.8C43 55.6 57 55.6 61.4 53.8M34.6 71.4C42 74 58 74 65.4 71.4', slit: 'M57.6 24.4L46.4 37.6' },
    q: { body: 'M50 4.4A4.4 4.4 0 1 1 49.99 4.4ZM30 10.6A3.6 3.6 0 1 1 29.99 10.6ZM70 10.6A3.6 3.6 0 1 1 69.99 10.6ZM39.4 7.4A3.6 3.6 0 1 1 39.39 7.4ZM60.6 7.4A3.6 3.6 0 1 1 60.59 7.4Z' +
        'M30 17.6L37.8 31L39.4 14.6L45.6 30.4L50 12.8L54.4 30.4L60.6 14.6L62.2 31L70 17.6L66.6 39.6C66.2 42 64 43.4 61.4 43.6L59.8 43.8C60 45.4 60.4 46.4 61.6 47.2C63.4 48.4 63.4 50.6 61.6 51.6L58.4 52.4C58.8 59.6 62.4 66 66.6 70.6C69.2 73.4 70.4 76 70.8 79.5H29.2C29.6 76 30.8 73.4 33.4 70.6C37.6 66 41.2 59.6 41.6 52.4L38.4 51.6C36.6 50.6 36.6 48.4 38.4 47.2C39.6 46.4 40 45.4 40.2 43.8L38.6 43.6C36 43.4 33.8 42 33.4 39.6Z' + BASE,
      lines: 'M33.6 39.4C42 42 58 42 66.4 39.4M38.8 47.4C44 49 56 49 61.2 47.4M33.4 71.4C42 74 58 74 66.6 71.4' },
    k: { body: 'M47 1.6H53V7H58.4V13H53V18.6H47V13H41.6V7H47Z' +
        'M50 18.6C58 18.6 65.6 22.8 65.6 30.4C65.6 34.4 63.2 37.8 62.2 41.6L61.8 43.6C62.2 45.2 62.8 46.2 63.8 47C65.6 48.4 65.4 50.6 63.4 51.6L58.6 52.6C59 59.6 62.6 66 66.6 70.6C69.2 73.4 70.4 76 70.8 79.5H29.2C29.6 76 30.8 73.4 33.4 70.6C37.4 66 41 59.6 41.4 52.6L36.6 51.6C34.6 50.6 34.4 48.4 36.2 47C37.2 46.2 37.8 45.2 38.2 43.6L37.8 41.6C36.8 37.8 34.4 34.4 34.4 30.4C34.4 22.8 42 18.6 50 18.6Z' + BASE,
      lines: 'M37.4 41.4C44 43.6 56 43.6 62.6 41.4M37.2 47.4C44 49.4 56 49.4 62.8 47.4M33.4 71.4C42 74 58 74 66.6 71.4M42 31C46 29 54 29 58 31' }
  };
  /* the wolf knight: ears up, long snout, a mane of fur (for the Bo'ri set) */
  var WOLF = { body: 'M33.5 79.5C33 72 34 65 38.2 59.6C40.8 56.4 41.6 53.8 40.2 51.8C36 52.8 30 53.4 24.6 51.6C19.6 50 17.6 46.6 19.2 43.6C21 40.6 25.6 40 28.6 37.4C31.6 34.6 33 30.6 36.4 26.6L33.6 9.6L43.6 19.6L48.6 18.8L56.4 6.4L59 20.4C67.6 25.2 73.6 34.6 73.6 46.6C73.6 58 70.2 67.4 68.8 79.5Z' + BASE,
    lines: 'M58.6 21.6C66.4 27.6 70.4 36.6 70.2 47.4C70.2 57.6 67.2 66.6 65.8 76.4M64.6 30.4L61 34.6M67.8 40.2L63.8 43.6M68.4 50.8L64.4 53.6M33.7 71.5C44 74 58 74 68.6 71.5', eye: 'M41.6 30.6L48.6 29.4L46 33.2Z', nose: 'M18.6 43.4C19.6 41.8 22 41.6 23 43.2C22 44.8 19.8 45 18.6 43.4Z' };

  /* ---- pixel art: 12 × 12 bitmaps ---- */
  var PIX = {
    p: ['............', '.....##.....', '....####....', '....####....', '.....##.....', '....####....', '.....##.....', '....####....', '...######...', '..########..', '..########..', '............'],
    r: ['............', '..#.##.##.#.', '..########..', '...######...', '....####....', '....####....', '....####....', '....####....', '...######...', '..########..', '..########..', '............'],
    n: ['............', '.....#.#....', '....#####...', '...#######..', '..##.#####..', '..########..', '.....#####..', '....#####...', '...######...', '..########..', '..########..', '............'],
    b: ['.....##.....', '....####....', '...###.##...', '...##.###...', '...######...', '....####....', '.....##.....', '....####....', '...######...', '..########..', '..########..', '............'],
    q: ['.#..#..#..#.', '.##.####.##.', '..########..', '..########..', '...######...', '....####....', '.....##.....', '....####....', '...######...', '..########..', '..########..', '............'],
    k: ['.....##.....', '....####....', '.....##.....', '..########..', '..########..', '...######...', '....####....', '....####....', '...######...', '..########..', '..########..', '............']
  };

  /* ---- materials ---- */
  function M(o) { return o; }
  var SETS = {
    klassik: { name: { u: 'Klassik', e: 'Classic', r: 'Классика' }, price: 0,
      w: M({ g: ['#FFF8E8', '#F3E2BE', '#C9A877'], line: '#5C4426', sheen: .55 }), b: M({ g: ['#6A5444', '#3A2C22', '#140E0A'], line: '#050302', sheen: .28 }) },
    tekis: { name: { u: 'Tekis', e: 'Flat', r: 'Плоские' }, price: 0, flat: true,
      w: M({ g: ['#FFFFFF', '#FFFFFF', '#FFFFFF'], line: '#222', sheen: 0 }), b: M({ g: ['#2A2A2E', '#2A2A2E', '#2A2A2E'], line: '#000', sheen: 0, lineIn: '#888' }) },
    marmar: { name: { u: 'Marmar', e: 'Marble', r: 'Мрамор' }, price: 300, veins: true,
      w: M({ g: ['#FFFFFF', '#ECEAE6', '#B9B5AE'], line: '#5E5A55', sheen: .6, vein: '#9A958E' }), b: M({ g: ['#3D5249', '#1E2B26', '#08100D'], line: '#020504', sheen: .35, vein: '#7FA394' }) },
    shisha: { name: { u: 'Shisha', e: 'Glass', r: 'Стекло' }, price: 400, glass: true,
      w: M({ g: ['rgba(255,255,255,.92)', 'rgba(220,240,255,.62)', 'rgba(150,200,240,.55)'], line: '#7FB2DA', sheen: .9 }), b: M({ g: ['rgba(120,70,160,.85)', 'rgba(60,20,100,.78)', 'rgba(25,5,50,.85)'], line: '#C9A8FF', sheen: .7 }) },
    neon: { name: { u: 'Neon', e: 'Neon', r: 'Неон' }, price: 500, neon: true,
      w: M({ g: ['#08222B', '#061A20', '#03090C'], line: '#4BF2FF', sheen: .15, glow: '#4BF2FF' }), b: M({ g: ['#2A0822', '#1E0518', '#0A0208'], line: '#FF4FD8', sheen: .15, glow: '#FF4FD8' }) },
    oltin: { name: { u: 'Oltin va kumush', e: 'Gold & silver', r: 'Золото и серебро' }, price: 600, metal: true,
      w: M({ g: ['#FFFFFF', '#D8DDE3', '#8C96A1'], line: '#4F5862', sheen: .8, bands: ['#F7F9FB', '#A8B1BB', '#E9EDF1', '#7A848F'] }), b: M({ g: ['#FFE9A8', '#E0AE3C', '#7A5212'], line: '#4B3008', sheen: .7, bands: ['#FFF1C2', '#C8901E', '#F4CF6B', '#8A5D10'] }) },
    samarqand: { name: { u: 'Samarqand', e: 'Samarkand', r: 'Самарканд' }, price: 800, tiles: true,
      w: M({ g: ['#FFFDF5', '#F1E6CE', '#CBB58A'], line: '#7A5A22', sheen: .5, motif: '#1E8FC6', trim: '#D6A53A' }), b: M({ g: ['#2C7FC0', '#174E86', '#0A2447'], line: '#061630', sheen: .45, motif: '#F2C35B', trim: '#F2C35B' }) },
    kosmik: { name: { u: 'Koinot', e: 'Cosmos', r: 'Космос' }, price: 900, stars: true,
      w: M({ g: ['#FFFFFF', '#CFE0FF', '#7C8FD6'], line: '#3B4A8C', sheen: .7, star: '#FFFFFF' }), b: M({ g: ['#5B2C9A', '#2A1250', '#0B0420'], line: '#0B0420', sheen: .45, star: '#FFE9A8' }) },
    piksel: { name: { u: 'Piksel', e: 'Pixel', r: 'Пиксели' }, price: 450, pixel: true,
      w: M({ g: ['#FFFFFF'], line: '#1B1B2B', fill: '#FFFDF6', shade: '#D8CDB4' }), b: M({ g: ['#000'], line: '#F2E6C9', fill: '#3A2F5C', shade: '#231C3B' }) },
    bori: { name: { u: 'Bo‘ri', e: 'Wolf', r: 'Волк' }, price: 1200, wolf: true,
      w: M({ g: ['#F4F6FA', '#C9D0DC', '#7C879A'], line: '#2E3646', sheen: .7, eyes: '#4A6CFF' }), b: M({ g: ['#3A3A44', '#17171D', '#050507'], line: '#000', sheen: .4, eyes: '#FFB020' }) }
  };
  var ORDER = ['klassik', 'tekis', 'marmar', 'shisha', 'piksel', 'neon', 'oltin', 'samarqand', 'kosmik', 'bori'];

  function svgPiece(setId, code) {
    var set = SETS[setId] || SETS.klassik, c = code[0], t = code[1], m = set[c], id = setId + code;
    if (set.pixel) return pixel(m, t);
    var sh = set.wolf && t === 'n' ? WOLF : S[t];
    var defs = '<linearGradient id="g' + id + '" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="' + m.g[2] + '"/><stop offset=".38" stop-color="' + m.g[0] + '"/><stop offset=".62" stop-color="' + m.g[1] + '"/><stop offset="1" stop-color="' + m.g[2] + '"/></linearGradient>' +
      '<linearGradient id="v' + id + '" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient>' +
      '<linearGradient id="h' + id + '" x1="0" x2="1"><stop offset=".22" stop-color="#fff" stop-opacity="0"/><stop offset=".33" stop-color="#fff" stop-opacity="' + (m.sheen || 0) + '"/><stop offset=".44" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      '<radialGradient id="s' + id + '" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>' +
      '<clipPath id="c' + id + '"><path d="' + sh.body + '"/></clipPath>';
    var fill = 'url(#g' + id + ')';
    if (m.bands) { defs += '<linearGradient id="m' + id + '" x1="0" x2="1" y1="0" y2=".35"><stop offset="0" stop-color="' + m.bands[3] + '"/><stop offset=".25" stop-color="' + m.bands[0] + '"/><stop offset=".45" stop-color="' + m.bands[1] + '"/><stop offset=".62" stop-color="' + m.bands[2] + '"/><stop offset="1" stop-color="' + m.bands[3] + '"/></linearGradient>'; fill = 'url(#m' + id + ')'; }
    var extra = '';
    if (set.veins) extra += '<g clip-path="url(#c' + id + ')" fill="none" stroke="' + m.vein + '" stroke-opacity=".55" stroke-linecap="round"><path stroke-width="1" d="M20 30C35 38 42 30 55 44S70 60 85 58"/><path stroke-width=".7" d="M30 60C40 54 48 66 58 62S72 72 80 80"/><path stroke-width=".6" d="M40 10C44 22 52 20 56 32"/></g>';
    if (set.tiles) extra += '<g clip-path="url(#c' + id + ')"><path d="M18 75H82M18 66H82" stroke="' + m.trim + '" stroke-width="2"/>' + [[50, 60], [36, 69], [64, 69], [50, 86], [50, 30]].map(function (p) { return '<path transform="translate(' + p[0] + ' ' + p[1] + ')" d="M0-4L1.2-1.2L4 0L1.2 1.2L0 4L-1.2 1.2L-4 0L-1.2-1.2Z" fill="' + m.motif + '"/>'; }).join('') + '</g>';
    if (set.stars) extra += '<g clip-path="url(#c' + id + ')" fill="' + m.star + '">' + [[38, 30, 1], [60, 22, 1.4], [44, 60, .9], [57, 70, 1.2], [33, 76, .8], [66, 50, .9], [50, 44, .7], [28, 88, .8], [72, 86, 1]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[2] + '"/>'; }).join('') + '</g>';
    var glow = m.glow ? '<filter id="f' + id + '" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' : '';
    var lw = set.flat ? 2.4 : 1.6;
    var body = '<ellipse cx="50" cy="95.5" rx="34" ry="4.2" fill="url(#s' + id + ')"/>' +
      '<path d="' + sh.body + '" fill="' + fill + '" stroke="' + m.line + '" stroke-width="' + lw + '" stroke-linejoin="round"' + (glow ? ' filter="url(#f' + id + ')"' : '') + '/>' +
      (set.flat ? '' : '<path d="' + sh.body + '" fill="url(#v' + id + ')"/><path d="' + sh.body + '" fill="url(#h' + id + ')"/>') + extra +
      '<path d="' + sh.lines + '" fill="none" stroke="' + (m.lineIn || m.line) + '" stroke-opacity="' + (set.flat ? 1 : .55) + '" stroke-width="' + (set.flat ? 1.8 : 1.2) + '" stroke-linecap="round"/>' +
      (sh.slit ? '<path d="' + sh.slit + '" stroke="' + m.line + '" stroke-width="2.6" stroke-linecap="round"/>' : '') +
      (sh.eye ? '<path d="' + sh.eye + '" fill="' + (m.eyes || m.line) + '"/>' : '') + (sh.nose ? '<path d="' + sh.nose + '" fill="' + m.line + '" fill-opacity=".8"/>' : '');
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs>' + defs + glow + '</defs>' + body + '</svg>';
  }
  function pixel(m, t) {
    var rows = PIX[t], r = '', on = function (x, y) { return y >= 0 && y < 12 && x >= 0 && x < 12 && rows[y][x] === '#'; };
    for (var y = 0; y < 12; y++) for (var x = 0; x < 12; x++) {
      if (on(x, y)) r += '<rect x="' + (x * 8 + 2) + '" y="' + (y * 8 + 2) + '" width="8" height="8" fill="' + (x >= 6 || !on(x, y - 1) && y > 7 ? m.shade : m.fill) + '"/>';
      else if (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1)) r += '<rect x="' + (x * 8 + 2) + '" y="' + (y * 8 + 2) + '" width="8" height="8" fill="' + m.line + '"/>';
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" shape-rendering="crispEdges">' + r + '</svg>';
  }
  var cache = {};
  function img(setId, code) { var k = setId + code; return cache[k] || (cache[k] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgPiece(setId, code))); }

  /* ---- boards: two square colours, a texture and the frame ---- */
  var NOISE = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .09 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";
  var GRAIN = 'repeating-linear-gradient(92deg,rgba(0,0,0,.05) 0 2px,rgba(255,255,255,.03) 2px 5px,rgba(0,0,0,.035) 5px 9px)';
  var BOARDS = {
    yongoq: { name: { u: 'Yong‘oq', e: 'Walnut', r: 'Орех' }, price: 0, l: '#E9CFA4', d: '#A4703F', tex: GRAIN, frame: 'linear-gradient(135deg,#5A361B,#2E1A0B)', hl: 'rgba(255,214,92,.42)' },
    turnir: { name: { u: 'Turnir', e: 'Tournament', r: 'Турнир' }, price: 0, l: '#EEEED2', d: '#769656', tex: NOISE, frame: 'linear-gradient(135deg,#3E4A33,#20271A)', hl: 'rgba(246,246,105,.5)' },
    qogoz: { name: { u: 'Daftar', e: 'Notebook', r: 'Тетрадь' }, price: 150, l: '#FBF9F3', d: '#C9D6EE', tex: 'linear-gradient(rgba(62,99,221,.12) 1px,transparent 1px) 0 0/12.5% 12.5%,linear-gradient(90deg,rgba(62,99,221,.12) 1px,transparent 1px) 0 0/12.5% 12.5%', frame: 'linear-gradient(135deg,#E5484D,#B83035)', hl: 'rgba(255,107,44,.35)' },
    muz: { name: { u: 'Muz', e: 'Ice', r: 'Лёд' }, price: 200, l: '#E8F4FB', d: '#8DB8D6', tex: NOISE, frame: 'linear-gradient(135deg,#9CC6E3,#4E7FA6)', hl: 'rgba(120,220,255,.45)' },
    tun: { name: { u: 'Tun', e: 'Midnight', r: 'Полночь' }, price: 200, l: '#8C93A8', d: '#3B4257', tex: NOISE, frame: 'linear-gradient(135deg,#232838,#0D1018)', hl: 'rgba(130,160,255,.45)' },
    marmar: { name: { u: 'Marmar', e: 'Marble', r: 'Мрамор' }, price: 250, l: '#F1EFEA', d: '#8F9A95', tex: NOISE + ",radial-gradient(120% 60% at 20% 30%,rgba(0,0,0,.06),transparent 60%)", frame: 'linear-gradient(135deg,#DAD6CF,#8A857E)', hl: 'rgba(240,200,90,.45)', veins: true },
    qum: { name: { u: 'Qum', e: 'Desert', r: 'Пустыня' }, price: 250, l: '#F4DFB5', d: '#D29A5E', tex: NOISE, frame: 'linear-gradient(135deg,#B57636,#6E4219)', hl: 'rgba(255,240,150,.5)' },
    neon: { name: { u: 'Neon', e: 'Neon', r: 'Неон' }, price: 400, l: '#1B1630', d: '#0E0B1C', tex: 'linear-gradient(rgba(255,79,216,.16) 1px,transparent 1px) 0 0/100% 100%', frame: 'linear-gradient(135deg,#FF4FD8,#4BF2FF)', hl: 'rgba(75,242,255,.35)', grid: true },
    registon: { name: { u: 'Registon', e: 'Registan', r: 'Регистан' }, price: 700, l: '#F3E3C3', d: '#1F7FB5', tex: NOISE, frame: 'linear-gradient(135deg,#D6A53A,#8C6416)', hl: 'rgba(242,195,91,.55)', tiles: true }
  };
  var BORDER = ['yongoq', 'turnir', 'qogoz', 'muz', 'tun', 'marmar', 'qum', 'neon', 'registon'];

  G.SXP = { sets: SETS, setOrder: ORDER, boards: BOARDS, boardOrder: BORDER, img: img, svg: svgPiece };
})(typeof self !== 'undefined' ? self : this);
