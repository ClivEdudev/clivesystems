/* Orbit map buildings: one realistic landmark per app, in the style of its city.
   Facades are canvas textures (brick, plaster, sandstone, curtain-wall glass) with a matching night map so the
   windows light up after dark. Everything is built from simple shapes so the page stays light.
   OrbitBuild(THREE, opts) returns { BUILD, hub, cardTex, env } for orbitmap.js. */
(function () {
  'use strict';
  window.OrbitBuild = function (T, O) {
    var mats = O.mats, rnd = O.rnd, small = O.small;
    var TS = small ? 256 : 512;
    function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h || w; return c; }
    function tex(c, srgb) { var t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; if (srgb !== false) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
    function noise(x, w, h, a, n) { for (var i = 0; i < (n || w * h / 40); i++) { var v = Math.random(); x.fillStyle = v > .5 ? 'rgba(255,255,255,' + a * Math.random() + ')' : 'rgba(0,0,0,' + a * Math.random() + ')'; x.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2); } }
    function shade(hex, k) { var c = new T.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); }

    /* ---------- facade textures: one tile = cols bays x rows floors ---------- */
    var cache = {};
    function facade(o) {
      var key = JSON.stringify(o); if (cache[key]) return cache[key];
      var S = TS, c = cv(S), x = c.getContext('2d'), e = cv(S), y = e.getContext('2d');
      var cols = o.cols || 4, rows = o.rows || 4, bw = S / cols, fh = S / rows;
      y.fillStyle = '#000'; y.fillRect(0, 0, S, S);
      /* wall */
      x.fillStyle = o.wall; x.fillRect(0, 0, S, S);
      if (o.kind === 'brick') {
        var bh = S / (rows * 9), bl = bw / 2.2;
        for (var r = 0; r * bh < S; r++) for (var q = -1; q * bl < S; q++) {
          x.fillStyle = shade(o.wall, .82 + Math.random() * .3); x.fillRect(q * bl + (r % 2 ? bl / 2 : 0) + 1, r * bh + 1, bl - 2, bh - 2);
        }
      } else if (o.kind === 'stone') {
        var sh2 = S / (rows * 5);
        for (var r2 = 0; r2 * sh2 < S; r2++) { var xx = -Math.random() * 40; while (xx < S) { var sw = 30 + Math.random() * 50; x.fillStyle = shade(o.wall, .86 + Math.random() * .2); x.fillRect(xx + 1, r2 * sh2 + 1, sw - 2, sh2 - 2); xx += sw; } }
      } else if (o.kind === 'courses') {
        var ch = S / 24; for (var r3 = 0; r3 < 24; r3++) { x.fillStyle = shade(o.wall, .8 + Math.random() * .3); x.fillRect(0, r3 * ch, S, ch - 2); x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(0, r3 * ch + ch - 2, S, 2); }
      }
      noise(x, S, S, .08);
      if (o.kind === 'glass') {
        /* curtain wall: sky reflections in each pane, mullions, spandrels */
        for (var gr = 0; gr < rows; gr++) for (var gc = 0; gc < cols; gc++) {
          var g = x.createLinearGradient(0, gr * fh, 0, gr * fh + fh); var t0 = .75 + Math.random() * .4;
          g.addColorStop(0, shade(o.glass || '#5d7fa8', t0 * 1.25)); g.addColorStop(1, shade(o.glass || '#5d7fa8', t0 * .8));
          x.fillStyle = g; x.fillRect(gc * bw + 2, gr * fh + fh * .14, bw - 4, fh * .82);
          x.fillStyle = shade(o.wall, .9); x.fillRect(gc * bw, gr * fh, bw, fh * .12);
          if (Math.random() < (o.lit || .38)) { y.fillStyle = Math.random() < .7 ? '#ffd9a0' : '#cfe0ff'; y.globalAlpha = .35 + Math.random() * .4; y.fillRect(gc * bw + 2, gr * fh + fh * .14, bw - 4, fh * .82); y.globalAlpha = 1; }
        }
        x.fillStyle = 'rgba(255,255,255,.15)'; for (var l = 0; l < 6; l++) { x.save(); x.translate(Math.random() * S, 0); x.rotate(.35); x.fillRect(0, -S, 18 + Math.random() * 30, S * 3); x.restore(); }
      } else if (o.kind !== 'courses') {
        /* punched windows with frames, sills and lintels */
        var ww = bw * (o.ww || .46), wh = fh * (o.wh || .56), wy0 = fh * (o.wy || .24);
        for (var fr = 0; fr < rows; fr++) for (var fc = 0; fc < cols; fc++) {
          var X0 = fc * bw + (bw - ww) / 2, Y0 = fr * fh + wy0;
          if (o.trim) { x.fillStyle = o.trim; x.fillRect(X0 - ww * .12, Y0 - wh * .1, ww * 1.24, wh * 1.18); }
          if (o.arch) { x.fillStyle = o.trim || shade(o.wall, 1.15); x.beginPath(); x.arc(X0 + ww / 2, Y0, ww * .62, Math.PI, 0); x.fill(); }
          var gg = x.createLinearGradient(0, Y0, 0, Y0 + wh); gg.addColorStop(0, '#5f7590'); gg.addColorStop(1, '#2a3443');
          x.fillStyle = gg; if (o.arch) { x.beginPath(); x.moveTo(X0, Y0 + wh); x.lineTo(X0, Y0); x.arc(X0 + ww / 2, Y0, ww / 2, Math.PI, 0); x.lineTo(X0 + ww, Y0 + wh); x.fill(); } else x.fillRect(X0, Y0, ww, wh);
          x.fillStyle = o.frame || '#f1ece2'; x.fillRect(X0 + ww / 2 - 1.5, Y0, 3, wh); x.fillRect(X0, Y0 + wh * .45, ww, 3);
          x.fillStyle = 'rgba(255,255,255,.2)'; x.fillRect(X0 + 3, Y0 + 3, ww * .3, wh * .35);
          if (o.sill !== false) { x.fillStyle = o.trim || shade(o.wall, 1.2); x.fillRect(X0 - ww * .14, Y0 + wh, ww * 1.28, fh * .04); }
          if (Math.random() < (o.lit || .62)) {
            y.fillStyle = Math.random() < .75 ? '#ffcf8a' : (Math.random() < .5 ? '#fff1d6' : '#bcd4ff'); y.globalAlpha = .55 + Math.random() * .45;
            if (o.arch) { y.beginPath(); y.moveTo(X0, Y0 + wh); y.lineTo(X0, Y0); y.arc(X0 + ww / 2, Y0, ww / 2, Math.PI, 0); y.lineTo(X0 + ww, Y0 + wh); y.fill(); } else y.fillRect(X0, Y0, ww, wh);
            y.globalAlpha = 1;
          }
        }
        if (o.band) { x.fillStyle = o.band; for (var b = 0; b < rows; b++) x.fillRect(0, b * fh, S, fh * .05); }
      }
      return (cache[key] = { map: tex(c), em: tex(e), cols: cols, rows: rows });
    }
    function surface(kind, col, rep) {
      var key = kind + col; if (cache[key]) return cache[key];
      var S = 256, c = cv(S), x = c.getContext('2d'); x.fillStyle = col; x.fillRect(0, 0, S, S);
      if (kind === 'slate') { for (var r = 0; r < 16; r++) for (var q = 0; q < 10; q++) { x.fillStyle = shade(col, .8 + Math.random() * .35); x.fillRect(q * 26 + (r % 2) * 13, r * 16, 24, 14); } }
      if (kind === 'tile') { for (var r2 = 0; r2 < 20; r2++) { x.fillStyle = shade(col, .75 + Math.random() * .3); x.fillRect(0, r2 * 13, S, 9); x.fillStyle = 'rgba(0,0,0,.25)'; for (var q2 = 0; q2 < 22; q2++) x.fillRect(q2 * 12, r2 * 13, 1.5, 13); } }
      if (kind === 'paving') { for (var r3 = 0; r3 < 8; r3++) for (var q3 = 0; q3 < 8; q3++) { x.fillStyle = shade(col, .88 + Math.random() * .18); x.fillRect(q3 * 32 + 1, r3 * 32 + 1, 30, 30); } }
      if (kind === 'grass') { for (var i = 0; i < 4000; i++) { x.fillStyle = shade(col, .7 + Math.random() * .5); x.fillRect(Math.random() * S, Math.random() * S, 2, 3); } }
      if (kind === 'metal') { for (var i2 = 0; i2 < 24; i2++) { x.fillStyle = 'rgba(0,0,0,.12)'; x.fillRect(i2 * 11, 0, 1.5, S); } }
      if (kind === 'sand') { noise(x, S, S, .12, 5000); }
      noise(x, S, S, .07);
      var t = tex(c); t.repeat.set(rep || 2, rep || 2); return (cache[key] = t);
    }

    /* ---------- materials and helpers ---------- */
    function M(o) { var m = new T.MeshStandardMaterial(Object.assign({ roughness: .8, metalness: 0 }, o)); mats.push(m); return m; }
    function sh(m) { m.castShadow = true; m.receiveShadow = true; return m; }
    var GOLD = M({ color: '#d9a640', metalness: 1, roughness: .28 }), COPPER = M({ color: '#5f9f8a', metalness: .35, roughness: .55 });
    var STEEL = M({ color: '#9aa4b2', metalness: .9, roughness: .35 }), DARK = M({ color: '#2c3038', roughness: .7 });
    /* a box whose sides use a facade tile scaled to real bays and floors */
    function block(w, h, d, f, o) {
      o = o || {}; var g = new T.BoxGeometry(w, h, d), uv = g.attributes.uv;
      var bay = o.bay || .16, floor = o.floor || .2, tw = f.cols * bay, th = f.rows * floor, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
      for (var fi = 0; fi < 6; fi++) for (var k = 0; k < 4; k++) { var i = fi * 4 + k; uv.setXY(i, uv.getX(i) * dims[fi][0] / tw, uv.getY(i) * dims[fi][1] / th); }
      var side = M({ map: f.map, emissiveMap: f.em, emissive: new T.Color('#ffd9a0'), emissiveIntensity: 0, roughness: o.rough || .85, metalness: o.metal || 0, color: '#ffffff' });
      var top = o.top || M({ color: o.topc || '#6d6a66', roughness: .9 });
      var m = sh(new T.Mesh(g, [side, side, top, top, side, side])); m.userData.win = 1; m.userData.facade = side;
      m.position.set(o.x || 0, (o.y || 0) + h / 2, o.z || 0); return m;
    }
    function box(w, h, d, mat, x, y, z) { var m = sh(new T.Mesh(new T.BoxGeometry(w, h, d), mat)); m.position.set(x || 0, (y || 0) + h / 2, z || 0); return m; }
    function cyl(rt, rb, h, mat, x, y, z, seg) { var m = sh(new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg || 20), mat)); m.position.set(x || 0, (y || 0) + h / 2, z || 0); return m; }
    function gable(w, d, h, mat, y, x, z) {
      var s = new T.Shape(); s.moveTo(-w / 2 - .02, 0); s.lineTo(0, h); s.lineTo(w / 2 + .02, 0); s.closePath();
      var g = new T.ExtrudeGeometry(s, { depth: d + .04, bevelEnabled: false }); g.translate(0, 0, -(d + .04) / 2);
      var m = sh(new T.Mesh(g, mat)); m.position.set(x || 0, y, z || 0); return m;
    }
    function hip(w, d, h, mat, y, x, z) { var g = new T.ConeGeometry(Math.SQRT1_2, 1, 4, 1); g.rotateY(Math.PI / 4); g.scale(w, h, d); var m = sh(new T.Mesh(g, mat)); m.position.set(x || 0, y + h / 2, z || 0); return m; }
    function lathe(pts, mat, y, x, z, seg) { var m = sh(new T.Mesh(new T.LatheGeometry(pts.map(function (p) { return new T.Vector2(p[0], p[1]); }), seg || 28), mat)); m.position.set(x || 0, y || 0, z || 0); return m; }
    function onion(r, h) { var p = []; for (var i = 0; i <= 16; i++) { var t = i / 16, rr = r * Math.sin(Math.PI * Math.pow(t, .8)) * (1 + .25 * Math.sin(t * Math.PI)) * (1 - Math.pow(t, 6)); p.push([Math.max(.001, rr * (t < .55 ? 1 : 1 - (t - .55) * 1.4)), t * h]); } p.push([.001, h * 1.02]); return p; }
    function cross(mat, h) { var G = new T.Group(); G.add(box(.012, h, .012, mat, 0, 0, 0), box(h * .55, .012, .012, mat, 0, h * .65, 0), box(h * .35, .01, .012, mat, 0, h * .35, 0)); return G; }
    /* trees: a trunk and a few lumpy crowns */
    function tree(x, z, s, col) {
      var G = new T.Group(), tr = cyl(.018 * s, .03 * s, .22 * s, M({ color: '#5d4634', roughness: .95 }), 0, 0, 0, 7); G.add(tr);
      var leaf = M({ color: col || '#4f7d3a', roughness: .95, flatShading: true });
      for (var i = 0; i < 4; i++) { var g = new T.IcosahedronGeometry(.11 * s * (.8 + rnd() * .4), 1), p = g.attributes.position; for (var k = 0; k < p.count; k++) p.setXYZ(k, p.getX(k) * (.9 + rnd() * .2), p.getY(k) * (.9 + rnd() * .2), p.getZ(k) * (.9 + rnd() * .2)); g.computeVertexNormals();
        var c = sh(new T.Mesh(g, leaf)); c.position.set((rnd() - .5) * .1 * s, .26 * s + rnd() * .08 * s, (rnd() - .5) * .1 * s); G.add(c); }
      G.position.set(x, .08, z); return G;
    }
    function lamp(x, z) { var G = new T.Group(); G.add(cyl(.006, .008, .2, DARK, 0, 0, 0, 6)); var h = sh(new T.Mesh(new T.SphereGeometry(.018, 10, 8), M({ color: '#fff3d6', emissive: new T.Color('#ffcf8a'), emissiveIntensity: 0 }))); h.position.y = .21; h.userData.win = 1; G.add(h); G.position.set(x, .08, z); return G; }
    /* the plot: a paved slab with a kerb and lawn */
    function plot(w, d, pave, grass) {
      var G = new T.Group(), s = new T.Shape(), r = .12;
      s.moveTo(-w / 2 + r, -d / 2); s.lineTo(w / 2 - r, -d / 2); s.quadraticCurveTo(w / 2, -d / 2, w / 2, -d / 2 + r); s.lineTo(w / 2, d / 2 - r); s.quadraticCurveTo(w / 2, d / 2, w / 2 - r, d / 2); s.lineTo(-w / 2 + r, d / 2); s.quadraticCurveTo(-w / 2, d / 2, -w / 2, d / 2 - r); s.lineTo(-w / 2, -d / 2 + r); s.quadraticCurveTo(-w / 2, -d / 2, -w / 2 + r, -d / 2);
      var g = new T.ExtrudeGeometry(s, { depth: .08, bevelEnabled: true, bevelThickness: .01, bevelSize: .01, bevelSegments: 2 }); g.rotateX(-Math.PI / 2);
      var uv = g.attributes.uv; for (var i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 1.6, uv.getY(i) * 1.6);
      var m = new T.Mesh(g, M({ map: surface('paving', pave || '#c9c2b4', 1), roughness: .95 })); m.receiveShadow = true; G.add(m);
      if (grass) { var gm = new T.Mesh(new T.PlaneGeometry(w * .9, d * .3), M({ map: surface('grass', grass, 2), roughness: 1 })); gm.rotation.x = -Math.PI / 2; gm.position.set(0, .082, d * .3); gm.receiveShadow = true; G.add(gm); }
      return G;
    }
    function clockFace() {
      var c = cv(256), x = c.getContext('2d'); x.fillStyle = '#f4efe2'; x.beginPath(); x.arc(128, 128, 124, 0, 7); x.fill(); x.lineWidth = 8; x.strokeStyle = '#1f2a2a'; x.stroke();
      x.fillStyle = '#1f2a2a'; x.font = '600 30px Georgia,serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach(function (n, i) { var a = i / 12 * 6.283 - Math.PI / 2; x.save(); x.translate(128 + Math.cos(a) * 96, 128 + Math.sin(a) * 96); x.rotate(a + Math.PI / 2); x.fillText(n, 0, 0); x.restore(); });
      for (var i = 0; i < 60; i++) { var a2 = i / 60 * 6.283; x.fillRect(128 + Math.cos(a2) * 114 - 1, 128 + Math.sin(a2) * 114 - 1, i % 5 ? 2 : 5, i % 5 ? 2 : 5); }
      return tex(c);
    }

    var BUILD = {
      /* ClivEdu Class, New York: a brick public school with a stone portico and a rooftop water tower */
      school: function (a) {
        var G = new T.Group(); G.add(plot(2, 1.4, '#c7c1b6', '#4d7a3c'));
        var f = facade({ kind: 'brick', wall: '#8c3f2b', cols: 4, rows: 3, trim: '#e8e1d2', ww: .5, wh: .6 });
        G.add(block(1.5, .7, .7, f, { y: .08, z: -.12, bay: .17, floor: .22, topc: '#55524e' }));
        var stone = M({ color: '#e6dfcf', roughness: .7 });
        G.add(box(1.56, .05, .76, stone, 0, .76, -.12), box(1.52, .06, .72, M({ color: '#8c3f2b', roughness: .9 }), 0, .78, -.12));
        [-.18, -.06, .06, .18].forEach(function (x) { G.add(cyl(.022, .026, .36, stone, x, .14, .28, 12)); });
        G.add(box(.5, .06, .16, stone, 0, .5, .28), gable(.5, .16, .12, stone, .56, 0, .28));
        for (var s = 0; s < 3; s++) G.add(box(.5 + s * .06, .02, .06, stone, 0, .08 + s * .02, .42 - s * .045));
        /* NYC water tower */
        var wood = M({ color: '#7a5a3e', roughness: .95 });
        for (var l = 0; l < 4; l++) G.add(cyl(.006, .006, .12, STEEL, .46 + (l % 2 ? .05 : -.05), .84, -.2 + (l < 2 ? .05 : -.05), 5));
        G.add(cyl(.08, .08, .14, wood, .46, .96, -.2, 18), lathe([[.085, 0], [.06, .05], [.001, .08]], DARK, 1.1, .46, -.2, 18));
        G.add(cyl(.006, .006, .7, STEEL, -.62, .84, .1, 6));
        var flag = new T.Mesh(new T.PlaneGeometry(.22, .13, 8, 2), M({ color: a.c, side: T.DoubleSide, roughness: .9 })); flag.position.set(-.51, 1.46, .1); G.add(flag); G.userData.flag = flag;
        G.add(tree(-.78, .5, 1.1), tree(.8, .5, 1), lamp(-.36, .55), lamp(.36, .55));
        G.userData.h = 1.5; return G;
      },
      /* Sprachwerk, Berlin: a Gründerzeit corner house with a mansard roof and a copper-domed turret */
      factory: function (a) {
        var G = new T.Group(); G.add(plot(1.8, 1.4, '#bdb6aa'));
        var f = facade({ kind: 'plaster', wall: '#d9c7a2', cols: 4, rows: 4, trim: '#efe6d2', ww: .42, wh: .62, band: '#c9b48c' });
        var base = facade({ kind: 'stone', wall: '#9d8f7b', cols: 4, rows: 1, ww: .6, wh: .62, wy: .2, trim: null, lit: .9 });
        G.add(block(1.3, .2, .72, base, { y: .08, bay: .18, floor: .2 }), block(1.3, .84, .72, f, { y: .28, bay: .18, floor: .21 }));
        var slate = M({ map: surface('slate', '#4a4d55', 3), roughness: .8 });
        var g = new T.CylinderGeometry(.5, .66, .26, 4, 1); g.rotateY(Math.PI / 4); g.scale(1.38, 1, .76);
        var mans = sh(new T.Mesh(g, slate)); mans.position.y = 1.25; G.add(mans);
        for (var i = 0; i < 4; i++) { G.add(box(.1, .1, .08, M({ color: '#e9dfc9', roughness: .8 }), -.42 + i * .28, 1.16, .32), gable(.11, .08, .05, slate, 1.26, -.42 + i * .28, .32)); }
        for (var b = 0; b < 3; b++) G.add(box(.24, .015, .08, DARK, .3, .5 + b * .21, .4), box(.24, .05, .004, STEEL, .3, .515 + b * .21, .44));
        G.add(cyl(.14, .14, 1.2, M({ map: f.map, color: '#ffffff', roughness: .85 }), -.62, .08, .3, 20));
        G.add(lathe([[.15, 0], [.15, .04], [.12, .14], [.06, .22], [.01, .3]], COPPER, 1.28, -.62, .3), cyl(.005, .005, .12, GOLD, -.62, 1.58, .3, 4));
        G.add(tree(.7, .58, .9, '#5b8a3c'), lamp(-.2, .58), lamp(.4, .58));
        G.userData.h = 1.7; return G;
      },
      /* Gap, Moscow: a white-stone church with a gold onion dome and a tented bell tower */
      onion: function (a) {
        var G = new T.Group(); G.add(plot(1.7, 1.5, '#cfc8bb', '#557c45'));
        var white = facade({ kind: 'plaster', wall: '#efe9de', cols: 3, rows: 2, arch: true, trim: '#e2d8c4', ww: .38, wh: .5, lit: .5 });
        G.add(block(.8, .62, .8, white, { y: .08, bay: .26, floor: .3, topc: '#3f6b5a' }));
        [[0, 0, .2, .55], [-.26, -.26, .1, .3], [.26, -.26, .1, .3], [-.26, .26, .1, .3], [.26, .26, .1, .3]].forEach(function (d, i) {
          var dr = M({ map: white.map, color: '#ffffff', roughness: .8 });
          G.add(cyl(d[2] * .8, d[2] * .8, d[3] * .5, dr, d[0], .7, d[1], 18));
          G.add(lathe(onion(d[2], d[3] * .9), i ? M({ color: '#2f5fa0', metalness: .5, roughness: .35 }) : GOLD, .7 + d[3] * .5, d[0], d[1]));
          var c = cross(GOLD, .14); c.position.set(d[0], .7 + d[3] * 1.42, d[1]); G.add(c);
        });
        var bt = facade({ kind: 'plaster', wall: '#efe9de', cols: 1, rows: 3, arch: true, trim: '#d9cdb4', ww: .5, wh: .58, lit: .4 });
        G.add(block(.26, .9, .26, bt, { y: .08, x: .58, z: .2, bay: .26, floor: .3 }));
        G.add(hip(.32, .32, .44, M({ color: '#3f6b5a', roughness: .6, metalness: .2 }), .98, .58, .2), lathe(onion(.05, .1), GOLD, 1.42, .58, .2));
        G.add(tree(-.62, .52, 1), tree(-.72, -.45, .9), lamp(.1, .62));
        G.userData.h = 1.75; return G;
      },
      /* Hisob, Cairo: the geometry of the pyramids, in stone courses on the sand */
      blocks: function (a) {
        var G = new T.Group(); G.add(plot(1.9, 1.5, '#d8c393'));
        var st = facade({ kind: 'courses', wall: '#c9a96e', cols: 1, rows: 1 });
        function pyr(s, h, x, z) { var g = new T.ConeGeometry(s * Math.SQRT1_2, h, 4, 6); g.rotateY(Math.PI / 4);
          var uv = g.attributes.uv; for (var i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 4 * s, uv.getY(i) * 3 * h);
          var m = sh(new T.Mesh(g, M({ map: st.map, roughness: .95 }))); m.position.set(x, .08 + h / 2, z); return m; }
        G.add(pyr(1.05, .9, -.12, -.08), pyr(.55, .45, .6, .3), pyr(.36, .28, -.66, .48));
        /* a small modern visitor pavilion of glass */
        var gl = facade({ kind: 'glass', wall: '#3a3f46', glass: '#7fa6c9', cols: 4, rows: 1 });
        G.add(block(.42, .14, .2, gl, { y: .08, x: .28, z: .58, bay: .1, floor: .14, metal: .6, rough: .2 }));
        for (var p = 0; p < 3; p++) { var palm = new T.Group(), tr = cyl(.01, .016, .34, M({ color: '#7a6347', roughness: 1 }), 0, 0, 0, 6); palm.add(tr);
          for (var f2 = 0; f2 < 7; f2++) { var fr = new T.Mesh(new T.ConeGeometry(.025, .2, 4), M({ color: '#4f7a34', roughness: .9 })); fr.position.set(Math.cos(f2) * .07, .34, Math.sin(f2) * .07); fr.rotation.set(Math.sin(f2) * 1.2, 0, -Math.cos(f2) * 1.2); fr.castShadow = true; palm.add(fr); }
          palm.position.set(.75 - p * .14, .08, .62 - p * .02); G.add(palm); }
        G.add(lamp(-.2, .66));
        G.userData.h = 1.1; return G;
      },
      /* Shaxmat, Buenos Aires: a stone keep with merlons, a curtain wall and a gate */
      rook: function (a) {
        var G = new T.Group(); G.add(plot(1.7, 1.5, '#b9b2a4', '#56783f'));
        var stone = facade({ kind: 'stone', wall: '#a79c88', cols: 4, rows: 3, ww: .14, wh: .44, trim: null, sill: false, lit: .5, frame: '#3b3328' });
        var g = new T.CylinderGeometry(.36, .42, 1.15, 32, 1, true), uv = g.attributes.uv; for (var i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 3.4, uv.getY(i) * 1.6);
        var wall = M({ map: stone.map, emissiveMap: stone.em, emissive: new T.Color('#ffc47a'), emissiveIntensity: 0, roughness: .95 });
        var keep = sh(new T.Mesh(g, wall)); keep.position.y = .08 + .575; keep.userData.win = 1; G.add(keep);
        G.add(cyl(.42, .42, .08, M({ color: '#9b907c', roughness: .95 }), 0, 1.2, 0, 32), cyl(.37, .37, .02, M({ color: '#6d665a', roughness: 1 }), 0, 1.28, 0, 32));
        var mer = M({ map: stone.map, roughness: .95 });
        for (var m = 0; m < 12; m++) { var an = m / 12 * 6.283; var b = box(.12, .13, .08, mer, Math.cos(an) * .38, 1.28, Math.sin(an) * .38); b.rotation.y = -an; G.add(b); }
        var cw = facade({ kind: 'stone', wall: '#a79c88', cols: 6, rows: 1, ww: .1, wh: .3, trim: null, sill: false, lit: .2 });
        G.add(block(1.3, .36, .14, cw, { y: .08, z: -.5, bay: .2, floor: .36 }), block(.14, .36, .9, cw, { y: .08, x: -.62, z: -.05, bay: .2, floor: .36 }));
        for (var k = 0; k < 9; k++) G.add(box(.07, .07, .14, mer, -.6 + k * .15, .44, -.5));
        G.add(box(.18, .22, .02, M({ color: '#4b3a2a', roughness: .9 }), 0, .08, .41));
        G.add(cyl(.004, .004, .3, STEEL, 0, 1.3, 0, 5)); var fl = new T.Mesh(new T.PlaneGeometry(.16, .1), M({ color: a.c, side: T.DoubleSide, roughness: .9 })); fl.position.set(.08, 1.54, 0); G.add(fl); G.userData.flag = fl;
        G.add(tree(.66, .5, 1), tree(-.66, .58, .9));
        G.userData.h = 1.65; return G;
      },
      /* Clivo, Singapore: a glass tower with a setback crown and a blinking mast, on a stone podium */
      tower: function (a) {
        var G = new T.Group(); G.add(plot(1.5, 1.4, '#c4c6c9', '#4e7d43'));
        var gl = facade({ kind: 'glass', wall: '#3b4450', glass: '#6f93b8', cols: 6, rows: 8 }), gl2 = facade({ kind: 'glass', wall: '#4b4f56', glass: '#8aa7c2', cols: 5, rows: 6 });
        var pod = facade({ kind: 'stone', wall: '#cfc9bf', cols: 4, rows: 1, ww: .7, wh: .62, wy: .22, trim: null, lit: .9 });
        G.add(block(1.05, .22, .8, pod, { y: .08, bay: .26, floor: .22 }));
        G.add(block(.46, 1.75, .46, gl, { y: .3, x: -.12, z: -.05, bay: .08, floor: .1, metal: .7, rough: .14 }), block(.36, .32, .36, gl, { y: 2.05, x: -.12, z: -.05, bay: .08, floor: .1, metal: .7, rough: .14 }));
        G.add(block(.32, 1.1, .32, gl2, { y: .3, x: .32, z: .14, bay: .08, floor: .1, metal: .6, rough: .18 }));
        G.add(box(.4, .04, .4, STEEL, -.12, 2.37, -.05), cyl(.008, .014, .42, STEEL, -.12, 2.41, -.05, 6));
        var b = sh(new T.Mesh(new T.SphereGeometry(.025, 10, 8), M({ color: '#ff3b2f', emissive: new T.Color('#ff2a1f'), emissiveIntensity: 1 }))); b.position.set(-.12, 2.85, -.05); G.add(b); G.userData.blink = b;
        G.add(tree(.55, .55, .9), tree(-.6, .55, .9), lamp(0, .6));
        G.userData.h = 2.9; return G;
      },
      /* Vaqt, Kyoto: a five-storey pagoda in a garden of maples, with a pond and stone lanterns */
      garden: function (a) {
        var G = new T.Group(); G.add(plot(1.8, 1.6, '#b8b09c', '#4f7a3a'));
        var wood = M({ color: '#e9e1cf', roughness: .8 }), plaster = M({ color: '#5a3022', roughness: .85 }), tile = M({ map: surface('tile', '#5a5f66', 3), roughness: .6, metalness: .15 });
        var y = .08;
        for (var t = 0; t < 5; t++) {
          var s = .44 - t * .055, h = .16;
          G.add(box(s, h, s, plaster, -.18, y, -.12), box(s * .98, .03, s * 1.02, wood, -.18, y + h * .35, -.12));
          var rg = new T.CylinderGeometry(s * .3, s * 1.32, .1, 4, 3); rg.rotateY(Math.PI / 4);
          var p = rg.attributes.position; for (var k = 0; k < p.count; k++) { var px = p.getX(k), pz = p.getZ(k), py = p.getY(k); if (py < 0) { var rr = Math.hypot(px, pz); p.setY(k, py + Math.pow(Math.max(Math.abs(px), Math.abs(pz)) / (s * .93), 8) * .05); } } rg.computeVertexNormals();
          var rf = sh(new T.Mesh(rg, tile)); rf.position.set(-.18, y + h + .045, -.12); G.add(rf);
          y += h + .07;
        }
        G.add(cyl(.012, .016, .32, GOLD, -.18, y, -.12, 8)); for (var r = 0; r < 6; r++) G.add(cyl(.03 - r * .003, .03 - r * .003, .008, GOLD, -.18, y + .04 + r * .04, -.12, 10));
        var pond = new T.Mesh(new T.CircleGeometry(.24, 32), M({ color: '#2e5866', roughness: .05, metalness: .3 })); pond.rotation.x = -Math.PI / 2; pond.position.set(.48, .085, .35); G.add(pond);
        var st = M({ color: '#8d8a82', roughness: 1 });
        [[.2, .56], [.74, -.1]].forEach(function (l) { G.add(cyl(.02, .03, .1, st, l[0], .08, l[1], 6), box(.07, .05, .07, st, l[0], .18, l[1]), hip(.11, .11, .05, st, .23, l[0], l[1])); var lt = box(.04, .03, .04, M({ color: '#fff0c8', emissive: new T.Color('#ffc46a'), emissiveIntensity: 0 }), l[0], .19, l[1]); lt.userData.win = 1; G.add(lt); });
        G.add(tree(.55, -.42, 1.1, '#b8442b'), tree(.72, .1, .85, '#c9662f'), tree(-.68, .5, 1, '#4f7d3a'), tree(-.7, -.5, .9, '#b84a3a'));
        G.userData.h = 1.85; return G;
      },
      /* Reja, Sydney: a sandstone clock tower over an arcade, with a copper roof */
      clock: function (a) {
        var G = new T.Group(); G.add(plot(1.6, 1.4, '#cdbf9f', '#4f7a3a'));
        var sand = facade({ kind: 'stone', wall: '#d4b98a', cols: 4, rows: 2, arch: true, trim: '#e3cfa6', ww: .5, wh: .52, lit: .6 });
        G.add(block(1.2, .48, .62, sand, { y: .08, z: -.08, bay: .17, floor: .24, topc: '#8d7c62' }));
        var tw = facade({ kind: 'stone', wall: '#d4b98a', cols: 1, rows: 4, arch: true, trim: '#e3cfa6', ww: .36, wh: .5, lit: .5 });
        G.add(block(.38, 1.35, .38, tw, { y: .08, x: .28, z: .02, bay: .38, floor: .3 }));
        var faceT = clockFace(), faceM = M({ map: faceT, roughness: .5, emissive: new T.Color('#fff2cc'), emissiveMap: faceT, emissiveIntensity: 0 });
        [[0, .195, 0], [Math.PI / 2, 0, .195], [Math.PI, -.195, 0], [-Math.PI / 2, 0, -.195]].forEach(function (f, i) {
          var fm = new T.Mesh(new T.CircleGeometry(.13, 32), faceM); fm.userData.win = 1;
          var ry = [0, Math.PI / 2, Math.PI, -Math.PI / 2][i]; fm.rotation.y = ry; fm.position.set(.28 + Math.sin(ry) * .195, 1.18, .02 + Math.cos(ry) * .195); G.add(fm);
        });
        var hand = box(.012, .1, .006, DARK); hand.geometry.translate(0, -.05 + .04, 0); hand.position.set(.28, 1.18, .222); G.add(hand); G.userData.hand = hand;
        G.add(box(.42, .05, .42, M({ color: '#e3cfa6', roughness: .8 }), .28, 1.43, .02), hip(.44, .44, .36, COPPER, 1.48, .28, .02), cyl(.004, .004, .22, STEEL, .28, 1.82, .02, 5));
        G.add(tree(-.55, .48, 1), tree(.7, .5, .85), lamp(-.15, .52));
        G.userData.h = 2.05; return G;
      },
      /* Ustaxona, San Francisco: a row of painted Victorian houses with shops and striped awnings */
      shop: function (a) {
        var G = new T.Group(); G.add(plot(1.9, 1.3, '#c2bcb2'));
        var cols = ['#8fb3c9', '#e7c76d', '#d98e9c', '#9cc59a'];
        for (var i = 0; i < 4; i++) {
          var x = -.66 + i * .44, f = facade({ kind: 'plaster', wall: cols[i], cols: 2, rows: 2, trim: '#fbf6ec', ww: .5, wh: .6, frame: '#fbf6ec' });
          var shopF = facade({ kind: 'plaster', wall: shade(cols[i], .8), cols: 2, rows: 1, trim: '#fbf6ec', ww: .7, wh: .62, wy: .2, lit: .95 });
          G.add(block(.42, .2, .56, shopF, { y: .08, x: x, z: -.05, bay: .21, floor: .2 }), block(.42, .48, .56, f, { y: .28, x: x, z: -.05, bay: .21, floor: .24 }));
          G.add(gable(.42, .56, .2, M({ color: shade(cols[i], .55), roughness: .8 }), .76, x, -.05));
          G.add(block(.18, .4, .08, f, { y: .32, x: x - .08, z: .26, bay: .18, floor: .2 }), box(.2, .02, .1, M({ color: '#fbf6ec', roughness: .8 }), x - .08, .72, .26));
          var aw = new T.Mesh(new T.PlaneGeometry(.38, .12, 1, 1), M({ map: (function (c1) { var c = cv(64, 16), x2 = c.getContext('2d'); for (var s = 0; s < 8; s++) { x2.fillStyle = s % 2 ? '#fbf6ec' : c1; x2.fillRect(s * 8, 0, 8, 16); } return tex(c); })(i % 2 ? a.c : '#3f6b5a'), side: T.DoubleSide, roughness: .9 }));
          aw.position.set(x, .27, .3); aw.rotation.x = -.9; aw.castShadow = true; G.add(aw);
        }
        G.add(lamp(-.44, .5), lamp(.44, .5), tree(.9, .45, .8));
        G.userData.h = 1.2; return G;
      }
    };

    /* ---------- the hub: Tashkent TV tower ---------- */
    function hub() {
      var G = new T.Group(); G.add(plot(1.5, 1.5, '#c9c3b6', '#4f7a3a'));
      var steel = M({ color: '#7f8a99', metalness: .8, roughness: .35 });
      for (var l = 0; l < 3; l++) { var an = l / 3 * 6.283, leg = sh(new T.Mesh(new T.CylinderGeometry(.02, .05, .9, 8), steel)); leg.position.set(Math.cos(an) * .22, .5, Math.sin(an) * .22); leg.rotation.set(Math.sin(an) * .45, 0, -Math.cos(an) * .45); G.add(leg); }
      G.add(cyl(.05, .09, 1.6, steel, 0, .08, 0, 12));
      var pod = facade({ kind: 'glass', wall: '#5b6470', glass: '#9bb6cf', cols: 12, rows: 1 });
      var pg = new T.CylinderGeometry(.22, .22, .1, 24, 1, true), uv = pg.attributes.uv; for (var i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2, uv.getY(i));
      var podM = M({ map: pod.map, emissiveMap: pod.em, emissive: new T.Color('#cfe4ff'), emissiveIntensity: 0, metalness: .6, roughness: .2 });
      var p1 = sh(new T.Mesh(pg, podM)); p1.position.y = 1.32; p1.userData.win = 1; G.add(p1);
      G.add(lathe([[.001, 0], [.24, .02], [.24, .04], [.001, .07]], steel, 1.24), lathe([[.001, 0], [.24, .0], [.12, .06], [.001, .07]], steel, 1.37));
      G.add(cyl(.03, .05, .7, steel, 0, 1.44, 0, 10));
      for (var b = 0; b < 6; b++) G.add(cyl(.014, .016, .09, M({ color: b % 2 ? '#e9e9e9' : '#c8332b', roughness: .6 }), 0, 2.14 + b * .09, 0, 8));
      var bl = sh(new T.Mesh(new T.SphereGeometry(.03, 10, 8), M({ color: '#ff3b2f', emissive: new T.Color('#ff2a1f'), emissiveIntensity: 1 }))); bl.position.y = 2.7; G.add(bl); G.userData.blink = bl;
      G.add(tree(.55, .5, 1), tree(-.55, .52, .9), lamp(.3, -.55), lamp(-.3, .6));
      return G;
    }

    /* ---------- the c-ID pass: a frosted card with a holographic edge ---------- */
    function cardTex() {
      var W = 1024, H = 640, c = cv(W, H), x = c.getContext('2d');
      var rr = function (X0, Y0, w, h, r) { x.beginPath(); x.moveTo(X0 + r, Y0); x.arcTo(X0 + w, Y0, X0 + w, Y0 + h, r); x.arcTo(X0 + w, Y0 + h, X0, Y0 + h, r); x.arcTo(X0, Y0 + h, X0, Y0, r); x.arcTo(X0, Y0, X0 + w, Y0, r); x.closePath(); };
      rr(10, 10, W - 20, H - 20, 64); x.save(); x.clip();
      var g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, 'rgba(22,28,62,.86)'); g.addColorStop(1, 'rgba(10,14,34,.9)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      var h1 = x.createRadialGradient(W * .85, H * .1, 0, W * .85, H * .1, W * .6); h1.addColorStop(0, 'rgba(127,227,255,.38)'); h1.addColorStop(1, 'rgba(127,227,255,0)'); x.fillStyle = h1; x.fillRect(0, 0, W, H);
      var h2 = x.createRadialGradient(W * .1, H * 1, 0, W * .1, H, W * .6); h2.addColorStop(0, 'rgba(169,133,255,.4)'); h2.addColorStop(1, 'rgba(169,133,255,0)'); x.fillStyle = h2; x.fillRect(0, 0, W, H);
      /* fine guilloche lines */
      x.globalAlpha = .08; x.strokeStyle = '#fff'; x.lineWidth = 1.2; for (var i = 0; i < 26; i++) { x.beginPath(); for (var t = 0; t <= W; t += 8) x.lineTo(t, H * .55 + Math.sin(t / 70 + i * .4) * (40 + i * 6)); x.stroke(); } x.globalAlpha = 1;
      x.restore();
      /* holographic rim */
      var rim = x.createLinearGradient(0, 0, W, 0); ['#7fe3ff', '#a985ff', '#ff8fa3', '#f5c04a', '#5ed39a', '#7fe3ff'].forEach(function (cc, k, arr) { rim.addColorStop(k / (arr.length - 1), cc); });
      rr(10, 10, W - 20, H - 20, 64); x.lineWidth = 5; x.strokeStyle = rim; x.stroke();
      rr(18, 18, W - 36, H - 36, 58); x.lineWidth = 1.5; x.strokeStyle = 'rgba(255,255,255,.25)'; x.stroke();
      /* chip */
      var cg = x.createLinearGradient(80, 250, 200, 340); cg.addColorStop(0, '#f6dd96'); cg.addColorStop(1, '#b8892f'); rr(80, 250, 124, 94, 16); x.fillStyle = cg; x.fill();
      x.strokeStyle = 'rgba(80,55,10,.55)'; x.lineWidth = 2.5; [[80, 282, 204, 282], [80, 312, 204, 312], [122, 250, 122, 344], [162, 250, 162, 344]].forEach(function (l) { x.beginPath(); x.moveTo(l[0], l[1]); x.lineTo(l[2], l[3]); x.stroke(); });
      /* contactless */
      x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 6; x.lineCap = 'round'; [22, 40, 58].forEach(function (r) { x.beginPath(); x.arc(236, 297, r, -.7, .7); x.stroke(); });
      x.fillStyle = '#fff'; x.font = '800 118px "Commissioner Variable","Onest Variable",sans-serif'; x.fillText('c-ID', 76, 172);
      x.fillStyle = 'rgba(255,255,255,.7)'; x.font = '500 30px "Onest Variable",sans-serif'; x.fillText('Clive orbit · one account', 82, 218);
      x.fillStyle = '#fff'; x.font = '600 46px "Martian Mono Variable",monospace'; x.fillText('777 777 777 777', 80, 452);
      x.fillStyle = 'rgba(255,255,255,.55)'; x.font = '600 22px "Onest Variable",sans-serif'; x.fillText('SIGNED IN WITH TELEGRAM', 82, 520);
      /* avatar and verified badge */
      var ag = x.createLinearGradient(760, 170, 920, 330); ag.addColorStop(0, '#7fe3ff'); ag.addColorStop(1, '#a985ff');
      x.fillStyle = ag; x.beginPath(); x.arc(840, 250, 92, 0, 7); x.fill(); x.fillStyle = 'rgba(10,14,34,.55)'; x.beginPath(); x.arc(840, 228, 34, 0, 7); x.fill(); x.beginPath(); x.ellipse(840, 312, 58, 36, 0, Math.PI, 0); x.fill();
      x.fillStyle = '#5ed39a'; x.beginPath(); x.arc(912, 318, 28, 0, 7); x.fill(); x.strokeStyle = '#06210f'; x.lineWidth = 7; x.beginPath(); x.moveTo(898, 318); x.lineTo(909, 330); x.lineTo(928, 306); x.stroke();
      /* nine app dots: everything it opens */
      ['#4fd1c5', '#f5c04a', '#ff8fa3', '#ffb347', '#7c95ff', '#5ed39a', '#a985ff', '#e7c07d', '#ffa94d'].forEach(function (cc, k) { x.fillStyle = cc; x.beginPath(); x.arc(700 + k * 30, 520, 10, 0, 7); x.fill(); });
      var t2 = new T.CanvasTexture(c); t2.colorSpace = T.SRGBColorSpace; t2.anisotropy = 8; return t2;
    }

    /* ---------- an environment for reflections: sky above, warm ground below ---------- */
    function env(renderer) {
      var es = new T.Scene(), g = new T.SphereGeometry(10, 32, 16);
      var m = new T.ShaderMaterial({ side: T.BackSide, uniforms: {}, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: 'varying vec3 p;void main(){float y=p.y;vec3 c=y>0.?mix(vec3(.95,.92,.86),vec3(.42,.6,.9),pow(y,.6)):mix(vec3(.75,.68,.6),vec3(.35,.3,.26),pow(-y,.5));c+=vec3(1.,.9,.7)*pow(max(dot(p,normalize(vec3(-.5,.6,.6))),0.),60.)*4.;gl_FragColor=vec4(c,1.);}' });
      es.add(new T.Mesh(g, m));
      var pm = new T.PMREMGenerator(renderer), rt = pm.fromScene(es, .02); pm.dispose(); return rt.texture;
    }

    return { BUILD: BUILD, hub: hub, cardTex: cardTex, env: env };
  };
})();
