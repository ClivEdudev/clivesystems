/* Gap art: Tashkent scenes, the people you meet and Padej-bot, drawn as flat SVG. */
(function () {
  'use strict';
  function sky(id, a, b, c) { return '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset=".6" stop-color="' + b + '"/><stop offset="1" stop-color="' + c + '"/></linearGradient>'; }
  function wrap(defs, body) { return '<svg class="scene-svg" viewBox="0 0 800 500" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>' + defs + '</defs>' + body + '</svg>'; }
  function sun(x, y, r, c) { return '<circle cx="' + x + '" cy="' + y + '" r="' + (r * 1.8) + '" fill="' + c + '" opacity=".18"/><circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>'; }
  function clouds(o) { return '<g fill="#fff" opacity="' + (o || .7) + '"><ellipse cx="140" cy="90" rx="60" ry="16"/><ellipse cx="175" cy="78" rx="34" ry="18"/><ellipse cx="610" cy="60" rx="70" ry="15"/><ellipse cx="640" cy="50" rx="36" ry="16"/></g>'; }
  function trees(y, c) { var s = ''; [40, 110, 690, 760].forEach(function (x, i) { s += '<rect x="' + (x - 4) + '" y="' + (y - 40) + '" width="8" height="44" fill="#6b4a2e"/><circle cx="' + x + '" cy="' + (y - 52) + '" r="' + (28 + (i % 2) * 8) + '" fill="' + c + '"/>'; }); return s; }
  function windows(x, y, cols, rows, w, h, gx, gy, c) {
    var s = ''; for (var r = 0; r < rows; r++) for (var k = 0; k < cols; k++) s += '<rect x="' + (x + k * (w + gx)) + '" y="' + (y + r * (h + gy)) + '" width="' + w + '" height="' + h + '" rx="2" fill="' + c + '"/>'; return s;
  }
  var SCENES = {
    /* university: morning, a columned building */
    uni: function () {
      return wrap(sky('s1', '#8fd3ff', '#cfeeff', '#ffe8c7'),
        '<rect width="800" height="500" fill="url(#s1)"/>' + sun(640, 110, 38, '#ffd35a') + clouds() +
        '<rect x="170" y="190" width="460" height="230" fill="#f4e6cf"/><path d="M150 195 L400 120 L650 195 Z" fill="#e7cfa8"/><rect x="150" y="190" width="500" height="16" fill="#d9bb8d"/>' +
        [200, 270, 340, 430, 500, 570].map(function (x) { return '<rect x="' + x + '" y="215" width="26" height="190" rx="4" fill="#fffaf0"/>'; }).join('') +
        '<rect x="370" y="300" width="60" height="120" rx="30" fill="#2f5d8a"/><circle cx="400" cy="160" r="16" fill="#2f5d8a" opacity=".85"/>' +
        '<rect y="420" width="800" height="80" fill="#9fd08a"/><rect x="330" y="420" width="140" height="80" fill="#e9dcc4"/>' + trees(430, '#4fae6a'));
    },
    /* mahalla courtyard: Tashkent panel houses with patterned balconies */
    home: function () {
      var houses = '';
      [[40, 150, 230], [300, 110, 220], [550, 160, 230]].forEach(function (h, i) {
        houses += '<rect x="' + h[0] + '" y="' + h[1] + '" width="' + h[2] + '" height="' + (430 - h[1]) + '" fill="' + ['#f2d7b6', '#e9c9a3', '#f5dfc2'][i] + '"/>' +
          windows(h[0] + 18, h[1] + 20, 4, 5, 34, 30, 18, 22, '#5b88b5') +
          '<rect x="' + h[0] + '" y="' + (h[1] + 60) + '" width="' + h[2] + '" height="10" fill="#0e8f8a" opacity=".55"/>';
      });
      return wrap(sky('s2', '#ffb989', '#ffd9a6', '#fff1d6'),
        '<rect width="800" height="500" fill="url(#s2)"/>' + sun(120, 120, 34, '#ff8a5b') + houses +
        '<rect y="420" width="800" height="80" fill="#c9a77a"/><path d="M0 430 H800" stroke="#a7845a" stroke-width="4" stroke-dasharray="18 12"/>' + trees(432, '#6aa84f') +
        '<g transform="translate(360 380)"><rect width="80" height="40" rx="6" fill="#c7364a"/><rect x="6" y="-10" width="68" height="14" rx="4" fill="#e2574c"/></g>');
    },
    /* metro: the famous ornate station hall */
    metro: function () {
      var arches = ''; for (var i = 0; i < 6; i++) arches += '<path d="M' + (20 + i * 135) + ' 420 V180 Q' + (87 + i * 135) + ' 100 ' + (155 + i * 135) + ' 180 V420" fill="#1a3c6e" stroke="#d6b25e" stroke-width="6"/>' + '<circle cx="' + (87 + i * 135) + '" cy="150" r="14" fill="#ffe8a3"/>';
      return wrap(sky('s3', '#20335e', '#2d4f88', '#3c6aa8'),
        '<rect width="800" height="500" fill="url(#s3)"/>' + arches +
        '<path d="M0 60 H800" stroke="#d6b25e" stroke-width="10"/>' + [100, 300, 500, 700].map(function (x) { return '<g transform="translate(' + x + ' 30)"><circle r="14" fill="#ffe8a3"/><circle r="28" fill="#ffe8a3" opacity=".18"/></g>'; }).join('') +
        '<rect y="420" width="800" height="80" fill="#c9c2b4"/><rect y="420" width="800" height="10" fill="#f2c94c"/>' +
        '<g transform="translate(560 250)"><rect width="200" height="60" rx="8" fill="#0e8f8a"/><text x="100" y="40" text-anchor="middle" font-size="26" font-weight="800" fill="#fff" font-family="Nunito,sans-serif">ПАХТАКОР</text></g>');
    },
    /* taxi: evening avenue, a white Cobalt */
    taxi: function () {
      var city = ''; [[0, 200, 120], [130, 150, 90], [230, 230, 130], [380, 170, 110], [500, 120, 100], [610, 210, 190]].forEach(function (b) { city += '<rect x="' + b[0] + '" y="' + b[1] + '" width="' + b[2] + '" height="' + (420 - b[1]) + '" fill="#3b2f5c"/>' + windows(b[0] + 12, b[1] + 16, Math.floor((b[2] - 12) / 24), Math.floor((400 - b[1]) / 30), 12, 14, 12, 16, '#ffd36e'); });
      return wrap(sky('s4', '#3a2f6b', '#a5579b', '#ff9e6d'),
        '<rect width="800" height="500" fill="url(#s4)"/>' + sun(640, 330, 46, '#ffcf6b') + city +
        '<rect y="400" width="800" height="100" fill="#3a3a48"/><path d="M0 450 H800" stroke="#f2f2f2" stroke-width="6" stroke-dasharray="40 30"/>' +
        '<g transform="translate(250 330)"><path d="M20 70 Q30 20 90 15 H210 Q260 18 285 60 L300 70 V95 H10 V75 Z" fill="#f4f6fa"/><path d="M70 22 Q85 2 140 0 H200 Q230 4 250 30 Z" fill="#9fc6e8"/><rect x="8" y="80" width="300" height="10" rx="4" fill="#d6dbe4"/><circle cx="75" cy="98" r="22" fill="#222"/><circle cx="75" cy="98" r="9" fill="#bbb"/><circle cx="240" cy="98" r="22" fill="#222"/><circle cx="240" cy="98" r="9" fill="#bbb"/><rect x="130" y="-14" width="56" height="16" rx="4" fill="#ffcf3a"/><text x="158" y="-2" text-anchor="middle" font-size="11" font-weight="900" fill="#222" font-family="Nunito,sans-serif">TAXI</text></g>');
    },
    /* Chorsu bazaar: the blue dome */
    bazaar: function () {
      var stalls = ''; ['#e2574c', '#f2b233', '#0e8f8a', '#7b5cd6'].forEach(function (c, i) { var x = 30 + i * 195; stalls += '<rect x="' + x + '" y="330" width="160" height="90" fill="#f7e6c9"/><path d="M' + (x - 10) + ' 330 L' + (x + 170) + ' 330 L' + (x + 155) + ' 300 L' + (x + 5) + ' 300 Z" fill="' + c + '"/>' + [0, 1, 2, 3, 4].map(function (k) { return '<circle cx="' + (x + 22 + k * 29) + '" cy="355" r="11" fill="' + ['#ff7043', '#ffca28', '#8bc34a', '#e53935', '#ffa726'][k] + '"/>'; }).join(''); });
      return wrap(sky('s5', '#7fd0ff', '#bfe8ff', '#fff3dc'),
        '<rect width="800" height="500" fill="url(#s5)"/>' + sun(680, 90, 32, '#ffd35a') + clouds(.6) +
        '<path d="M190 300 Q400 40 610 300 Z" fill="#2c8fd6"/><path d="M190 300 Q400 40 610 300" fill="none" stroke="#1d6fae" stroke-width="10"/>' +
        '<path d="M260 300 Q400 120 540 300" fill="none" stroke="#7cc4f2" stroke-width="6" stroke-dasharray="14 10"/><rect x="170" y="290" width="460" height="40" fill="#e9d7b4"/>' + stalls +
        '<rect y="420" width="800" height="80" fill="#d8c3a0"/>');
    },
    /* evening: cinema plans, a city park with lights */
    evening: function () {
      var lights = ''; for (var i = 0; i < 16; i++) lights += '<circle cx="' + (30 + i * 50) + '" cy="' + (140 + Math.sin(i) * 18) + '" r="6" fill="' + ['#ffd36e', '#ff7aa8', '#7fe0d6'][i % 3] + '"/>';
      return wrap(sky('s6', '#1b1640', '#3d2b73', '#7a4aa8'),
        '<rect width="800" height="500" fill="url(#s6)"/>' + '<circle cx="660" cy="90" r="34" fill="#fff4c9"/><circle cx="676" cy="80" r="30" fill="#2a2058"/>' +
        '<path d="M0 140 Q200 170 400 140 T800 140" fill="none" stroke="#c9b8ff" stroke-width="2" opacity=".5"/>' + lights +
        '<g transform="translate(250 190)"><rect width="300" height="230" fill="#2b2052"/><rect x="20" y="20" width="260" height="70" rx="8" fill="#ff5c7a"/><text x="150" y="68" text-anchor="middle" font-size="40" font-weight="900" fill="#fff" font-family="Nunito,sans-serif">КИНО</text>' + windows(30, 110, 5, 2, 36, 40, 14, 14, '#ffd36e') + '</g>' +
        '<rect y="420" width="800" height="80" fill="#241c45"/>' + trees(430, '#2f6d55'));
    },
    /* office: clean daylight interior */
    office: function () {
      return wrap(sky('s7', '#eef3f8', '#f6f8fb', '#e9eef5'),
        '<rect width="800" height="500" fill="url(#s7)"/><rect x="60" y="60" width="300" height="230" rx="10" fill="#bfe3f6"/><path d="M210 60 V290 M60 175 H360" stroke="#fff" stroke-width="10"/>' +
        '<rect x="460" y="90" width="260" height="150" rx="10" fill="#fff" stroke="#d9e1ea" stroke-width="4"/><text x="590" y="150" text-anchor="middle" font-size="22" font-weight="900" fill="#6a4fd8" font-family="Nunito,sans-serif">SILK ROAD</text><text x="590" y="182" text-anchor="middle" font-size="18" font-weight="700" fill="#8a93a6" font-family="Nunito,sans-serif">TOURS</text>' +
        '<rect y="380" width="800" height="120" fill="#c9b49a"/><rect x="420" y="330" width="330" height="20" rx="6" fill="#8b6a4a"/><rect x="440" y="350" width="14" height="70" fill="#6e5238"/><rect x="716" y="350" width="14" height="70" fill="#6e5238"/>' +
        '<g transform="translate(690 270)"><rect width="30" height="40" rx="4" fill="#e2574c"/><path d="M15 0 Q0 -40 15 -60 Q30 -40 15 0" fill="#4fae6a"/></g>');
    }
  };

  /* people: one parametric drawing, dressed differently */
  var PEOPLE = {
    dima: { skin: '#f2c9a5', hair: '#3b2a20', hairStyle: 'short', top: '#2f7de1', extra: 'phones' },
    galya: { skin: '#f6d2b8', hair: '#c9c4bf', hairStyle: 'bun', top: '#c7364a', extra: 'glasses', scarf: '#f2b233' },
    rustam: { skin: '#d9a77c', hair: '#2b2018', hairStyle: 'doppi', top: '#e08a1e', extra: 'moustache' },
    anna: { skin: '#f4d1b5', hair: '#7a4a2a', hairStyle: 'long', top: '#6a4fd8', extra: 'blazer' }
  };
  function person(id) {
    var p = PEOPLE[id]; if (!p) return '';
    var s = '<svg class="who-svg" viewBox="0 0 200 260" aria-hidden="true">';
    if (p.hairStyle === 'long') s += '<path d="M48 90 Q40 200 60 230 H140 Q160 200 152 90 Z" fill="' + p.hair + '"/>';
    /* body */
    s += '<path d="M30 260 Q34 180 100 172 Q166 180 170 260 Z" fill="' + p.top + '"/>';
    if (p.extra === 'blazer') s += '<path d="M100 176 L80 260 H120 Z" fill="#fff"/><path d="M100 176 L70 200 L84 260 M100 176 L130 200 L116 260" stroke="#4d36b0" stroke-width="5" fill="none"/>';
    if (id === 'dima') s += '<path d="M78 178 Q100 210 122 178" stroke="#fff" stroke-width="5" fill="none" opacity=".7"/>';
    if (p.scarf) s += '<path d="M62 182 Q100 214 138 182 L132 200 Q100 226 68 200 Z" fill="' + p.scarf + '"/><circle cx="84" cy="198" r="4" fill="#c7364a"/><circle cx="104" cy="206" r="4" fill="#0e8f8a"/><circle cx="122" cy="196" r="4" fill="#c7364a"/>';
    /* neck + head */
    s += '<rect x="86" y="140" width="28" height="40" rx="10" fill="' + p.skin + '"/><ellipse cx="100" cy="100" rx="48" ry="54" fill="' + p.skin + '"/>';
    /* hair on top */
    if (p.hairStyle === 'short') s += '<path d="M52 96 Q50 46 100 44 Q152 46 148 96 Q140 66 100 64 Q66 64 52 96 Z" fill="' + p.hair + '"/>';
    if (p.hairStyle === 'bun') s += '<circle cx="100" cy="42" r="20" fill="' + p.hair + '"/><path d="M52 100 Q52 50 100 50 Q148 50 148 100 Q138 70 100 70 Q62 70 52 100 Z" fill="' + p.hair + '"/>';
    if (p.hairStyle === 'long') s += '<path d="M52 104 Q48 46 100 44 Q152 46 148 104 Q130 64 100 66 Q70 64 52 104 Z" fill="' + p.hair + '"/>';
    if (p.hairStyle === 'doppi') s += '<path d="M56 78 Q60 40 100 38 Q140 40 144 78 Z" fill="#1d2b3a"/><path d="M60 72 H140" stroke="#f2f2f2" stroke-width="4"/><path d="M72 58 q8 -10 16 0 q8 -10 16 0 q8 -10 16 0" stroke="#f2f2f2" stroke-width="3" fill="none"/>';
    /* face */
    s += '<circle cx="82" cy="104" r="5" fill="#2b2b2b"/><circle cx="118" cy="104" r="5" fill="#2b2b2b"/><path d="M84 128 Q100 140 116 128" stroke="#a0524a" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<circle cx="70" cy="120" r="7" fill="#ff8a80" opacity=".35"/><circle cx="130" cy="120" r="7" fill="#ff8a80" opacity=".35"/>';
    if (p.extra === 'glasses') s += '<circle cx="82" cy="104" r="13" fill="none" stroke="#5b4a3a" stroke-width="3"/><circle cx="118" cy="104" r="13" fill="none" stroke="#5b4a3a" stroke-width="3"/><path d="M95 104 H105" stroke="#5b4a3a" stroke-width="3"/>';
    if (p.extra === 'moustache') s += '<path d="M80 122 Q100 112 120 122 Q100 128 80 122 Z" fill="' + p.hair + '"/>';
    if (p.extra === 'phones') s += '<path d="M50 104 Q50 40 100 40 Q150 40 150 104" stroke="#222" stroke-width="7" fill="none"/><rect x="40" y="96" width="16" height="30" rx="7" fill="#222"/><rect x="144" y="96" width="16" height="30" rx="7" fill="#222"/>';
    return s + '</svg>';
  }
  function bot(mood) {
    return '<svg class="bot-svg" viewBox="0 0 120 140" aria-hidden="true"><path d="M60 8 V26" stroke="#5e6675" stroke-width="5"/><circle cx="60" cy="8" r="7" fill="#e2574c"/>' +
      '<rect x="16" y="26" width="88" height="70" rx="22" fill="#f2b233"/><rect x="28" y="40" width="64" height="40" rx="14" fill="#1d2430"/>' +
      (mood === 'happy' ? '<path d="M40 62 q8 -10 16 0 M64 62 q8 -10 16 0" stroke="#7fe0d6" stroke-width="5" fill="none" stroke-linecap="round"/>' : '<circle cx="46" cy="60" r="7" fill="#7fe0d6"/><circle cx="74" cy="60" r="7" fill="#7fe0d6"/>') +
      '<rect x="30" y="98" width="60" height="34" rx="12" fill="#0e8f8a"/><text x="60" y="122" text-anchor="middle" font-size="16" font-weight="900" fill="#fff" font-family="Nunito,sans-serif">-da</text>' +
      '<rect x="4" y="50" width="12" height="26" rx="6" fill="#e0a21e"/><rect x="104" y="50" width="12" height="26" rx="6" fill="#e0a21e"/></svg>';
  }
  window.GAP_ART = { scene: function (id) { return (SCENES[id] || SCENES.uni)(); }, person: person, bot: bot };
})();
