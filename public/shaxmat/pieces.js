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

  /* ---- materials ----
     A set is a material for White and one for Black. Most sets are lit like real objects: an SVG lighting filter
     bevels the silhouette (light from the top left), a sheen strip catches the light, and a texture is drawn
     into the body (wood grain, marble veins, brushed metal, stone clouds, glaze). */
  function M(o) { return o; }
  var SETS = {
    klassik: { name: { u: 'Shamshod va qora daraxt', e: 'Boxwood & ebony', r: 'Самшит и эбен' }, price: 0, tex: 'wood',
      w: M({ g: ['#F6E2B8', '#E3C38C', '#A97C45'], line: '#6B4A22', sheen: .35, grain: '#8A5A26', ga: .5 }), b: M({ g: ['#4A3426', '#24170F', '#0B0604'], line: '#050302', sheen: .22, grain: '#000', ga: .55 }) },
    tekis: { name: { u: 'Tekis', e: 'Flat', r: 'Плоские' }, price: 0, flat: true,
      w: M({ g: ['#FFFFFF', '#FFFFFF', '#FFFFFF'], line: '#222', sheen: 0 }), b: M({ g: ['#2A2A2E', '#2A2A2E', '#2A2A2E'], line: '#000', sheen: 0, lineIn: '#888' }) },
    atirgul: { name: { u: 'Zarang va atirgul daraxti', e: 'Maple & rosewood', r: 'Клён и палисандр' }, price: 350, tex: 'wood',
      w: M({ g: ['#FBEBCB', '#EED3A2', '#B98C55'], line: '#7A5428', sheen: .4, grain: '#A0703C', ga: .35 }), b: M({ g: ['#8A3A22', '#5A1E10', '#250A04'], line: '#1A0602', sheen: .3, grain: '#1A0502', ga: .6 }) },
    marmar: { name: { u: 'Marmar', e: 'Marble', r: 'Мрамор' }, price: 300, tex: 'marble',
      w: M({ g: ['#FFFFFF', '#EEECE8', '#B9B5AE'], line: '#6E6A65', sheen: .6, vein: '#8E8A84' }), b: M({ g: ['#3D5249', '#1E2B26', '#08100D'], line: '#020504', sheen: .4, vein: '#9CC2B2' }) },
    suyak: { name: { u: 'Suyak va qora daraxt', e: 'Bone & ebony', r: 'Кость и эбен' }, price: 550, tex: 'bone',
      w: M({ g: ['#FFFBEF', '#F1E6CC', '#C2B08A'], line: '#7D6A47', sheen: .5, grain: '#B79E6E', ga: .3 }), b: M({ g: ['#2E2620', '#16110D', '#050302'], line: '#000', sheen: .3, grain: '#000', ga: .45 }) },
    shisha: { name: { u: 'Shisha', e: 'Glass', r: 'Стекло' }, price: 400, glass: true,
      w: M({ g: ['rgba(255,255,255,.92)', 'rgba(220,240,255,.62)', 'rgba(150,200,240,.55)'], line: '#7FB2DA', sheen: .9 }), b: M({ g: ['rgba(120,70,160,.85)', 'rgba(60,20,100,.78)', 'rgba(25,5,50,.85)'], line: '#C9A8FF', sheen: .7 }) },
    piksel: { name: { u: 'Piksel', e: 'Pixel', r: 'Пиксели' }, price: 450, pixel: true,
      w: M({ g: ['#FFFFFF'], line: '#1B1B2B', fill: '#FFFDF6', shade: '#D8CDB4' }), b: M({ g: ['#000'], line: '#F2E6C9', fill: '#3A2F5C', shade: '#231C3B' }) },
    neon: { name: { u: 'Neon', e: 'Neon', r: 'Неон' }, price: 500, neon: true,
      w: M({ g: ['#08222B', '#061A20', '#03090C'], line: '#4BF2FF', sheen: .15, glow: '#4BF2FF' }), b: M({ g: ['#2A0822', '#1E0518', '#0A0208'], line: '#FF4FD8', sheen: .15, glow: '#FF4FD8' }) },
    bronza: { name: { u: 'Bronza va qalay', e: 'Bronze & pewter', r: 'Бронза и олово' }, price: 650, tex: 'brushed', spec: 1.6,
      w: M({ g: ['#F0F2F2', '#B9BFC2', '#5E666B'], line: '#3B4246', sheen: .7, grain: '#2A2F33', ga: .35 }), b: M({ g: ['#E3A867', '#A8662C', '#4A2509'], line: '#2B1404', sheen: .65, grain: '#2B1404', ga: .4 }) },
    oltin: { name: { u: 'Oltin va kumush', e: 'Gold & silver', r: 'Золото и серебро' }, price: 600, metal: true, tex: 'brushed', spec: 1.8,
      w: M({ g: ['#FFFFFF', '#D8DDE3', '#8C96A1'], line: '#4F5862', sheen: .8, grain: '#4F5862', ga: .25, bands: ['#F7F9FB', '#A8B1BB', '#E9EDF1', '#7A848F'] }), b: M({ g: ['#FFE9A8', '#E0AE3C', '#7A5212'], line: '#4B3008', sheen: .7, grain: '#4B3008', ga: .3, bands: ['#FFF1C2', '#C8901E', '#F4CF6B', '#8A5D10'] }) },
    rishton: { name: { u: 'Rishton sopoli', e: 'Rishtan ceramic', r: 'Риштанская керамика' }, price: 700, tex: 'glaze', spec: 1.5,
      w: M({ g: ['#FFFFFF', '#F3F1EA', '#C9C3B4'], line: '#6F6A5C', sheen: .8, motif: '#1E6FB8', motif2: '#2AA7A0' }), b: M({ g: ['#2D8FD0', '#155C9A', '#082A4D'], line: '#04182C', sheen: .7, motif: '#F4F1E6', motif2: '#E9B44C' }) },
    nefrit: { name: { u: 'Nefrit va oniks', e: 'Jade & onyx', r: 'Нефрит и оникс' }, price: 850, tex: 'stone', spec: 1.3,
      w: M({ g: ['#BFF0D2', '#6FC496', '#2C7A52'], line: '#1D4A33', sheen: .7, cloud: '#E9FFF2', ca: .55 }), b: M({ g: ['#4A4A52', '#1C1C22', '#050507'], line: '#000', sheen: .55, cloud: '#8C8C99', ca: .45 }) },
    kristall: { name: { u: 'Billur va dud', e: 'Crystal & smoke', r: 'Хрусталь и дым' }, price: 950, glass: true, facets: true, spec: 2,
      w: M({ g: ['rgba(255,255,255,.96)', 'rgba(232,244,255,.7)', 'rgba(170,205,235,.6)'], line: '#9CC4E4', sheen: 1 }), b: M({ g: ['rgba(110,110,120,.92)', 'rgba(55,55,65,.85)', 'rgba(15,15,20,.9)'], line: '#C8CCD8', sheen: .85 }) },
    samarqand: { name: { u: 'Samarqand', e: 'Samarkand', r: 'Самарканд' }, price: 800, tiles: true,
      w: M({ g: ['#FFFDF5', '#F1E6CE', '#CBB58A'], line: '#7A5A22', sheen: .5, motif: '#1E8FC6', trim: '#D6A53A' }), b: M({ g: ['#2C7FC0', '#174E86', '#0A2447'], line: '#061630', sheen: .45, motif: '#F2C35B', trim: '#F2C35B' }) },
    kosmik: { name: { u: 'Koinot', e: 'Cosmos', r: 'Космос' }, price: 900, stars: true,
      w: M({ g: ['#FFFFFF', '#CFE0FF', '#7C8FD6'], line: '#3B4A8C', sheen: .7, star: '#FFFFFF' }), b: M({ g: ['#5B2C9A', '#2A1250', '#0B0420'], line: '#0B0420', sheen: .45, star: '#FFE9A8' }) },
    bori: { name: { u: 'Bo‘ri', e: 'Wolf', r: 'Волк' }, price: 1200, wolf: true, tex: 'fur',
      w: M({ g: ['#F4F6FA', '#C9D0DC', '#7C879A'], line: '#2E3646', sheen: .6, eyes: '#4A6CFF', grain: '#5A6478', ga: .35 }), b: M({ g: ['#3A3A44', '#17171D', '#050507'], line: '#000', sheen: .4, eyes: '#FFB020', grain: '#000', ga: .45 }) },
    lazurit: { name: { u: 'Lojuvard va oltin', e: 'Lapis & gold', r: 'Лазурит и золото' }, price: 1500, tex: 'lapis', spec: 1.7,
      w: M({ g: ['#FFF3C4', '#E9BE4E', '#8A5C10'], line: '#4B3008', sheen: .8, grain: '#5C3B08', ga: .25, metalw: true }), b: M({ g: ['#3C63D6', '#1D3A9A', '#0A1548'], line: '#050B26', sheen: .55, cloud: '#6E8EF0', ca: .5, fleck: '#F6D27A' }) }
  };
  var ORDER = ['klassik', 'tekis', 'marmar', 'atirgul', 'shisha', 'piksel', 'neon', 'suyak', 'oltin', 'bronza', 'rishton', 'samarqand', 'nefrit', 'kosmik', 'kristall', 'bori', 'lazurit'];

  /* textures drawn inside a piece (all in the 100 × 100 grid) */
  function texture(kind, m, id, white) {
    var seed = (id.length * 7 + id.charCodeAt(id.length - 1)) % 97;
    var col = function (hex) { var n = parseInt(hex.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
    var f = '', layer = '';
    function noise(fid, type, freq, oct, c, ka, kb) { var k = col(c); return '<filter id="' + fid + '" x="0" y="0" width="100%" height="100%"><feTurbulence type="' + type + '" baseFrequency="' + freq + '" numOctaves="' + oct + '" seed="' + seed + '"/><feColorMatrix values="0 0 0 0 ' + k[0].toFixed(3) + ' 0 0 0 0 ' + k[1].toFixed(3) + ' 0 0 0 0 ' + k[2].toFixed(3) + ' ' + ka + ' 0 0 0 ' + kb + '"/></filter>'; }
    if (kind === 'wood' || kind === 'bone' || kind === 'fur') {
      var fr = kind === 'wood' ? '.012 .19' : kind === 'bone' ? '.004 .5' : '.08 .6';
      f += noise('x' + id, 'fractalNoise', fr, kind === 'wood' ? 4 : 3, m.grain, (2.6 * m.ga).toFixed(2), (-1.15 * m.ga).toFixed(2));
      if (kind === 'wood') f += noise('y' + id, 'turbulence', '.05 .5', 2, m.grain, (1.4 * m.ga).toFixed(2), '0');
      layer = '<rect width="100" height="100" filter="url(#x' + id + ')"/>' + (kind === 'wood' ? '<rect width="100" height="100" filter="url(#y' + id + ')" opacity=".5"/>' : '');
    } else if (kind === 'marble') {
      f += noise('x' + id, 'turbulence', '.028', 5, m.vein, '-5.5', '1.35');
      f += noise('y' + id, 'fractalNoise', '.06', 3, m.vein, '1.2', '-.45');
      layer = '<rect width="100" height="100" filter="url(#x' + id + ')" opacity=".75"/><rect width="100" height="100" filter="url(#y' + id + ')" opacity=".4"/>';
    } else if (kind === 'brushed') {
      f += noise('x' + id, 'fractalNoise', '.9 .012', 2, m.grain, (1.6 * m.ga).toFixed(2), (-.55 * m.ga).toFixed(2));
      layer = '<rect width="100" height="100" filter="url(#x' + id + ')"/>';
    } else if (kind === 'stone') {
      f += noise('x' + id, 'fractalNoise', '.045', 4, m.cloud, (2.2 * m.ca).toFixed(2), (-.85 * m.ca).toFixed(2));
      f += noise('y' + id, 'turbulence', '.035', 4, '#000000', '-3', '.9');
      layer = '<rect width="100" height="100" filter="url(#x' + id + ')"/><rect width="100" height="100" filter="url(#y' + id + ')" opacity=".22"/>';
    } else if (kind === 'lapis') {
      if (m.metalw) { f += noise('x' + id, 'fractalNoise', '.9 .012', 2, m.grain, (1.6 * m.ga).toFixed(2), (-.55 * m.ga).toFixed(2)); layer = '<rect width="100" height="100" filter="url(#x' + id + ')"/>'; }
      else {
        f += noise('x' + id, 'fractalNoise', '.05', 4, m.cloud, (2 * m.ca).toFixed(2), (-.8 * m.ca).toFixed(2));
        f += '<filter id="y' + id + '" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="1" seed="' + seed + '"/><feColorMatrix values="0 0 0 0 .96 0 0 0 0 .82 0 0 0 0 .48 9 0 0 0 -6.4"/></filter>';
        layer = '<rect width="100" height="100" filter="url(#x' + id + ')"/><rect width="100" height="100" filter="url(#y' + id + ')"/>';
      }
    } else if (kind === 'glaze') {
      layer = '<g fill="none" stroke-linecap="round"><path d="M18 74C30 70 40 78 50 74S70 70 82 74" stroke="' + m.motif + '" stroke-width="2.4"/><path d="M18 66H82" stroke="' + m.motif2 + '" stroke-width="1.4"/>' +
        [[50, 58], [40, 64], [60, 64], [50, 30]].map(function (p) { return '<g transform="translate(' + p[0] + ' ' + p[1] + ')" stroke="' + m.motif + '" stroke-width="1.3"><path d="M0-4.5C2.4-2 2.4 2 0 4.5C-2.4 2-2.4-2 0-4.5Z"/><path d="M-4.5 0C-2-2.4 2-2.4 4.5 0C2 2.4-2 2.4-4.5 0Z"/></g>'; }).join('') +
        '<path d="M26 86C38 82 62 82 74 86" stroke="' + m.motif + '" stroke-width="1.6"/></g>';
    }
    return { defs: f, layer: layer };
  }
  function litFilter(id, spec) {
    var sc = spec || 1;
    return '<filter id="L' + id + '" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">' +
      '<feGaussianBlur in="SourceAlpha" stdDeviation="2.3" result="b"/>' +
      '<feSpecularLighting in="b" surfaceScale="3.4" specularConstant="' + (.75 * sc).toFixed(2) + '" specularExponent="' + Math.round(14 + 10 * sc) + '" lighting-color="#ffffff" result="sp"><feDistantLight azimuth="225" elevation="40"/></feSpecularLighting>' +
      '<feComposite in="sp" in2="SourceAlpha" operator="in" result="sp2"/>' +
      '<feDiffuseLighting in="b" surfaceScale="3.4" diffuseConstant="1.18" lighting-color="#ffffff" result="df"><feDistantLight azimuth="225" elevation="56"/></feDiffuseLighting>' +
      '<feComposite in="SourceGraphic" in2="df" operator="arithmetic" k1="1" k2=".12" k3="0" k4="0" result="lit"/>' +
      '<feComposite in="lit" in2="sp2" operator="arithmetic" k1="0" k2="1" k3="' + (.55 * sc).toFixed(2) + '" k4="0" result="o"/>' +
      '<feComposite in="o" in2="SourceAlpha" operator="in"/></filter>';
  }

  function svgPiece(setId, code) {
    var set = SETS[setId] || SETS.klassik, c = code[0], t = code[1], m = set[c], id = setId + code;
    if (set.pixel) return pixel(m, t);
    var sh = set.wolf && t === 'n' ? WOLF : S[t], lit = !set.flat && !set.neon;
    var defs = '<linearGradient id="g' + id + '" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="' + m.g[2] + '"/><stop offset=".3" stop-color="' + m.g[0] + '"/><stop offset=".58" stop-color="' + m.g[1] + '"/><stop offset=".86" stop-color="' + m.g[2] + '"/><stop offset="1" stop-color="' + m.g[1] + '"/></linearGradient>' +
      '<linearGradient id="v' + id + '" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".14"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset=".78" stop-color="#000" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity=".34"/></linearGradient>' +
      '<linearGradient id="h' + id + '" x1="0" x2="1"><stop offset=".2" stop-color="#fff" stop-opacity="0"/><stop offset=".31" stop-color="#fff" stop-opacity="' + (m.sheen || 0) + '"/><stop offset=".36" stop-color="#fff" stop-opacity="' + ((m.sheen || 0) * .6).toFixed(2) + '"/><stop offset=".46" stop-color="#fff" stop-opacity="0"/><stop offset=".9" stop-color="#fff" stop-opacity="0"/><stop offset=".95" stop-color="#fff" stop-opacity="' + ((m.sheen || 0) * .25).toFixed(2) + '"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      '<radialGradient id="s' + id + '" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset=".6" stop-color="#000" stop-opacity=".18"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>' +
      '<clipPath id="c' + id + '"><path d="' + sh.body + '"/></clipPath>';
    var fill = 'url(#g' + id + ')';
    if (m.bands) { defs += '<linearGradient id="m' + id + '" x1="0" x2="1" y1="0" y2=".35"><stop offset="0" stop-color="' + m.bands[3] + '"/><stop offset=".25" stop-color="' + m.bands[0] + '"/><stop offset=".45" stop-color="' + m.bands[1] + '"/><stop offset=".62" stop-color="' + m.bands[2] + '"/><stop offset="1" stop-color="' + m.bands[3] + '"/></linearGradient>'; fill = 'url(#m' + id + ')'; }
    var extra = '';
    if (set.tex) { var tx = texture(set.tex, m, id, c === 'w'); defs += tx.defs; extra += '<g clip-path="url(#c' + id + ')">' + tx.layer + '</g>'; }
    if (set.tiles) extra += '<g clip-path="url(#c' + id + ')"><path d="M18 75H82M18 66H82" stroke="' + m.trim + '" stroke-width="2"/>' + [[50, 60], [36, 69], [64, 69], [50, 86], [50, 30]].map(function (p) { return '<path transform="translate(' + p[0] + ' ' + p[1] + ')" d="M0-4L1.2-1.2L4 0L1.2 1.2L0 4L-1.2 1.2L-4 0L-1.2-1.2Z" fill="' + m.motif + '"/>'; }).join('') + '</g>';
    if (set.stars) extra += '<g clip-path="url(#c' + id + ')" fill="' + m.star + '">' + [[38, 30, 1], [60, 22, 1.4], [44, 60, .9], [57, 70, 1.2], [33, 76, .8], [66, 50, .9], [50, 44, .7], [28, 88, .8], [72, 86, 1]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[2] + '"/>'; }).join('') + '</g>';
    if (set.facets) extra += '<g clip-path="url(#c' + id + ')" fill="#fff"><path d="M30 20L46 34L40 60Z" opacity=".22"/><path d="M58 18L70 40L54 52Z" opacity=".14"/><path d="M36 64L50 74L30 80Z" opacity=".18"/><path d="M60 62L72 80L52 78Z" opacity=".1"/><path d="M42 8L56 14L48 30Z" opacity=".3"/></g>';
    var glow = m.glow ? '<filter id="f' + id + '" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' : '';
    if (lit) defs += litFilter(id, set.spec || (set.glass ? 1.6 : 1));
    var lw = set.flat ? 2.4 : lit ? 1.15 : 1.6;
    var inner = '<path d="' + sh.body + '" fill="' + fill + '"/>' + (set.flat ? '' : '<path d="' + sh.body + '" fill="url(#v' + id + ')"/>') + extra + (set.flat ? '' : '<path d="' + sh.body + '" fill="url(#h' + id + ')"/>');
    var body = '<ellipse cx="50" cy="95.6" rx="35" ry="4.4" fill="url(#s' + id + ')"/>' +
      (lit ? '<g filter="url(#L' + id + ')">' + inner + '</g>' : '<g' + (glow ? ' filter="url(#f' + id + ')"' : '') + '>' + inner + '</g>') +
      '<path d="' + sh.body + '" fill="none" stroke="' + m.line + '" stroke-opacity="' + (lit ? .7 : 1) + '" stroke-width="' + lw + '" stroke-linejoin="round"/>' +
      '<path d="' + sh.lines + '" fill="none" stroke="' + (m.lineIn || m.line) + '" stroke-opacity="' + (set.flat ? 1 : lit ? .4 : .55) + '" stroke-width="' + (set.flat ? 1.8 : 1.1) + '" stroke-linecap="round"/>' +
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
  function img(setId, code) { if (!SETS[setId]) setId = 'klassik'; var k = setId + code; return cache[k] || (cache[k] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgPiece(setId, code))); }

  /* ---- boards ----
     l / d: square colours; tex / texd: what is drawn on light / dark squares (real wood runs a different way on
     each colour, and every square gets its own slice of the grain); gloss: the lacquer reflection over the board. */
  function svgUrl(s) { return 'url("data:image/svg+xml;utf8,' + s.replace(/#/g, '%23').replace(/"/g, "'") + '")'; }
  function turb(w, h, type, freq, oct, seed, rgb, ka, kb) { return svgUrl('<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '"><filter id="n"><feTurbulence type="' + type + '" baseFrequency="' + freq + '" numOctaves="' + oct + '" seed="' + seed + '" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 ' + rgb[0] + ' 0 0 0 0 ' + rgb[1] + ' 0 0 0 0 ' + rgb[2] + ' ' + ka + ' 0 0 0 ' + kb + '"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>'); }
  function wood(dir, rgb, k, seed) { return dir === 'h' ? turb(240, 240, 'fractalNoise', '.004 .07', 4, seed, rgb, k, -k * .42) + ',' + turb(240, 240, 'turbulence', '.02 .3', 2, seed + 3, rgb, k * .6, 0) : turb(240, 240, 'fractalNoise', '.07 .004', 4, seed, rgb, k, -k * .42) + ',' + turb(240, 240, 'turbulence', '.3 .02', 2, seed + 3, rgb, k * .6, 0); }
  function marbleT(rgb, k, seed) { return turb(320, 320, 'turbulence', '.012', 5, seed, rgb, -k * 5, k * 1.4) + ',' + turb(200, 200, 'fractalNoise', '.03', 3, seed + 1, rgb, k, -k * .4); }
  var NOISE = svgUrl("<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .09 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>");
  var LAC = 'linear-gradient(125deg,rgba(255,255,255,.16) 0%,rgba(255,255,255,0) 32%,rgba(255,255,255,0) 60%,rgba(255,255,255,.07) 72%,rgba(255,255,255,0) 84%)';
  var BROWN = [.25, .13, .05], DARK = [.1, .05, .02];
  function woodFrame(a, b, seed) { return wood('h', DARK, .7, seed) + ',linear-gradient(135deg,' + a + ',' + b + ')'; }
  var BOARDS = {
    yongoq: { name: { u: 'Yong‘oq va zarang', e: 'Walnut & maple', r: 'Орех и клён' }, price: 0, l: '#E8CFA2', d: '#94603A', tex: wood('h', BROWN, .55, 4), texd: wood('v', DARK, .75, 9), frame: woodFrame('#5A361B', '#2E1A0B', 12), hl: 'rgba(255,214,92,.42)', gloss: LAC },
    turnir: { name: { u: 'Turnir', e: 'Tournament', r: 'Турнир' }, price: 0, l: '#EEEED2', d: '#769656', tex: NOISE, frame: 'linear-gradient(135deg,#3E4A33,#20271A)', hl: 'rgba(246,246,105,.5)' },
    eman: { name: { u: 'Eman', e: 'Oak', r: 'Дуб' }, price: 180, l: '#E9D3A8', d: '#B88B52', tex: wood('h', BROWN, .5, 21), texd: wood('v', BROWN, .7, 23), frame: woodFrame('#8A5E2E', '#4A2F13', 25), hl: 'rgba(255,214,92,.42)', gloss: LAC },
    qogoz: { name: { u: 'Daftar', e: 'Notebook', r: 'Тетрадь' }, price: 150, l: '#FBF9F3', d: '#C9D6EE', tex: 'linear-gradient(rgba(62,99,221,.12) 1px,transparent 1px) 0 0/12.5% 12.5%,linear-gradient(90deg,rgba(62,99,221,.12) 1px,transparent 1px) 0 0/12.5% 12.5%', frame: 'linear-gradient(135deg,#E5484D,#B83035)', hl: 'rgba(255,107,44,.35)' },
    muz: { name: { u: 'Muz', e: 'Ice', r: 'Лёд' }, price: 200, l: '#E8F4FB', d: '#8DB8D6', tex: marbleT([1, 1, 1], .35, 5), frame: 'linear-gradient(135deg,#9CC6E3,#4E7FA6)', hl: 'rgba(120,220,255,.45)', gloss: 'linear-gradient(135deg,rgba(255,255,255,.3),rgba(255,255,255,0) 40%)' },
    tun: { name: { u: 'Tun', e: 'Midnight', r: 'Полночь' }, price: 200, l: '#8C93A8', d: '#3B4257', tex: NOISE, frame: 'linear-gradient(135deg,#232838,#0D1018)', hl: 'rgba(130,160,255,.45)' },
    atirgul: { name: { u: 'Atirgul daraxti', e: 'Rosewood', r: 'Палисандр' }, price: 300, l: '#F0D9B5', d: '#7A2E1A', tex: wood('h', BROWN, .45, 31), texd: wood('v', [.06, .01, 0], .85, 33), frame: woodFrame('#5C1E10', '#250A04', 35), hl: 'rgba(255,200,90,.45)', gloss: LAC },
    marmar: { name: { u: 'Marmar', e: 'Marble', r: 'Мрамор' }, price: 250, l: '#F1EFEA', d: '#7E8A85', tex: marbleT([.45, .45, .45], .45, 7), texd: marbleT([.93, .95, .94], .5, 8), frame: 'linear-gradient(135deg,#DAD6CF,#8A857E)', hl: 'rgba(240,200,90,.45)', gloss: 'linear-gradient(130deg,rgba(255,255,255,.22),rgba(255,255,255,0) 35%,rgba(255,255,255,0) 70%,rgba(255,255,255,.1))' },
    qum: { name: { u: 'Qum', e: 'Desert', r: 'Пустыня' }, price: 250, l: '#F4DFB5', d: '#D29A5E', tex: turb(200, 200, 'fractalNoise', '.02 .08', 3, 41, [.5, .3, .1], .5, -.2), frame: 'linear-gradient(135deg,#B57636,#6E4219)', hl: 'rgba(255,240,150,.5)' },
    shifer: { name: { u: 'Shifer tosh', e: 'Slate', r: 'Сланец' }, price: 300, l: '#9AA3A8', d: '#3E464C', tex: turb(220, 220, 'fractalNoise', '.03 .01', 4, 51, [0, 0, 0], .55, -.22) + ',' + NOISE, texd: turb(220, 220, 'fractalNoise', '.01 .03', 4, 52, [.8, .85, .9], .4, -.16) + ',' + NOISE, frame: 'linear-gradient(135deg,#4B5257,#1D2226)', hl: 'rgba(255,214,92,.42)' },
    teri: { name: { u: 'Charm', e: 'Leather', r: 'Кожа' }, price: 350, l: '#E7D9BD', d: '#2F5B45', tex: turb(160, 160, 'turbulence', '.18', 3, 61, [.3, .2, .1], .35, -.08), texd: turb(160, 160, 'turbulence', '.18', 3, 62, [0, 0, 0], .5, -.1), frame: turb(160, 160, 'turbulence', '.2', 3, 63, [0, 0, 0], .5, -.1) + ',linear-gradient(135deg,#6B3A1E,#2E160A)', hl: 'rgba(255,230,140,.45)', stitch: true },
    neon: { name: { u: 'Neon', e: 'Neon', r: 'Неон' }, price: 400, l: '#1B1630', d: '#0E0B1C', tex: 'linear-gradient(rgba(255,79,216,.16) 1px,transparent 1px) 0 0/100% 100%', frame: 'linear-gradient(135deg,#FF4FD8,#4BF2FF)', hl: 'rgba(75,242,255,.35)', grid: true },
    oniks: { name: { u: 'Oniks', e: 'Onyx', r: 'Оникс' }, price: 600, l: '#F3E6CF', d: '#2B1F1A', tex: marbleT([.6, .45, .3], .45, 71), texd: marbleT([.9, .8, .65], .35, 72), frame: 'linear-gradient(135deg,#C9A15A,#6A4A16)', hl: 'rgba(242,195,91,.5)', gloss: 'linear-gradient(130deg,rgba(255,255,255,.24),rgba(255,255,255,0) 35%,rgba(255,255,255,0) 70%,rgba(255,255,255,.1))' },
    rishton: { name: { u: 'Rishton', e: 'Rishtan tiles', r: 'Риштан' }, price: 650, l: '#F6F3EA', d: '#2A86C6', tex: svgUrl("<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60' viewBox='0 0 60 60'><g fill='none' stroke='#1E6FB8' stroke-opacity='.35' stroke-width='1.4'><circle cx='30' cy='30' r='9'/><path d='M30 14C36 22 36 38 30 46C24 38 24 22 30 14ZM14 30C22 24 38 24 46 30C38 36 22 36 14 30Z'/></g></svg>"), texd: svgUrl("<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60' viewBox='0 0 60 60'><g fill='none' stroke='#F4F1E6' stroke-opacity='.3' stroke-width='1.4'><circle cx='30' cy='30' r='9'/><path d='M30 14C36 22 36 38 30 46C24 38 24 22 30 14ZM14 30C22 24 38 24 46 30C38 36 22 36 14 30Z'/></g></svg>"), frame: 'linear-gradient(135deg,#E9B44C,#8C6416)', hl: 'rgba(242,195,91,.55)', gloss: 'linear-gradient(130deg,rgba(255,255,255,.3),rgba(255,255,255,0) 30%)' },
    registon: { name: { u: 'Registon', e: 'Registan', r: 'Регистан' }, price: 700, l: '#F3E3C3', d: '#1F7FB5', tex: NOISE, frame: 'linear-gradient(135deg,#D6A53A,#8C6416)', hl: 'rgba(242,195,91,.55)', tiles: true },
    xiva: { name: { u: 'Xiva o‘ymakorligi', e: 'Khiva carving', r: 'Хивинская резьба' }, price: 900, l: '#D9B47E', d: '#4E2A14', tex: wood('h', BROWN, .6, 81), texd: wood('v', [.05, .02, 0], .85, 83), frame: svgUrl("<svg xmlns='http://www.w3.org/2000/svg' width='28' height='28' viewBox='0 0 28 28'><rect width='28' height='28' fill='#3A1F0E'/><path d='M14 2L26 14L14 26L2 14Z' fill='none' stroke='#8A5A2E' stroke-width='2'/><path d='M14 8L20 14L14 20L8 14Z' fill='#6B4220'/><circle cx='14' cy='14' r='2' fill='#C08A4A'/></svg>"), hl: 'rgba(255,214,92,.45)', gloss: LAC }
  };
  var BORDER = ['yongoq', 'turnir', 'qogoz', 'eman', 'muz', 'tun', 'marmar', 'qum', 'atirgul', 'shifer', 'teri', 'neon', 'oniks', 'rishton', 'registon', 'xiva'];

  /* ---- effects: what happens on a capture, how a win is celebrated, and how pieces sound ---- */
  var FX = {
    cap: { yoq: { name: { u: 'Oddiy', e: 'Simple', r: 'Обычный' }, price: 0, icon: '·' }, chang: { name: { u: 'Chang', e: 'Dust', r: 'Пыль' }, price: 0, icon: '💨' }, uchqun: { name: { u: 'Uchqun', e: 'Sparks', r: 'Искры' }, price: 150, icon: '✨' }, sinish: { name: { u: 'Sinish', e: 'Shatter', r: 'Осколки' }, price: 250, icon: '💥' }, olov: { name: { u: 'Olov', e: 'Fire', r: 'Огонь' }, price: 350, icon: '🔥' } },
    win: { konfetti: { name: { u: 'Konfetti', e: 'Confetti', r: 'Конфетти' }, price: 0, icon: '🎊' }, mushak: { name: { u: 'Mushaklar', e: 'Fireworks', r: 'Салют' }, price: 300, icon: '🎆' }, lola: { name: { u: 'Lola yaproqlari', e: 'Tulip petals', r: 'Лепестки тюльпана' }, price: 250, icon: '🌷' }, tanga: { name: { u: 'Tanga yomg‘iri', e: 'Coin shower', r: 'Дождь монет' }, price: 400, icon: '🪙' } },
    snd: { yogoch: { name: { u: 'Yog‘och', e: 'Wood', r: 'Дерево' }, price: 0, icon: '🪵' }, tosh: { name: { u: 'Tosh', e: 'Stone', r: 'Камень' }, price: 150, icon: '🪨' }, retro: { name: { u: 'Retro', e: '8-bit', r: '8-бит' }, price: 150, icon: '👾' }, shisha: { name: { u: 'Billur', e: 'Crystal', r: 'Хрусталь' }, price: 200, icon: '🔔' } }
  };

  /* ---- speed: the lit, textured SVGs are beautiful but slow to paint (lighting and turbulence filters run on every
     repaint, and the board repaints on every move). So each picture is drawn once into a bitmap and the bitmap is used
     from then on. img() and tex() hand back the bitmap when it is ready and the SVG until then; prep() waits for both. */
  var RAS = {}, WAIT = {};
  function rasterize(src, w, h) {
    if (RAS[src]) return Promise.resolve(RAS[src]);
    if (WAIT[src]) return WAIT[src];
    return (WAIT[src] = new Promise(function (ok) {
      var im = new Image(), done = function (u) { if (u) RAS[src] = u; delete WAIT[src]; ok(u || null); };
      im.onload = function () {
        try {
          var c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, 0, 0, w, h);
          if (c.toBlob) c.toBlob(function (b) { done(b ? URL.createObjectURL(b) : null); }, 'image/png'); else done(c.toDataURL('image/png'));
        } catch (e) { done(null); }
      };
      im.onerror = function () { done(null); };
      im.src = src;
    }));
  }
  var PX = 240;
  function imgFast(setId, code) { var u = img(setId, code); if (RAS[u]) return RAS[u]; rasterize(u, PX, PX); return u; }
  var URL_RE = /url\("(data:image\/svg\+xml[^"]*)"\)/g;
  function dims(u) { var d = decodeURIComponent(u.replace(/%(?![0-9a-fA-F]{2})/g, '%25')), w = /width=['"](\d+)/.exec(d), h = /height=['"](\d+)/.exec(d); return [w ? +w[1] : 200, h ? +h[1] : 200]; }
  function tex(css) {
    if (!css || css.indexOf('data:image/svg') < 0) return css;
    return css.replace(URL_RE, function (all, u) { if (RAS[u]) return 'url("' + RAS[u] + '")'; var d = dims(u); rasterize(u, d[0], d[1]); return all; });
  }
  function texReady(css) { var jobs = []; String(css || '').replace(URL_RE, function (all, u) { var d = dims(u); jobs.push(rasterize(u, d[0], d[1])); return all; }); return Promise.all(jobs); }
  function prep(setId, boardId) {
    var jobs = ['p', 'n', 'b', 'r', 'q', 'k'].reduce(function (a, k) { return a.concat([rasterize(img(setId, 'w' + k), PX, PX), rasterize(img(setId, 'b' + k), PX, PX)]); }, []);
    var B = BOARDS[boardId]; if (B) jobs.push(texReady(B.tex), texReady(B.texd), texReady(B.frame));
    return Promise.all(jobs);
  }
  G.SXP = { sets: SETS, setOrder: ORDER, boards: BOARDS, boardOrder: BORDER, fx: FX, img: imgFast, svgImg: img, svg: svgPiece, tex: tex, prep: prep };
})(typeof self !== 'undefined' ? self : typeof globalThis !== 'undefined' ? globalThis : this);
