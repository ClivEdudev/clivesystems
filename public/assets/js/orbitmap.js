/* Orbit page: a scroll story over a world map. The nine apps stand on the map as small 3D buildings;
   scrolling flies the camera from one to the next, day turns to night halfway, and the story ends on c-ID.
   Needs assets/js/vendor/three.min.js and assets/data/world.json (Natural Earth coastlines).
   The step cards are plain HTML in ecosystem.html, so the page still reads fine without WebGL. */
(function () {
  'use strict';
  var root = document.documentElement;

  /* ---------- the apps on the map ---------- */
  var APPS = {
    class: { n: 'ClivEdu Class', c: '#4fd1c5', kind: 'school', lon: -74, lat: 40.7, side: 0 },
    sprachwerk: { n: 'Sprachwerk', c: '#f5c04a', kind: 'factory', lon: 13.4, lat: 52.5, side: 0 },
    gap: { n: 'Gap', c: '#ff8fa3', kind: 'onion', lon: 37.6, lat: 55.7, side: 0 },
    hisob: { n: 'Hisob', c: '#ffb347', kind: 'blocks', lon: 31.2, lat: 30, side: 0 },
    clivo: { n: 'Clivo', c: '#7c95ff', kind: 'tower', lon: 103.8, lat: 1.3, side: 1 },
    vaqt: { n: 'Vaqt', c: '#5ed39a', kind: 'garden', lon: 135.7, lat: 35, side: 1 },
    reja: { n: 'Reja', c: '#a985ff', kind: 'clock', lon: 151.2, lat: -33.9, side: 1 },
    shaxmat: { n: 'Shaxmat', c: '#e7c07d', kind: 'rook', lon: -58.4, lat: -34.6, side: 1 },
    ustaxona: { n: 'Ustaxona', c: '#ffa94d', kind: 'shop', lon: -122.4, lat: 37.8, side: 1 }
  };
  var IDS = Object.keys(APPS);
  var HUB = { lon: 69.24, lat: 41.3 };
  /* big cities make the night lights cluster where people really live */
  var CITIES = [[-74, 40.7], [-118.2, 34], [-87.6, 41.9], [-99.1, 19.4], [-46.6, -23.5], [-58.4, -34.6], [-43.2, -22.9], [-77, -12], [-74.1, 4.7], [-0.1, 51.5], [2.35, 48.85], [13.4, 52.5], [12.5, 41.9], [-3.7, 40.4], [37.6, 55.7], [30.3, 59.9], [28.97, 41], [31.2, 30], [3.4, 6.5], [36.8, -1.3], [28, -26.2], [18.4, -33.9], [46.7, 24.7], [55.3, 25.2], [51.4, 35.7], [69.24, 41.3], [66.9, 39.65], [72.8, 19], [77.2, 28.6], [88.4, 22.6], [80.3, 13.1], [90.4, 23.8], [100.5, 13.75], [106.8, -6.2], [103.8, 1.3], [121, 14.6], [116.4, 39.9], [121.5, 31.2], [113.3, 23.1], [114.2, 22.3], [127, 37.5], [139.7, 35.7], [135.5, 34.7], [151.2, -33.9], [144.96, -37.8], [174.8, -36.8], [-122.4, 37.8], [-79.4, 43.7], [-123.1, 49.3], [-80.2, 25.8]];

  var K = 0.1, LAT0 = -58, LAT1 = 84, MW = 360 * K, MH = (LAT1 - LAT0) * K, ZC = -(LAT0 + LAT1) / 2 * K;
  function X(lon) { return lon * K; }
  function Z(lat) { return -lat * K; }

  function go() {
    var stage = document.getElementById('om-stage'), story = document.getElementById('om');
    if (!stage || !story) return;
    var steps = [].slice.call(story.querySelectorAll('.om-step'));
    var canvas = document.getElementById('om-gl');
    var ok = !!window.THREE && (function () { try { var c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } })();
    if (!ok) { story.classList.add('om-flat'); return; }
    fetch('assets/data/world.json?v=1').then(function (r) { return r.json(); }).then(function (w) { build(stage, story, steps, canvas, w); })
      .catch(function () { story.classList.add('om-flat'); });
  }

  function decode(list) {
    return list.map(function (e) { var r = [[e[0] / 10, e[1] / 10]], x = e[0], y = e[1]; for (var i = 2; i < e.length; i += 2) { x += e[i]; y += e[i + 1]; r.push([x / 10, y / 10]); } return r; });
  }

  function build(stage, story, steps, canvas, world) {
    var T = window.THREE;
    var LAND = decode(world.land), WATER = decode(world.water || []), UZ = decode(world.uz || []);
    var reduced = function () { return root.getAttribute('data-motion') === 'reduced'; };
    var small = Math.min(screen.width, screen.height) < 700 || (navigator.deviceMemory && navigator.deviceMemory < 4);

    /* ---------- textures ---------- */
    var TW = small ? 2048 : 4096, TH = Math.round(TW * MH / MW);
    var px = function (lon) { return (lon + 180) / 360 * TW; }, py = function (lat) { return (LAT1 - lat) / (LAT1 - LAT0) * TH; };
    function trace(x, rings) { rings.forEach(function (r) { x.moveTo(px(r[0][0]), py(r[0][1])); for (var i = 1; i < r.length; i++) x.lineTo(px(r[i][0]), py(r[i][1])); x.closePath(); }); }
    function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
    /* land mask, used for dots and for the sea in the shader */
    var mask = cv(TW, TH), mx = mask.getContext('2d');
    mx.fillStyle = '#000'; mx.fillRect(0, 0, TW, TH); mx.fillStyle = '#fff'; mx.beginPath(); trace(mx, LAND); mx.fill(); mx.fillStyle = '#000'; mx.beginPath(); trace(mx, WATER); mx.fill();
    var md = mx.getImageData(0, 0, TW, TH).data;
    var isLand = function (lon, lat) { var x = Math.round(px(lon)), y = Math.round(py(lat)); if (x < 0 || y < 0 || x >= TW || y >= TH) return false; return md[(y * TW + x) * 4] > 127; };
    var soft = cv(TW / 4, TH / 4), sx = soft.getContext('2d'); sx.filter = 'blur(' + (TW / 4 / 360 * 1.6) + 'px)'; sx.drawImage(mask, 0, 0, soft.width, soft.height);
    var seed = 7, rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    var S = TW / 4096; /* scale for stroke widths */
    function atlas(night) {
      var c = cv(TW, TH), x = c.getContext('2d'), g;
      if (!night) { g = x.createLinearGradient(0, 0, 0, TH); g.addColorStop(0, '#b9dde3'); g.addColorStop(.55, '#a9d4db'); g.addColorStop(1, '#9ccbd4'); }
      else { g = x.createLinearGradient(0, 0, 0, TH); g.addColorStop(0, '#060a22'); g.addColorStop(1, '#0a1132'); }
      x.fillStyle = g; x.fillRect(0, 0, TW, TH);
      /* shallow water halo around every coast */
      x.save(); x.lineJoin = 'round';
      [[34, .10], [20, .14], [9, .2]].forEach(function (a) { x.strokeStyle = night ? 'rgba(70,110,230,' + a[1] * .5 + ')' : 'rgba(255,255,255,' + a[1] + ')'; x.lineWidth = a[0] * S; x.beginPath(); trace(x, LAND); x.stroke(); });
      x.restore();
      /* graticule */
      x.strokeStyle = night ? 'rgba(90,120,230,.12)' : 'rgba(255,255,255,.5)'; x.lineWidth = 2 * S;
      for (var lo = -180; lo <= 180; lo += 30) { x.beginPath(); x.moveTo(px(lo), 0); x.lineTo(px(lo), TH); x.stroke(); }
      for (var la = -40; la <= 80; la += 20) { x.beginPath(); x.moveTo(0, py(la)); x.lineTo(TW, py(la)); x.stroke(); }
      /* land */
      x.fillStyle = night ? '#0e1640' : '#f2e7d0'; x.beginPath(); trace(x, LAND); x.fill();
      x.fillStyle = night ? '#060a22' : '#a9d4db'; x.beginPath(); trace(x, WATER); x.fill();
      if (!night) { x.strokeStyle = '#d3be93'; x.lineWidth = 2.6 * S; x.lineJoin = 'round'; x.beginPath(); trace(x, LAND); x.stroke(); }
      else { x.strokeStyle = 'rgba(110,150,255,.35)'; x.lineWidth = 2 * S; x.beginPath(); trace(x, LAND); x.stroke(); }
      /* home: Uzbekistan */
      x.save(); x.beginPath(); trace(x, UZ); x.fillStyle = night ? 'rgba(127,227,255,.14)' : 'rgba(255,122,89,.16)'; x.fill();
      x.setLineDash([10 * S, 7 * S]); x.strokeStyle = night ? 'rgba(127,227,255,.7)' : 'rgba(232,96,60,.75)'; x.lineWidth = 3 * S; x.stroke(); x.restore();
      /* dot matrix */
      seed = 11; var st = .9, r0 = 2.7 * S;
      for (var a = LAT1 - .6; a > LAT0; a -= st) for (var o = -179.5; o < 180; o += st) {
        if (!isLand(o, a)) continue; var X0 = px(o), Y0 = py(a), v = rnd();
        if (!night) { x.fillStyle = v < .06 ? 'rgba(255,140,110,.9)' : 'rgba(110,170,158,.85)'; x.beginPath(); x.arc(X0, Y0, r0, 0, 7); x.fill(); continue; }
        var dmin = 1e9; for (var i = 0; i < CITIES.length; i++) { var dx = CITIES[i][0] - o, dy = CITIES[i][1] - a, d = dx * dx + dy * dy; if (d < dmin) dmin = d; }
        var lit = .05 + .75 * Math.exp(-dmin / 22);
        if (v < lit) { var b = .55 + .45 * Math.exp(-dmin / 6); x.fillStyle = 'rgba(255,' + Math.round(190 + 40 * b) + ',120,' + b + ')'; x.shadowColor = 'rgba(255,200,110,.9)'; x.shadowBlur = 9 * S * b; x.beginPath(); x.arc(X0, Y0, r0 * (1 + b * .25), 0, 7); x.fill(); x.shadowBlur = 0; }
        else { x.fillStyle = 'rgba(80,118,255,.45)'; x.beginPath(); x.arc(X0, Y0, r0 * .85, 0, 7); x.fill(); }
      }
      /* Tashkent */
      var hx = px(HUB.lon), hy = py(HUB.lat); x.strokeStyle = night ? 'rgba(127,227,255,.9)' : 'rgba(232,96,60,.9)'; x.lineWidth = 3.4 * S;
      [16, 30, 46].forEach(function (rr, i) { x.globalAlpha = 1 - i * .3; x.beginPath(); x.arc(hx, hy, rr * S * 1.4, 0, 7); x.stroke(); }); x.globalAlpha = 1;
      var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
    }
    function glowTex() {
      var c = cv(128, 128), x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
      return new T.CanvasTexture(c);
    }
    function cardTex() {
      var c = cv(640, 400), x = c.getContext('2d');
      var rr = function (X0, Y0, w, h, r) { x.beginPath(); x.moveTo(X0 + r, Y0); x.arcTo(X0 + w, Y0, X0 + w, Y0 + h, r); x.arcTo(X0 + w, Y0 + h, X0, Y0 + h, r); x.arcTo(X0, Y0 + h, X0, Y0, r); x.arcTo(X0, Y0, X0 + w, Y0, r); x.closePath(); };
      var g = x.createLinearGradient(0, 0, 640, 400); g.addColorStop(0, '#1b2366'); g.addColorStop(.55, '#3b2a8f'); g.addColorStop(1, '#0d4f6b');
      rr(8, 8, 624, 384, 44); x.fillStyle = g; x.fill(); x.lineWidth = 4; x.strokeStyle = 'rgba(127,227,255,.8)'; x.stroke();
      x.save(); x.clip(); x.globalAlpha = .12; x.strokeStyle = '#fff'; x.lineWidth = 2;
      for (var i = 0; i < 12; i++) { x.beginPath(); x.ellipse(470, 120, 60 + i * 26, 20 + i * 9, -.4, 0, 7); x.stroke(); } x.restore();
      x.fillStyle = '#7fe3ff'; x.font = '800 96px "Commissioner Variable", sans-serif'; x.fillText('c-ID', 52, 150);
      x.fillStyle = 'rgba(255,255,255,.85)'; x.font = '600 30px "Onest Variable", sans-serif'; x.fillText('One ID · the whole orbit', 56, 206);
      x.fillStyle = '#fff'; x.font = '700 38px "Martian Mono Variable", monospace'; x.fillText('777 777 777 777', 56, 320);
      x.fillStyle = '#f5c04a'; x.beginPath(); x.arc(560, 320, 26, 0, 7); x.fill();
      var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
    }

    /* ---------- renderer and scene ---------- */
    var renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(small ? 1.75 : 2, window.devicePixelRatio || 1));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    var scene = new T.Scene();
    scene.fog = new T.Fog(0xe9dcc4, 60, 140);
    var cam = new T.PerspectiveCamera(36, 1, .1, 400);
    var hemi = new T.HemisphereLight(0xfff4e6, 0x8a7aa8, 1.25); scene.add(hemi);
    var sun = new T.DirectionalLight(0xfff1dc, 1.7); sun.castShadow = true; sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
    sun.shadow.camera.left = -6; sun.shadow.camera.right = 6; sun.shadow.camera.top = 6; sun.shadow.camera.bottom = -6; sun.shadow.camera.near = .5; sun.shadow.camera.far = 40; sun.shadow.bias = -.0008; sun.shadow.normalBias = .02;
    scene.add(sun); scene.add(sun.target);

    var glow = glowTex();
    var gPos = [], gCol = [];
    IDS.forEach(function (id) { var a = APPS[id]; gPos.push(new T.Vector3(X(a.lon), Z(a.lat), 0)); gCol.push(new T.Color(a.c)); });
    gPos.push(new T.Vector3(X(HUB.lon), Z(HUB.lat), 0)); gCol.push(new T.Color('#7fe3ff'));
    var maskT = new T.CanvasTexture(soft);
    var U = { uDay: { value: atlas(false) }, uNight: { value: atlas(true) }, uMask: { value: maskT },
      uEdge: { value: 2 }, uTime: { value: 0 }, uGP: { value: gPos }, uGC: { value: gCol }, uGI: { value: new Array(gPos.length).fill(0) } };
    var GN = gPos.length;
    var mapMat = new T.ShaderMaterial({
      uniforms: U,
      vertexShader: 'varying vec2 vUv;varying vec2 vW;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xz;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader: [
        'uniform sampler2D uDay,uNight,uMask;uniform float uEdge,uTime;uniform vec3 uGP[' + GN + '];uniform vec3 uGC[' + GN + '];uniform float uGI[' + GN + '];',
        'varying vec2 vUv;varying vec2 vW;',
        'void main(){',
        ' float x=vUv.x+.03*sin(vUv.y*9.+uTime*.15)+.015*sin(vUv.y*27.);',
        ' float n=smoothstep(uEdge-.045,uEdge+.045,x);',
        ' vec3 d=texture2D(uDay,vUv).rgb,nt=texture2D(uNight,vUv).rgb;',
        ' float m=texture2D(uMask,vUv).r;',
        /* sea shimmer by day, faint by night */
        ' float sea=1.-smoothstep(.15,.5,m);',
        ' float w=sin(vW.x*5.+uTime*.9+sin(vW.y*3.1+uTime*.3)*1.6)*sin(vW.y*6.3-uTime*.7+sin(vW.x*2.2)*1.2);',
        ' d+=vec3(.9,.97,1.)*smoothstep(.72,1.,w)*.09*sea;',
        ' nt+=vec3(.25,.4,1.)*smoothstep(.8,1.,w)*.05*sea;',
        ' vec3 col=mix(d,nt,n);',
        /* coast glow at night */
        ' col+=vec3(.25,.55,1.)*m*(1.-m)*2.2*n*.35;',
        /* twilight band */
        ' float band=exp(-pow((x-uEdge)/.03,2.));col=mix(col,vec3(1.,.55,.33),band*.42);',
        ' for(int i=0;i<' + GN + ';i++){float dd=distance(vW,uGP[i].xy);col+=uGC[i]*exp(-dd*dd*1.4)*(.5*n+.35*uGI[i]);}',
        ' gl_FragColor=vec4(col,1.);',
        ' #include <colorspace_fragment>',
        '}'].join('\n')
    });
    var map = new T.Mesh(new T.PlaneGeometry(MW, MH), mapMat); map.rotation.x = -Math.PI / 2; map.position.set(0, 0, ZC); scene.add(map);
    var catcher = new T.Mesh(new T.PlaneGeometry(MW, MH), new T.ShadowMaterial({ opacity: .26, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); catcher.rotation.x = -Math.PI / 2; catcher.position.set(0, .002, ZC); catcher.receiveShadow = true; scene.add(catcher);
    /* the board: a thick wooden atlas with a bevelled edge */
    var wood = new T.MeshStandardMaterial({ color: '#c8ad80', roughness: .85 });
    var slab = new T.Mesh(new T.BoxGeometry(MW + .8, .9, MH + .8), wood); slab.position.set(0, -.46, ZC); scene.add(slab);
    var lip = new T.Mesh(new T.BoxGeometry(MW + .5, .06, MH + .5), new T.MeshStandardMaterial({ color: '#efe2c6', roughness: .9 })); lip.position.set(0, -.045, ZC); scene.add(lip);
    /* little toy clouds that drift east and cast real shadows */
    var cloudList = []; seed = 21;
    for (var ci = 0; ci < 11; ci++) {
      var cg = new T.Group(), nb = 3 + Math.floor(rnd() * 3), cloudMat = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 1, transparent: true, opacity: .92, depthWrite: false }); cg.userData.m = cloudMat;
      for (var cb = 0; cb < nb; cb++) { var sp = new T.Mesh(new T.SphereGeometry(.32 + rnd() * .22, 16, 12), cloudMat); sp.position.set((cb - nb / 2) * .38 + rnd() * .1, rnd() * .12, (rnd() - .5) * .3); sp.scale.y = .7; sp.castShadow = true; cg.add(sp); }
      cg.position.set(-MW / 2 + rnd() * MW, 3 + rnd() * .9, ZC + (rnd() - .5) * MH * .8); cg.scale.setScalar(.65 + rnd() * .55); cg.userData.v = .12 + rnd() * .1; scene.add(cg); cloudList.push(cg);
    }

    /* ---------- buildings ---------- */
    var mats = [];
    function mat(c, o) { var m = new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .72, metalness: .02 }, o || {})); mats.push(m); return m; }
    function sh(m) { m.castShadow = true; m.receiveShadow = true; return m; }
    function box(w, h, d, c, y, x, z) { var m = sh(new T.Mesh(new T.BoxGeometry(w, h, d), mat(c))); m.position.set(x || 0, (y || 0) + h / 2, z || 0); return m; }
    function rbox(w, h, d, c, y, x, z) { var g = new T.BoxGeometry(w, h, d, 2, 2, 2); var m = sh(new T.Mesh(g, mat(c))); m.position.set(x || 0, (y || 0) + h / 2, z || 0); return m; }
    function cyl(rt, rb, h, c, y, seg, x, z) { var m = sh(new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg || 16), mat(c))); m.position.set(x || 0, (y || 0) + h / 2, z || 0); return m; }
    function cone(r, h, c, y, seg, x, z) { var m = sh(new T.Mesh(new T.ConeGeometry(r, h, seg || 16), mat(c))); m.position.set(x || 0, (y || 0) + h / 2, z || 0); return m; }
    function ball(r, c, y, x, z) { var m = sh(new T.Mesh(new T.SphereGeometry(r, 20, 14), mat(c))); m.position.set(x || 0, y, z || 0); return m; }
    function roof(w, d, h, c, y) { var s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(0, h); s.lineTo(w / 2, 0); s.closePath(); var g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); var m = sh(new T.Mesh(g, mat(c))); m.position.y = y; return m; }
    function win(w, h, x, y, z, ry) { var m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ color: '#39406e', emissive: '#ffd08a', emissiveIntensity: 0, roughness: .4 })); m.position.set(x, y, z); m.rotation.y = ry || 0; m.userData.win = 1; return m; }
    function ground(r, c) { var m = new T.Mesh(new T.CylinderGeometry(r, r * 1.04, .08, 40), mat(c, { roughness: .95 })); m.position.y = .04; m.receiveShadow = true; return m; }
    var W = '#fff8ee', D = '#4b3d6e';
    var BUILD = {
      shop: function (a) { var G = new T.Group(); G.add(ground(.85, '#efe0c2'), rbox(1.1, .72, .78, W, .08), roof(1.26, .9, .46, a.c, .8), box(.3, .42, .05, D, .08, 0, .41), box(.36, .18, .06, a.c, .5, .32, .42));
        for (var i = 0; i < 3; i++) G.add(box(.24, .04, .3, i % 2 ? '#fff' : a.c, .62 - i * .001, -.36 + i * .24, .55));
        G.add(win(.24, .2, -.32, .38, .41), win(.2, .18, .32, .26, .41)); return G; },
      garden: function (a) { var G = new T.Group(); G.add(ground(.95, '#cfe8b8'), cyl(.08, .11, .55, '#8a6a4a', .08), ball(.42, a.c, .95), ball(.28, '#4aae73', 1.25, .18, .06), ball(.22, '#7fdca2', 1.05, -.24, -.1));
        for (var i = 0; i < 8; i++) { var an = i / 8 * 6.283; G.add(cone(.07, .2, i % 2 ? '#ff9fb0' : '#ffd36b', .08, 8, Math.cos(an) * .66, Math.sin(an) * .66)); }
        var l = ball(.06, '#fff2b0', .4, .46, .32); l.material.emissive = new T.Color('#ffcf7a'); l.userData.win = 1; G.add(l); return G; },
      onion: function (a) { var G = new T.Group(); G.add(ground(.8, '#f2e4d0'), cyl(.32, .36, .85, W, .08), ball(.36, a.c, 1.1), cone(.12, .42, a.c, 1.3, 12), cyl(.13, .15, .55, W, .08, 12, .5, 0), ball(.17, '#ffd36b', .74, .5, 0), cone(.06, .2, '#ffd36b', .88, 8, .5, 0), win(.16, .26, 0, .5, .36)); return G; },
      blocks: function (a) { var G = new T.Group(); G.add(ground(.8, '#f7ead4'), rbox(.5, .5, .5, a.c, .08, -.26, 0), rbox(.5, .5, .5, '#ff8fa3', .08, .27, .06), rbox(.5, .5, .5, '#7c95ff', .58, 0, 0), rbox(.34, .34, .34, W, 1.08, 0, 0), win(.18, .14, 0, .83, .26)); return G; },
      rook: function (a) { var G = new T.Group(); G.add(ground(.8, '#efe3cf'), cyl(.44, .52, .26, a.c, .08, 24), cyl(.3, .37, .8, a.c, .34, 24), cyl(.44, .36, .22, a.c, 1.14, 24));
        for (var i = 0; i < 6; i++) { var an = i / 6 * 6.283; G.add(box(.14, .17, .14, a.c, 1.36, Math.cos(an) * .33, Math.sin(an) * .33)); } G.add(win(.12, .22, 0, .75, .35)); return G; },
      tower: function (a) { var G = new T.Group(); G.add(ground(.75, '#e3e7f7'), cyl(.08, .24, 1.7, W, .08, 10), ball(.16, a.c, 1.9)); G.userData.blink = G.children[2];
        for (var i = 0; i < 3; i++) { var t = new T.Mesh(new T.TorusGeometry(.26 - i * .05, .02, 8, 32), mat(a.c, { emissive: a.c, emissiveIntensity: .2 })); t.rotation.x = Math.PI / 2; t.position.y = .65 + i * .38; G.add(t); }
        G.userData.rings = G.children.slice(3); return G; },
      school: function (a) { var G = new T.Group(); G.add(ground(.95, '#e8eed8'), rbox(1.34, .62, .72, W, .08), roof(1.5, .82, .36, a.c, .7), rbox(.34, .38, .34, W, .86), cone(.25, .3, a.c, 1.24, 4), cyl(.015, .015, .55, D, 1.4, 6), box(.26, .15, .015, '#ff7a59', 1.78, .13, 0));
        [-.44, -.2, .2, .44].forEach(function (x) { G.add(win(.15, .18, x, .42, .37)); }); G.add(box(.24, .34, .04, D, .08, 0, .37)); return G; },
      factory: function (a) { var G = new T.Group(); G.add(ground(.85, '#ece6d6'), rbox(1.12, .58, .7, a.c, .08), cyl(.12, .15, 1.1, W, .08, 12, .36, 0), roof(.62, .7, .26, W, .66));
        var tor = sh(new T.Mesh(new T.TorusGeometry(.2, .07, 8, 12), mat(D))); tor.position.set(-.25, .38, .38); G.add(tor); G.userData.gear = tor; G.add(win(.18, .16, .15, .38, .36)); G.userData.smoke = true; return G; },
      clock: function (a) { var G = new T.Group(); G.add(ground(.7, '#ebe4f7'), rbox(.56, 1.25, .56, W, .08), cone(.46, .52, a.c, 1.33, 4));
        var f = sh(new T.Mesh(new T.CylinderGeometry(.21, .21, .04, 28), mat(a.c))); f.rotation.x = Math.PI / 2; f.position.set(0, .98, .3); G.add(f);
        var hand = box(.03, .17, .02, D); hand.geometry.translate(0, -.0, 0); hand.position.set(0, 1.04, .33); G.add(hand); G.userData.hand = hand; G.add(win(.14, .2, 0, .5, .29)); return G; }
    };
    var hits = [], B = {};
    IDS.forEach(function (id, i) {
      var a = APPS[id], G = BUILD[a.kind](a);
      G.position.set(X(a.lon), 0, Z(a.lat)); G.rotation.y = -.35 + (i % 3) * .15; scene.add(G);
      var o = { id: id, a: a, G: G, wins: [], ms: [], hop: 0, born: 0 };
      G.traverse(function (m) { if (!m.isMesh) return; m.userData.id = id; hits.push(m); if (m.userData.win) o.wins.push(m.material); else if (m.material !== undefined) o.ms.push(m.material); });
      var pl = new T.PointLight(a.c, 0, 5, 1.6); pl.position.set(0, 1.5, .6); G.add(pl); o.light = pl;
      var halo = new T.Sprite(new T.SpriteMaterial({ map: glow, color: a.c, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending })); halo.scale.set(3, 3, 1); halo.position.y = 1; G.add(halo); o.halo = halo;
      var ring = new T.Mesh(new T.RingGeometry(.9, 1, 64), new T.MeshBasicMaterial({ color: a.c, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = .03; G.add(ring); o.ring = ring;
      if (G.userData.smoke) { o.puffs = []; for (var k = 0; k < 4; k++) { var p = new T.Mesh(new T.SphereGeometry(.09, 10, 8), new T.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: .8, roughness: 1 })); p.position.set(.36, 1.2, 0); G.add(p); o.puffs.push(p); } }
      B[id] = o;
    });
    /* c-ID beacon in Tashkent */
    var hub = new T.Group(); hub.position.set(X(HUB.lon), 0, Z(HUB.lat)); scene.add(hub);
    hub.add(ground(.7, '#f4e7e0'), cyl(.3, .38, .2, '#ffffff', .08, 24), cyl(.07, .11, 1.3, '#ffffff', .28, 16));
    var hubBall = ball(.22, '#ff7a59', 1.75); hubBall.material.emissive = new T.Color('#ff7a59'); hub.add(hubBall);
    var hubRing = new T.Mesh(new T.TorusGeometry(.42, .03, 10, 64), new T.MeshStandardMaterial({ color: '#7fe3ff', emissive: '#7fe3ff', emissiveIntensity: .5 })); hubRing.rotation.x = Math.PI / 2.3; hubRing.position.y = 1.75; hub.add(hubRing);
    var hubRing2 = hubRing.clone(); hubRing2.scale.setScalar(1.4); hubRing2.rotation.set(Math.PI / 2, .6, 0); hub.add(hubRing2);
    var card = new T.Mesh(new T.PlaneGeometry(1.6, 1), new T.MeshBasicMaterial({ map: cardTex(), transparent: true, side: T.DoubleSide })); card.position.y = 2.9; hub.add(card);
    var cardGlow = new T.Sprite(new T.SpriteMaterial({ map: glow, color: '#7fe3ff', transparent: true, opacity: .35, depthWrite: false, blending: T.AdditiveBlending })); cardGlow.scale.set(3.2, 3.2, 1); cardGlow.position.y = 2.9; hub.add(cardGlow);
    var hubRingG = new T.Mesh(new T.RingGeometry(.9, 1, 64), new T.MeshBasicMaterial({ color: '#7fe3ff', transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false })); hubRingG.rotation.x = -Math.PI / 2; hubRingG.position.y = .03; hub.add(hubRingG);
    hub.traverse(function (m) { if (m.isMesh) { m.userData.id = 'hub'; hits.push(m); } });

    /* arcs from c-ID to every app, with travelling sparks and paper planes */
    var arcs = [];
    function plane(c) { var G = new T.Group(), s = new T.Shape(); s.moveTo(0, .16); s.lineTo(.1, -.1); s.lineTo(0, -.04); s.lineTo(-.1, -.1); s.closePath();
      var m = new T.Mesh(new T.ShapeGeometry(s), new T.MeshBasicMaterial({ color: c, side: T.DoubleSide })); m.rotation.x = -Math.PI / 2; G.add(m); return G; }
    IDS.forEach(function (id, i) {
      var s = new T.Vector3(hub.position.x, 1.75, hub.position.z), e = B[id].G.position.clone().setY(1.2), mid = s.clone().lerp(e, .5), dist = s.distanceTo(e);
      mid.y = 1.8 + dist * .22;
      var curve = new T.QuadraticBezierCurve3(s, mid, e);
      var m = new T.MeshBasicMaterial({ color: '#2f8f83', transparent: true, opacity: .3, depthWrite: false });
      var tube = new T.Mesh(new T.TubeGeometry(curve, 96, .018, 6, false), m); scene.add(tube);
      var spark = new T.Sprite(new T.SpriteMaterial({ map: glow, color: APPS[id].c, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); spark.scale.set(.5, .5, 1); scene.add(spark);
      var pl = plane('#ffffff'); pl.scale.setScalar(1.6); pl.visible = false; scene.add(pl);
      arcs.push({ id: id, curve: curve, m: m, spark: spark, pl: pl, off: i / IDS.length, len: dist });
    });

    /* ---------- camera keys from the steps ---------- */
    var wide = true, VW = 0, VH = 0;
    var KEYS = steps.map(function (el) {
      var k = el.getAttribute('data-k'), n = +(el.getAttribute('data-night') || 0);
      return { k: k, night: n, el: el };
    });
    function key(i) {
      var s = KEYS[Math.max(0, Math.min(KEYS.length - 1, i))], k = s.k, a = APPS[k], o;
      var aspect = VW / Math.max(1, VH);
      var over = aspect > 1.5 ? 35 : aspect > 1.1 ? 40 : 50;
      if (a) o = { x: X(a.lon), z: Z(a.lat), d: 7.6, yaw: (IDS.indexOf(k) % 2 ? .32 : -.32), e: .74, card: 1, look: .55 };
      else if (k === 'hub' || k === 'cid1') o = { x: X(HUB.lon), z: Z(HUB.lat), d: k === 'cid1' ? 6.2 : 9.5, yaw: k === 'cid1' ? .45 : -.2, e: k === 'cid1' ? .55 : .82, card: 1, look: k === 'cid1' ? 1.6 : 0 };
      else if (k === 'cid2') o = { x: X(HUB.lon) - 2, z: Z(15), d: over * .95, yaw: 0, e: 1.0, card: 1 };
      else if (k === 'cid3') o = { x: X(HUB.lon), z: Z(HUB.lat), d: 14, yaw: -.5, e: .72, card: 1, look: .6 };
      else if (k === 'dusk') o = { x: X(40), z: Z(18), d: over * 1.02, yaw: .12, e: 1.02, card: 1 };
      else if (k === 'end') o = { x: X(20), z: Z(20), d: over * 1.05, yaw: -.08, e: .98, card: 0 };
      else o = wide ? { x: X(-6), z: Z(50), d: over * 1.2, yaw: 0, e: 1.02, card: 0 } : { x: X(20), z: Z(36), d: over * 1.05, yaw: 0, e: 1.05, card: 0 }; /* intro: the whole board, below the title */
      o.night = s.night; o.k = k; return o;
    }
    var tmpT = new T.Vector3(), tmpV = new T.Vector3();
    function camAt(p) {
      var i = Math.floor(p), f = p - i, A = key(i), Bk = key(i + 1);
      var t = f * f * f * (f * (f * 6 - 15) + 10); /* smootherstep */
      if (reduced()) t = f < .5 ? 0 : 1;
      var x = A.x + (Bk.x - A.x) * t, z = A.z + (Bk.z - A.z) * t;
      var dAB = Math.hypot(Bk.x - A.x, Bk.z - A.z);
      var d = A.d + (Bk.d - A.d) * t + (dAB > 2.5 ? Math.sin(Math.PI * t) * Math.min(26, dAB * .55) : 0);
      var yaw = A.yaw + (Bk.yaw - A.yaw) * t, e = A.e + (Bk.e - A.e) * t, cardW = A.card + (Bk.card - A.card) * t, look = (A.look || 0) + ((Bk.look || 0) - (A.look || 0)) * t;
      /* keep the subject clear of the text card: right of centre on wide screens, upper half on phones */
      var off = cardW * d;
      if (wide) { x -= Math.cos(yaw) * off * .2; z += Math.sin(yaw) * off * .2; }
      else { x += Math.sin(yaw) * off * .2; z += Math.cos(yaw) * off * .2; }
      if (settle > 0) { var sk = settle * settle * (3 - 2 * settle); d *= 1 + sk * .42; yaw += sk * .38; e = Math.min(1.25, e + sk * .1); }
      tmpT.set(x, look, z);
      cam.position.set(x + d * Math.cos(e) * Math.sin(yaw), look + d * Math.sin(e), z + d * Math.cos(e) * Math.cos(yaw));
      cam.lookAt(tmpT);
      return { night: A.night + (Bk.night - A.night) * t, active: f < .5 ? A.k : Bk.k, near: 1 - Math.abs(f - (f < .5 ? 0 : 1)) * 2 };
    }

    /* ---------- labels ---------- */
    var tagsEl = document.getElementById('om-tags');
    var tagList = ['hub'].concat(IDS).map(function (id) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'om-tag' + (id === 'hub' ? ' hub' : ''); b.tabIndex = -1; b.setAttribute('data-id', id);
      b.innerHTML = '<i style="background:' + (id === 'hub' ? '#ff7a59' : APPS[id].c) + '"></i>' + '<span>' + (id === 'hub' ? (window.Clive ? Clive.t('om.tag.hub', 'c-ID · Tashkent') : 'c-ID · Tashkent') : APPS[id].n) + '</span>';
      tagsEl.appendChild(b); return b;
    });
    function stepIndex(id) { for (var i = 0; i < KEYS.length; i++) if (KEYS[i].k === id) return i; return id === 'hub' ? 1 : -1; }
    function stepTop(i) { var el = KEYS[i].el, r = el.getBoundingClientRect(); return Math.max(0, window.scrollY + r.top + r.height / 2 - innerHeight / 2); }
    /* nearby steps glide; far ones cut: a quick fade, the camera is already there, then a short settle-in */
    var settle = 0, cutT = 0, lastActive = null, curNight = 0;
    function arrive(i, fade) {
      if (i < 0) return;
      clearTimeout(cutT);
      var land = function () {
        window.scrollTo({ top: stepTop(i), behavior: 'instant' });
        measure(); readScroll(); pNow = pGoal;
        var s0 = camAt(pNow); curNight = s0.night;
        IDS.forEach(function (id) { B[id].born = 1; });
        settle = reduced() ? 0 : 1; lastActive = null;
        requestAnimationFrame(function () { stage.classList.remove('om-cut'); });
      };
      if (fade && !reduced()) { stage.classList.add('om-cut'); cutT = setTimeout(land, 230); } else land();
    }
    function toStep(i) {
      if (i < 0) return;
      if (Math.abs(i - pNow) > 1.6) return arrive(i, true);
      window.scrollTo({ top: stepTop(i), behavior: reduced() ? 'auto' : 'smooth' });
    }
    function hashStep() { var h = decodeURIComponent((location.hash || '').slice(1)); if (!h) return -1; for (var i = 0; i < KEYS.length; i++) if (KEYS[i].el.id === h || KEYS[i].k === h) return i; return -1; }
    tagsEl.addEventListener('click', function (e) { var b = e.target.closest('.om-tag'); if (b) toStep(stepIndex(b.getAttribute('data-id'))); });
    var down = null;
    canvas.addEventListener('pointerdown', function (e) { down = { x: e.clientX, y: e.clientY }; });
    canvas.addEventListener('pointerup', function (e) {
      if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8) return; down = null;
      var r = canvas.getBoundingClientRect(), m = new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), ray = new T.Raycaster(); ray.setFromCamera(m, cam);
      var h = ray.intersectObjects(hits, false)[0]; if (h) toStep(stepIndex(h.object.userData.id));
    });
    canvas.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return; var r = canvas.getBoundingClientRect(), m = new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), ray = new T.Raycaster(); ray.setFromCamera(m, cam);
      canvas.style.cursor = ray.intersectObjects(hits, false).length ? 'pointer' : '';
    });

    /* "More" on a card opens its details; moving to another stop folds them away again */
    function fold(card, open) {
      card.classList.toggle('open', open); var b = card.querySelector('.om-more'); if (!b) return;
      b.setAttribute('aria-expanded', String(open)); var k = open ? 'om.less' : 'om.more'; b.firstChild.setAttribute('data-i18n', k); b.firstChild.textContent = Clive.t(k, open ? 'Less' : 'More');
    }
    story.addEventListener('click', function (e) { var b = e.target.closest('.om-more'); if (!b) return; var c = b.closest('.om-card'); fold(c, !c.classList.contains('open')); });
    /* progress rail */
    var rail = document.getElementById('om-rail');
    if (rail) {
      rail.innerHTML = KEYS.map(function (s, i) { var a = APPS[s.k]; return '<button type="button" data-i="' + i + '" aria-label="' + (a ? a.n : (s.el.getAttribute('data-label') || s.k)) + '" style="--c:' + (a ? a.c : '#7fe3ff') + '"></button>'; }).join('');
      rail.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) toStep(+b.getAttribute('data-i')); });
    }
    var railB = rail ? [].slice.call(rail.children) : [];

    /* ---------- scroll → story position ---------- */
    var centers = [], pGoal = 0, pNow = 0;
    function measure() { var sy = window.scrollY; centers = KEYS.map(function (s) { var r = s.el.getBoundingClientRect(); return sy + r.top + r.height / 2; }); }
    function readScroll() {
      var c = window.scrollY + innerHeight / 2;
      if (!centers.length) return;
      if (c <= centers[0]) { pGoal = 0; return; }
      for (var i = 0; i < centers.length - 1; i++) if (c < centers[i + 1]) { pGoal = i + (c - centers[i]) / (centers[i + 1] - centers[i]); return; }
      pGoal = centers.length - 1;
    }
    function size() {
      var r = stage.getBoundingClientRect(); VW = r.width; VH = r.height; wide = VW > 860;
      renderer.setSize(VW, VH, false); cam.aspect = VW / VH; cam.fov = wide ? 36 : 44; cam.updateProjectionMatrix(); measure(); readScroll();
    }
    new ResizeObserver(size).observe(stage); size(); pNow = pGoal;
    var deep = hashStep();
    if (deep >= 0) {
      if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
      stage.classList.add('om-cut'); arrive(deep, false);
      /* the browser may still jump to the anchor once fonts and images land: hold the step in place */
      window.addEventListener('load', function () { if (hashStep() === deep && Math.abs(window.scrollY - stepTop(deep)) > 4) { window.scrollTo({ top: stepTop(deep), behavior: 'instant' }); measure(); readScroll(); pNow = pGoal; } });
    }
    /* a typed or linked #app also makes the browser glide to the anchor on its own; hold the step until that glide is spent */
    var holdTop = -1, holdEnd = 0;
    window.addEventListener('scroll', function () { if (holdTop >= 0 && performance.now() < holdEnd && Math.abs(window.scrollY - holdTop) > 2) { window.scrollTo({ top: holdTop, behavior: 'instant' }); } }, { passive: true });
    ['wheel', 'touchstart', 'keydown'].forEach(function (ev) { window.addEventListener(ev, function () { holdTop = -1; }, { passive: true }); });
    window.addEventListener('hashchange', function () {
      var i = hashStep(); if (i < 0) return;
      arrive(i, true);
      setTimeout(function () { holdTop = stepTop(i); holdEnd = performance.now() + 1200; window.scrollTo({ top: holdTop, behavior: 'instant' }); measure(); readScroll(); pNow = pGoal; }, 240);
    });
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
      var h = a.getAttribute('href').slice(1); for (var i = 0; i < KEYS.length; i++) if (KEYS[i].el.id === h) { e.preventDefault(); history.replaceState(null, '', '#' + h); toStep(i); return; }
    });
    new ResizeObserver(function () { measure(); readScroll(); }).observe(story.querySelector('.om-steps'));
    window.addEventListener('scroll', readScroll, { passive: true });
    window.addEventListener('load', function () { measure(); readScroll(); });
    document.addEventListener('clive:lang', function () { tagList[0].lastChild.textContent = Clive.t('om.tag.hub', 'c-ID · Tashkent'); setTimeout(function () { measure(); readScroll(); }, 50); });

    /* ---------- loop ---------- */
    var vis = true, t0 = performance.now(), start = t0; curNight = curNight || 0;
    new IntersectionObserver(function (es) { vis = es[0].isIntersecting; }, { rootMargin: '100px' }).observe(stage);
    if (rail) new IntersectionObserver(function (es) { rail.classList.toggle('show', es[0].isIntersecting); }, { threshold: .02 }).observe(story.querySelector('.om-steps'));
    var dayFog = new T.Color('#e9dcc4'), nightFog = new T.Color('#0a1030'), c1 = new T.Color(), cDay = new T.Color('#2f8f83'), cNight = new T.Color('#7fe3ff');
    function nightAt(x) { var u = (x + MW / 2) / MW, e = U.uEdge.value; return Math.min(1, Math.max(0, (u - (e - .045)) / .09)); }
    story.classList.add('om-live');
    var perf = { n: 0, sum: 0, done: false };
    function frame(now) {
      requestAnimationFrame(frame); if (!vis) return;
      var rawDt = (now - t0) / 1000, dt = Math.min(.05, rawDt); t0 = now; var t = now / 1000, red = reduced();
      /* slow phones: after a short sample, drop to a lighter render so scrolling stays smooth */
      if (!document.hidden && rawDt < .5) { perf.n++; perf.sum += rawDt; }
      if (perf.n === 50 && !perf.done) { perf.done = true; if (perf.sum / perf.n > 1 / 38) { renderer.setPixelRatio(1); renderer.shadowMap.type = T.BasicShadowMap; renderer.shadowMap.needsUpdate = true; size(); } }
      pNow += (pGoal - pNow) * (red ? 1 : 1 - Math.exp(-dt * 6)); if (Math.abs(pGoal - pNow) < .0005) pNow = pGoal;
      if (settle > 0) settle = Math.max(0, settle - dt / 1.5);
      var st = camAt(pNow);
      curNight += (st.night - curNight) * (red ? 1 : 1 - Math.exp(-dt * 5));
      U.uEdge.value = 1.12 - curNight * 1.24; U.uTime.value = t;
      cloudList.forEach(function (cg) { var m = cg.userData.m, dc = cg.position.distanceTo(cam.position); m.color.set(curNight > .5 ? '#56608e' : '#ffffff'); var dxz = Math.hypot(cg.position.x - tmpT.x, cg.position.z - tmpT.z); m.opacity = (.92 - curNight * .5) * Math.min(1, Math.max(0, (dc - 4) / 5)) * Math.min(1, Math.max(0, (dxz - 2.5) / 3)); cg.visible = m.opacity > .02; });
      if (!red) cloudList.forEach(function (cg) { cg.position.x += cg.userData.v * dt; if (cg.position.x > MW / 2 + 1) cg.position.x = -MW / 2 - 1; cg.position.y += Math.sin(t + cg.userData.v * 40) * .0008; });
      hemi.intensity = 1.25 - curNight * .85; hemi.color.set(curNight > .5 ? '#9fb0ff' : '#fff4e6');
      sun.intensity = 1.7 * (1 - curNight) + .35 * curNight; sun.color.set(curNight > .5 ? '#9fb4ff' : '#fff1dc');
      sun.position.set(tmpT.x - 6 + curNight * 10, 14, tmpT.z + 6); sun.target.position.set(tmpT.x, 0, tmpT.z);
      c1.copy(dayFog).lerp(nightFog, curNight); scene.fog.color.copy(c1);
      stage.style.setProperty('--n', curNight.toFixed(3));
      if (st.active !== lastActive) {
        lastActive = st.active; if (B[st.active]) B[st.active].hop = 1;
        railB.forEach(function (b, i) { b.setAttribute('aria-current', KEYS[i].k === st.active ? 'step' : 'false'); });
        KEYS.forEach(function (s2) { s2.el.classList.toggle('cur', s2.k === st.active); var c = s2.el.querySelector('.om-card.open'); if (c && s2.k !== st.active) fold(c, false); });
        tagList.forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-id') === st.active || (st.active.indexOf('cid') === 0 && b.getAttribute('data-id') === 'hub') || (st.active === 'hub' && b.getAttribute('data-id') === 'hub')); });
      }
      var finale = /^cid|^end/.test(st.active) ? 1 : 0;
      IDS.forEach(function (id, i) {
        var o = B[id], G = o.G, n = nightAt(G.position.x), act = st.active === id;
        o.born = Math.min(1, o.born + dt / (red ? .001 : .7) * (now - start > 250 + i * 120 ? 1 : 0));
        var bs = red ? 1 : (o.born < 1 ? 1 - Math.pow(1 - o.born, 3) * Math.cos(o.born * 8) : 1);
        o.hop = Math.max(0, o.hop - dt * 1.1);
        var hopY = red ? 0 : Math.sin((1 - o.hop) * Math.PI * 3) * o.hop * .35;
        G.position.y = Math.max(0, hopY) + (act ? Math.sin(t * 2.4) * .04 + .04 : 0);
        G.scale.setScalar(Math.max(.001, bs) * (act ? 1.12 : 1));
        o.wins.forEach(function (m) { m.emissiveIntensity = n * 1.8 + (act ? .3 : 0); });
        o.ms.forEach(function (m) { if (m.emissive) { m.emissive.set(o.a.c); m.emissiveIntensity = n * .14 + (act ? .06 : 0); } });
        o.light.intensity = n * 3.2 * (act ? 1.6 : 1);
        o.halo.material.opacity = n * (act ? .55 : .3) + finale * .15;
        var rp = (t * .6 + i * .1) % 1; o.ring.material.opacity = (act ? .7 : 0) * (1 - rp); o.ring.scale.setScalar(.6 + rp * 1.6);
        U.uGI.value[i] = act ? 1 : finale * .5;
        if (G.userData.blink) { G.userData.blink.material.emissive.set(o.a.c); G.userData.blink.material.emissiveIntensity = (Math.sin(t * 4) > 0 ? 1 : .1); }
        if (G.userData.rings) G.userData.rings.forEach(function (r, k) { r.scale.setScalar(1 + .12 * Math.sin(t * 3 - k)); });
        if (G.userData.gear) G.userData.gear.rotation.z = t * 1.4;
        if (G.userData.hand) G.userData.hand.rotation.z = -t * .9;
        if (o.puffs && !red) o.puffs.forEach(function (p, k) { var q = (t * .35 + k / 4) % 1; p.position.set(.36 + q * .25, 1.2 + q * .9, -q * .1); p.scale.setScalar(.6 + q * 1.6); p.material.opacity = .75 * (1 - q); });
      });
      /* hub */
      var hubAct = st.active === 'hub' || st.active.indexOf('cid') === 0;
      hubRing.rotation.z = t * .8; hubRing2.rotation.z = -t * .5; hubBall.material.emissiveIntensity = .25 + curNight * .7 + (hubAct ? .4 : 0);
      card.rotation.y = red ? .3 : Math.sin(t * .6) * .5 + .2; card.position.y = 2.9 + Math.sin(t * 1.3) * .08;
      var cs = st.active === 'cid1' ? 1.25 : hubAct ? 1 : .7; card.scale.lerp(tmpV.set(cs, cs, cs), 1 - Math.exp(-dt * 4)); cardGlow.material.opacity = .2 + (hubAct ? .35 : 0) * (.5 + curNight);
      var hp = (t * .55) % 1; hubRingG.material.opacity = (hubAct || finale ? .8 : .25) * (1 - hp); hubRingG.scale.setScalar(.6 + hp * 2.2);
      /* arcs */
      c1.copy(cDay).lerp(cNight, curNight);
      arcs.forEach(function (r) {
        var on = st.active === r.id, all = finale || st.active === 'hub';
        r.m.color.copy(c1); r.m.opacity = .22 + curNight * .25 + (on ? .45 : 0) + (all ? .3 : 0);
        var speed = all ? .32 : .16, k = red ? .5 : (t * speed / Math.max(.6, r.len / 10) + r.off) % 1;
        r.curve.getPoint(k, r.spark.position); r.spark.scale.setScalar((on || all ? .7 : .4) * (.8 + .2 * Math.sin(t * 6 + r.off * 9)));
        r.spark.material.opacity = .5 + curNight * .5;
        r.pl.visible = finale && !red;
        if (r.pl.visible) { var kp = (t * .18 + r.off) % 1; r.curve.getPoint(kp, r.pl.position); r.curve.getPoint(Math.min(1, kp + .01), tmpV); r.pl.lookAt(tmpV); r.pl.children[0].material.color.set(APPS[r.id].c); }
      });
      renderer.render(scene, cam);
      /* labels follow their buildings */
      tagList.forEach(function (el, i) {
        var obj = i === 0 ? hub : B[IDS[i - 1]].G, h = i === 0 ? 3.7 : 2.1;
        tmpV.copy(obj.position); tmpV.y += h * (i === 0 ? card.scale.y : obj.scale.y); tmpV.project(cam);
        var onS = tmpV.z < 1 && Math.abs(tmpV.x) < 1.05 && Math.abs(tmpV.y) < 1.05;
        var far = cam.position.y > (wide ? 27 : 31) && !el.classList.contains('on') && i > 0;
        el.style.opacity = onS && !far ? 1 : 0; el.style.pointerEvents = onS && !far ? 'auto' : 'none';
        el.style.transform = 'translate(' + ((tmpV.x * .5 + .5) * VW).toFixed(1) + 'px,' + ((-tmpV.y * .5 + .5) * VH).toFixed(1) + 'px) translate(-50%,-100%)';
        if (i > 0) el.classList.toggle('lit', nightAt(B[IDS[i - 1]].G.position.x) > .5);
      });
    }
    requestAnimationFrame(frame);
    /* for automated screenshots: jump straight to the scroll position */
    window.__omSnap = function () { readScroll(); pNow = pGoal; curNight = camAt(pNow).night; };
  }

  if (window.Clive && Clive.booted) go(); else document.addEventListener('clive:ready', go);
})();
