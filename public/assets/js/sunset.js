/* Home hero: one evening in Tashkent. The page scroll sets the time (--p from 0 to 1): the sun goes down behind
   the city, the sky runs through golden hour, sunset and blue hour into night, the windows light up and the nine
   apps appear as signs on the rooftops.
   With WebGL the whole scene is rendered: a sky lit by the sun's position, lit clouds, the moon and stars, and the
   skyline in three hazy layers (Chimgan in the distance, the TV tower, Nest One and Hazrati Imam, then the houses).
   Without WebGL the older drawn scene is used. The skyline is built for the real width of the screen. */
(function () {
  'use strict';
  var APPS = [
    ['class', 'ClivEdu Class', '#4fd1c5'], ['gap', 'Gap', '#ff8fa3'], ['ustaxona', 'Ustaxona', '#ffa94d'],
    ['sprachwerk', 'Sprachwerk', '#f5c04a'], ['vaqt', 'Vaqt', '#5ed39a'], ['hisob', 'Hisob', '#ffb347'],
    ['shaxmat', 'Shaxmat', '#e7c07d'], ['clivo', 'Clivo', '#7c95ff'], ['reja', 'Reja', '#a985ff']];

  /* ---------- shader ---------- */
  var VS = '#version 300 es\nin vec2 a;out vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
  var FS = [
    '#version 300 es', 'precision highp float;', 'in vec2 v;out vec4 o;',
    'uniform vec2 uRes;uniform float uT,uCity,uAsp,uN,uGold,uSet,uBlue,uDay;uniform vec2 uSun,uMoon;',
    'uniform sampler2D uFar,uMid,uNear;uniform vec4 uL[6];uniform float uLn;',
    'float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
    'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}',
    'float fbm(vec2 p){float s=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<5;i++){s+=a*vn(p);p=m*p;a*=.5;}return s;}',
    /* screen -> direction: azimuth across, elevation up; the horizon sits at the top of the far skyline */
    'const float FY=.95;',
    'vec2 dirOf(vec2 uv){float hy=uCity*.42;return vec2((uv.x-.5)*FY*uAsp,(uv.y-hy)*FY);}',
    'vec3 sky(vec2 d,out vec3 hor){',
    ' float e=d.y;',
    ' vec3 Zd=vec3(.06,.24,.66),Hd=vec3(.55,.74,.93);',
    ' vec3 Zg=vec3(.2,.31,.6),Hg=vec3(.98,.76,.5);',
    ' vec3 Zs=vec3(.13,.17,.42),Hs=vec3(1.,.46,.2);',
    ' vec3 Zb=vec3(.035,.06,.18),Hb=vec3(.3,.26,.46);',
    ' vec3 Zn=vec3(.006,.01,.03),Hn=vec3(.045,.06,.12);',
    ' vec3 Z=Zd*uDay+Zg*uGold+Zs*uSet+Zb*uBlue+Zn*uN, H=Hd*uDay+Hg*uGold+Hs*uSet+Hb*uBlue+Hn*uN;',
    ' hor=H;',
    ' float t=pow(clamp(e/1.1,0.,1.),.42);vec3 c=mix(H,Z,t);',
    ' float az=d.x-uSun.x;float cs=exp(-(az*az*1.6+(e-uSun.y)*(e-uSun.y)*6.));',
    /* glow around the sun, stretched along the horizon when it is low */
    ' float g=exp(-(az*az*2.5+(e-uSun.y)*(e-uSun.y)*9.));',
    ' vec3 gc=vec3(1.,.93,.8)*.32*uDay+vec3(1.,.7,.38)*.6*uGold+vec3(1.,.42,.16)*.95*uSet+vec3(.85,.35,.3)*.35*uBlue;',
    ' c+=gc*g;',
    ' float band=exp(-max(e,0.)*9.)*exp(-az*az*.9);c+=vec3(1.,.38,.14)*band*uSet*.55+vec3(.9,.42,.3)*band*uBlue*.3+vec3(1.,.72,.4)*band*uGold*.25;',
    /* belt of Venus opposite the sun at blue hour */
    ' c+=vec3(.45,.26,.42)*exp(-pow((e-.07)*9.,2.))*(uBlue+uSet*.5)*.35*(1.-cs);',
    /* city light at night */
    ' c+=vec3(.32,.17,.08)*exp(-max(e,0.)*10.)*uN*.55;',
    ' return c;}',
    'void main(){',
    ' vec2 uv=v;vec2 d=dirOf(uv);vec3 H;vec3 c=sky(d,H);',
    ' float e=d.y;',
    /* stars */
    ' if(uN>.01&&e>.02){vec2 g=uv*vec2(uAsp,1.)*170.;vec2 ci=floor(g);float r=h1(ci);if(r>.982){vec2 f=fract(g)-.5-vec2(h1(ci+3.)-.5,h1(ci+7.)-.5)*.6;float s=exp(-dot(f,f)*90.)*(r-.982)*55.;s*=.75+.25*sin(uT*(1.5+r*3.)+r*90.);c+=vec3(.9,.94,1.)*s*uN*smoothstep(.02,.25,e);}}',
    /* moon */
    ' {vec2 m=d-uMoon;float md=length(m*vec2(1.,1.));float R=.028;',
    '  if(md<R){float l=sqrt(1.-md*md/(R*R));float mar=fbm(m*90.+7.)*.45;vec3 mc=vec3(.95,.94,.9)*(.55+.45*l)*(1.-mar*.55);c=mix(c,mc*mix(.6,1.,uN),smoothstep(R,R-.002,md)*smoothstep(-.01,.03,uMoon.y));}',
    '  c+=vec3(.75,.8,.95)*exp(-md*md*600.)*.25*uN*smoothstep(-.01,.05,uMoon.y);}',
    /* sun disc */
    ' {vec2 s=d-uSun;float sd=length(s);float R=.03;float l=sqrt(max(0.,1.-sd*sd/(R*R)));vec3 sc=mix(vec3(1.,.42,.15),vec3(1.,.97,.9),smoothstep(-.02,.25,uSun.y))*(.75+.25*l)*2.2;c=mix(c,sc,smoothstep(R,R-.003,sd)*(1.-uN));',
    '  c+=vec3(1.,.8,.5)*exp(-sd*sd*900.)*.6*(1.-uN)+vec3(1.,.95,.85)*exp(-sd*sd*120.)*.35*uDay;}',
    /* clouds: a deck seen in perspective, lit from the sun */
    ' if(e>.005){float t=1./(e+.035);vec2 p=vec2(d.x*t*.55,t*.9)+vec2(uT*.012,0.);',
    '  float n=fbm(p*.9+vec2(3.,1.));float n2=fbm(p*.9+vec2(3.,1.)+vec2(-(uSun.x-d.x),.25)*.12);',
    '  float cov=smoothstep(.56,.8,n)*smoothstep(.005,.09,e)*(1.-smoothstep(.55,1.2,e));',
    '  float wisp=smoothstep(.62,.92,fbm(vec2(d.x*2.2,e*9.)+vec2(uT*.01,0.)))*smoothstep(.12,.3,e)*.35;cov=max(cov,wisp*(1.-uN*.4));',
    '  float lit=clamp((n-n2)*5.+.55,0.,1.);',
    '  vec3 sunC=vec3(1.)*uDay+vec3(1.,.82,.6)*uGold+vec3(1.,.5,.32)*uSet+vec3(.55,.32,.4)*uBlue+vec3(.06,.06,.08)*uN;',
    '  vec3 shC=H*.55*(uDay+uGold)+vec3(.35,.2,.3)*uSet+vec3(.08,.08,.16)*uBlue+vec3(.03,.03,.05)*uN;',
    '  float near=exp(-pow((d.x-uSun.x)*1.6,2.)-pow((e-uSun.y)*3.,2.));',
    '  vec3 cc=mix(shC,sunC,lit)+sunC*near*.6*(1.-cov)*(uGold+uSet);',
    '  cc+=vec3(.22,.11,.05)*uN*exp(-e*6.);',
    '  c=mix(c,cc,cov*.92);}',
    /* Chimgan in the far distance */
    ' {float ridge=.012+fbm(vec2(d.x*2.4+11.,1.))*.05-.012;if(e<ridge&&e>-.2){vec3 mc=mix(H,vec3(.25,.3,.45)*(uDay+uGold)+vec3(.35,.2,.3)*uSet+vec3(.08,.08,.16)*uBlue+vec3(.02,.025,.05)*uN,.35);c=mix(c,mc,smoothstep(ridge,ridge-.002,e));}}',
    /* skyline: far, mid, near */
    ' vec2 tc=vec2(uv.x,uv.y/uCity);',
    ' if(tc.y<1.){',
    '  vec3 amb=mix(H,vec3(.5,.56,.66),.5)*(uDay+uGold*.8)+vec3(.3,.2,.22)*uSet+vec3(.07,.07,.12)*uBlue+vec3(.012,.014,.024)*uN;',
    '  for(int k=0;k<3;k++){',
    '   vec4 s=k==0?texture(uFar,tc):k==1?texture(uMid,tc):texture(uNear,tc);',
    '   if(s.r<.004)continue;',
    '   float haze=(k==0?.58:k==1?.32:.08)*(1.-uDay*.35);',
    '   float tone=s.b;float w=s.g;',
    '   vec3 fac=amb*(.5+.6*tone)*vec3(.95,.97,1.);fac=mix(fac,fac*mix(vec3(.78,.86,1.05),vec3(1.12,1.,.86),tone),uDay+uGold);',
    '   fac+=vec3(1.,.6,.3)*uSet*.25*tone*tone+vec3(1.,.8,.55)*uGold*.18*tone;',
    '   fac+=vec3(.09,.05,.025)*uN*(1.-tc.y)*(1.2-float(k)*.3);',
    '   vec3 col=fac;',
    '   if(w>.02){',
    '    float r=fract(tone*7.31);',
    '    vec3 dayW=mix(H,vec3(.32,.4,.52),.45)*(.75+.5*r)*(1.-uN);',
    '    float on=step(r,clamp(uN*.85-.08+uBlue*.3,0.,.62));',
    '    vec3 hue=r<.55?vec3(1.,.74,.42):r<.8?vec3(1.,.88,.66):r<.93?vec3(.72,.84,1.):vec3(.55,.75,1.);',
    '    vec3 nightW=mix(vec3(.02,.025,.045),hue*(.55+.75*fract(r*13.)),on);',
    '    col=mix(col,mix(dayW,nightW,clamp(uN+uBlue*.6,0.,1.)),w*(k==0?.55:.95));',
    '   }',
    '   col=mix(col,H*(1.-uN*.5)+vec3(.12,.06,.03)*uN,haze*(1.-uN*.55));',
    '   c=mix(c,col,s.r);',
    '  }',
    '  float glow=textureLod(uNear,tc,3.5).g*.8+textureLod(uMid,tc,3.5).g*.5;c+=vec3(1.,.68,.35)*glow*uN*.22;',
    ' }',
    /* aviation lights */
    ' for(int i=0;i<6;i++){if(float(i)>=uLn)break;vec4 L=uL[i];vec2 q=(uv-L.xy)*vec2(uAsp,1.)*uRes.y;float bl=step(.5,fract(uT*.55+L.z));c+=vec3(1.,.12,.08)*(exp(-dot(q,q)*.35)*2.+exp(-dot(q,q)*.008)*.35)*bl*clamp(uN*1.4+uBlue,0.,1.);}',
    /* tone, vignette, grain */
    ' c=mix(c,.78+(1.-exp(-(c-.78)*2.6))*.22,step(.78,c));',
    ' vec2 vq=uv-.5;c*=1.-dot(vq,vq)*.35;',
    ' c+=(h1(uv*uRes+fract(uT)*91.)-.5)*.018;',
    ' o=vec4(pow(c,vec3(.98)),1.);}'
  ].join('\n');

  /* ---------- skyline layers, drawn into data textures: R = building, G = window, B = shade / window seed ---------- */
  function rng(seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  function layer(W, H, k, kind, rnd) {
    var c = document.createElement('canvas'); c.width = Math.round(W * k); c.height = Math.round(H * k);
    var x = c.getContext('2d'); x.scale(k, k); x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
    var u = Math.max(.6, Math.min(1.15, W / 1200)), tops = [], lights = [], narrow = W < 700;
    function body(bx, by, bw, bh) {
      var g = x.createLinearGradient(bx, 0, bx + bw, 0);
      g.addColorStop(0, 'rgb(255,0,' + Math.round(70 + rnd() * 40) + ')'); g.addColorStop(1, 'rgb(255,0,' + Math.round(190 + rnd() * 60) + ')');
      x.fillStyle = g; x.fillRect(bx, by, bw, bh);
    }
    function win(wx, wy, ww, wh) { x.fillStyle = 'rgb(255,255,' + Math.floor(rnd() * 255) + ')'; x.fillRect(wx, wy, ww, wh); }
    function grid(bx, by, bw, bh, ww, wh, gx, gy, p) {
      for (var wy = by + gy * .8; wy < H - gy * .4; wy += gy) for (var wx = bx + gx * .55; wx < bx + bw - ww - gx * .3; wx += gx) if (rnd() < p) win(wx, wy, ww, wh);
    }
    function strips(bx, by, bw, bh, s) { for (var wy = by + s; wy < H - 4; wy += s) { x.fillStyle = 'rgb(255,255,' + Math.floor(rnd() * 255) + ')'; for (var wx = bx + 3; wx < bx + bw - 4; wx += 7 * u) { if (rnd() < .7) { x.fillStyle = 'rgb(255,255,' + Math.floor(rnd() * 255) + ')'; x.fillRect(wx, wy, 5 * u, s * .48); } } } }
    var xx = -20;
    if (kind === 'far') {
      while (xx < W + 20) {
        var w = (30 + rnd() * 60) * u, h = H * (.28 + rnd() * .32), y = H - h; body(xx, y, w, h);
        grid(xx, y, w, h, 2.2 * u, 2.6 * u, 6 * u, 7 * u, .5); xx += w + rnd() * 6 * u;
      }
      /* Nest One: the tall glass tower with the slanted crown */
      var nx = W * (narrow ? .58 : .52), nw = Math.max(16, 34 * u), nh = H * .93;
      x.fillStyle = 'rgb(255,0,200)'; x.beginPath(); x.moveTo(nx, H); x.lineTo(nx, H - nh + nw * .9); x.lineTo(nx + nw, H - nh); x.lineTo(nx + nw, H); x.fill();
      strips(nx, H - nh + nw, nw, nh, 5 * u); lights.push([nx + nw * .9, H - nh - 2]);
    }
    if (kind === 'mid') {
      while (xx < W + 20) {
        var w2 = (44 + rnd() * 70) * u, h2 = H * (.22 + rnd() * .3), y2 = H - h2; body(xx, y2, w2, h2);
        if (rnd() < .5) grid(xx, y2, w2, h2, 3 * u, 3.6 * u, 8 * u, 9 * u, .55); else strips(xx, y2, w2, h2, 7 * u);
        xx += w2 + rnd() * 10 * u;
      }
      /* Tashkent TV tower: three legs, a shaft, two pods and the mast */
      var tx = W * (narrow ? .14 : .2), th = H * .98, sw = Math.max(4, 7 * u);
      x.fillStyle = 'rgb(255,0,150)';
      x.beginPath(); x.moveTo(tx - 46 * u, H); x.lineTo(tx - sw / 2, H - th * .3); x.lineTo(tx + sw / 2, H - th * .3); x.lineTo(tx + 46 * u, H); x.lineTo(tx + 30 * u, H); x.lineTo(tx, H - th * .2); x.lineTo(tx - 30 * u, H); x.fill();
      x.fillRect(tx - sw / 2, H - th * .82, sw, th * .55);
      x.beginPath(); x.ellipse(tx, H - th * .6, 26 * u, 9 * u, 0, 0, 7); x.fill();
      x.fillRect(tx - 18 * u, H - th * .6, 36 * u, 6 * u);
      x.beginPath(); x.ellipse(tx, H - th * .72, 15 * u, 5 * u, 0, 0, 7); x.fill();
      x.fillRect(tx - 1.5, H - th, 3, th * .2);
      for (var ty = H - th * .62; ty < H - th * .58; ty += 3 * u) for (var tw = tx - 22 * u; tw < tx + 22 * u; tw += 4 * u) if (rnd() < .8) win(tw, ty, 2.5 * u, 2 * u);
      lights.push([tx, H - th], [tx, H - th * .62]);
      /* Hazrati Imam: a dome on its drum between two minarets */
      var mx = W * (narrow ? .8 : .78), dr = 30 * u, base = H - H * .16;
      x.fillStyle = 'rgb(255,0,120)'; x.fillRect(mx - dr * 2.2, base, dr * 4.4, H - base);
      x.fillRect(mx - dr * .95, base - dr * .5, dr * 1.9, dr * .5);
      x.beginPath(); x.ellipse(mx, base - dr * .5, dr, dr * 1.05, 0, Math.PI, 0); x.fill();
      x.fillRect(mx - 1.5, base - dr * 1.85, 3, dr * .35);
      [-1, 1].forEach(function (sd) {
        var px = mx + sd * dr * 2.6, mw = 9 * u, mh = H * .52;
        x.fillRect(px - mw / 2, H - mh, mw, mh); x.fillRect(px - mw * .8, H - mh * .8, mw * 1.6, 3 * u);
        x.beginPath(); x.ellipse(px, H - mh, mw * .62, mw * .9, 0, Math.PI, 0); x.fill();
      });
      for (var ar = mx - dr * 1.9; ar < mx + dr * 1.9; ar += 9 * u) win(ar, base + 6 * u, 4 * u, 8 * u);
    }
    if (kind === 'near') {
      while (xx < W + 20) {
        var t = rnd(), w3, h3;
        if (t < .45) { w3 = (70 + rnd() * 70) * u; h3 = H * (narrow ? .2 + rnd() * .2 : .22 + rnd() * .24); }       // panel blocks
        else if (t < .75) { w3 = (40 + rnd() * 36) * u; h3 = H * (narrow ? .3 + rnd() * .2 : .36 + rnd() * .22); }    // towers
        else { w3 = (40 + rnd() * 50) * u; h3 = H * (.1 + rnd() * .1); }                                                // low houses
        var y3 = H - h3; body(xx, y3, w3, h3);
        if (t < .45) {
          grid(xx, y3, w3, h3, 5 * u, 6.5 * u, 10 * u, 12 * u, .62);
          x.fillStyle = 'rgb(255,0,40)'; for (var by = y3 + 18 * u; by < H; by += 24 * u) x.fillRect(xx + w3 * .1, by, w3 * .8, 1.5 * u);
        } else if (t < .75) {
          strips(xx, y3, w3, h3, 9 * u);
          if (rnd() < .5) { x.fillStyle = 'rgb(255,0,140)'; x.fillRect(xx + w3 * .2, y3 - 10 * u, w3 * .6, 10 * u); }
        } else grid(xx, y3, w3, h3, 6 * u, 7 * u, 13 * u, 14 * u, .5);
        if (rnd() < .35) { x.fillStyle = 'rgb(255,0,120)'; x.fillRect(xx + w3 * (.2 + rnd() * .5), y3 - 7 * u, 9 * u, 7 * u); }
        if (rnd() < .3) { x.fillStyle = 'rgb(255,0,120)'; x.fillRect(xx + w3 * (.3 + rnd() * .4), y3 - 22 * u, 1.5, 22 * u); }
        if (t >= .45 && t < .75 && h3 > H * .42) lights.push([xx + w3 / 2, y3 - 3]);
        tops.push({ x: xx + w3 / 2, y: y3, w: w3 }); xx += w3 + (2 + rnd() * 5) * u;
      }
      /* trees along the street */
      x.fillStyle = 'rgb(255,0,30)';
      for (var tr = 0; tr < W; tr += (16 + rnd() * 26) * u) { x.beginPath(); x.ellipse(tr, H - 6 * u, (8 + rnd() * 9) * u, (8 + rnd() * 10) * u, 0, 0, 7); x.fill(); }
    }
    return { c: c, tops: tops, lights: lights };
  }

  function go() {
    var run = document.getElementById('sun-run'), scene = document.getElementById('sun-scene');
    if (!run || !scene) return;
    var root = document.documentElement, reduced = function () { return root.getAttribute('data-motion') === 'reduced'; };
    var svg = document.getElementById('sun-city'), signs = document.getElementById('sun-signs'), stars = document.getElementById('sun-stars'), time = document.getElementById('sun-time');
    var lastW = 0, geo = null, p = 0, goal = 0, signsOn = false, running = false;

    /* ---------- WebGL ---------- */
    var cv = document.createElement('canvas'), gl = null, prog, U = {}, tex = [], lights = [], vis = true, cityFrac = .46, qual = 1;
    cv.className = 'sun-gl'; cv.setAttribute('aria-hidden', 'true');
    try { gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }); } catch (e) { gl = null; }
    if (gl) {
      var sh = function (t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(o)); return null; } return o; };
      var vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS);
      if (vs && fs) {
        prog = gl.createProgram(); gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) gl = null;
      } else gl = null;
    }
    if (!gl) scene.classList.add('nogl');
    if (gl) {
      gl.useProgram(prog);
      var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      var al = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
      'uRes uT uCity uAsp uN uGold uSet uBlue uDay uSun uMoon uFar uMid uNear uL uLn'.split(' ').forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });
      [0, 1, 2].forEach(function (i) { tex[i] = gl.createTexture(); });
      gl.uniform1i(U.uFar, 0); gl.uniform1i(U.uMid, 1); gl.uniform1i(U.uNear, 2);
      scene.querySelector('.sun-sky').appendChild(cv);
      scene.classList.add('gl');
      cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); scene.classList.remove('gl'); scene.classList.add('nogl'); gl = null; lastW = 0; city(); drawStars(); });
      new IntersectionObserver(function (es) { vis = es[0].isIntersecting; if (vis) loop(); }).observe(scene);
    }
    function upload(i, c) {
      gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[i]);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    }

    function city() {
      var W = Math.round(scene.clientWidth), SH = Math.round(scene.clientHeight); if (!W || !SH) return;
      if (Math.abs(W - lastW) < 2 && geo && Math.abs(SH - geo.SH) < 80) return; lastW = W;
      var narrow = W < 700; cityFrac = narrow ? .44 : .46;
      var H = Math.round(SH * cityFrac);
      if (gl) {
        var dpr = Math.min(window.devicePixelRatio || 1, 2), k = Math.min(2, dpr);
        var r = rng(7), far = layer(W, H, k, 'far', r), mid = layer(W, H, k, 'mid', r), near = layer(W, H, k, 'near', r);
        upload(0, far.c); upload(1, mid.c); upload(2, near.c);
        lights = far.lights.concat(mid.lights, near.lights).slice(0, 6).map(function (l, i) { return [l[0] / W, (H - l[1]) / SH, i * .37]; });
        geo = { W: W, H: H, SH: SH, tops: near.tops };
        sizeGL();
      } else {
        svg.style.height = (cityFrac * 100) + '%';
        svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
        var rnd = rng(7), u = Math.max(.62, Math.min(1, W / 1200)), out = [], wins = [], tops = [], x = -10;
        while (x < W + 10) {
          var w = (54 + rnd() * 84) * u, h = H * (narrow ? .22 + rnd() * .4 : .28 + rnd() * .5), y = H - h;
          out.push('<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" fill="url(#sbg)"/>');
          for (var wy = y + 14 * u; wy < H - 12; wy += 24 * u) for (var wx = x + 9 * u; wx < x + w - 14 * u; wx += 18 * u)
            if (rnd() < .58) wins.push('<rect class="w' + (rnd() < .33 ? ' a' : '') + '" x="' + wx.toFixed(1) + '" y="' + wy.toFixed(1) + '" width="' + (9 * u).toFixed(1) + '" height="' + (13 * u).toFixed(1) + '" rx="1.5" style="--d:' + rnd().toFixed(3) + '"/>');
          tops.push({ x: x + w / 2, y: y, w: w }); x += w + 4 * u;
        }
        svg.innerHTML = '<defs><linearGradient id="sbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#26355f"/><stop offset="1" stop-color="#111a36"/></linearGradient></defs>' + out.join('') + '<g>' + wins.join('') + '</g>';
        geo = { W: W, H: H, SH: SH, tops: tops };
      }
      signs.style.height = (cityFrac * 100) + '%';
      place(); draw(performance.now());
    }
    function sizeGL() {
      if (!gl) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5) * qual;
      cv.width = Math.round(scene.clientWidth * dpr); cv.height = Math.round(scene.clientHeight * dpr);
      gl.viewport(0, 0, cv.width, cv.height);
    }
    function roofAt(x) { var y = geo.H; geo.tops.forEach(function (t) { if (Math.abs(t.x - x) <= t.w / 2 + 2) y = Math.min(y, t.y); }); return y; }

    /* the apps stand on the rooftops. Each sign tries its own spot first, then nearby roofs and other stem heights,
       and takes the first spot that clears the buttons, the text and the other signs. */
    function place() {
      if (!geo) return;
      var W = geo.W, H = geo.H, narrow = W < 700;
      signs.innerHTML = APPS.map(function (a, i) { return '<a href="ecosystem.html#' + a[0] + '" style="left:0;bottom:0;--c:' + a[2] + ';--dl:' + (i * .06).toFixed(2) + 's" tabindex="' + (signsOn ? 0 : -1) + '"><i></i>' + a[1] + '</a>'; }).join('');
      var box = signs.getBoundingClientRect(), pad = 8, obs = [];
      ['.sun-txt .ctas .btn', '.sun-txt .when', '.sun-night .h', '.sun-night p:not(.h)', '.sun-end', '.sun-time'].forEach(function (q) {
        [].forEach.call(scene.querySelectorAll(q), function (el) {
          var r = el.getBoundingClientRect(); if (!r.width) return;
          obs.push({ l: r.left - box.left - pad, r: r.right - box.left + pad, t: r.top - box.top - pad, b: r.bottom - box.top + pad });
        });
      });
      var lv = narrow ? [10, 34, 58, 82, 106, 130] : [16, 44, 72, 100, 128], placed = [], stemsUsed = [];
      function hit(r) { for (var k = 0; k < obs.length; k++) { var o = obs[k]; if (r.l < o.r && r.r > o.l && r.t < o.b && r.b > o.t) return true; } return false; }
      [].forEach.call(signs.children, function (el, i) {
        var w = el.offsetWidth, h = el.offsetHeight + 6, half = w / 2 + 6;
        var home = narrow ? ((i % 3) + .5) / 3 * W + (Math.floor(i / 3) - 1) * W * .1 : (i + .5) / APPS.length * W;
        var pref = narrow ? Math.floor(i / 3) : i % 3, stems = [lv[pref]].concat(lv.filter(function (_, j) { return j !== pref; }));
        var best = null, X2 = function (p, q) { return p.l < q.r && p.r > q.l && p.t < q.b && p.b > q.t; };
        for (var d = 0; d <= .4 && !(best && best.score === 0); d += .02) {
          var xs = d ? [home + d * W, home - d * W] : [home];
          for (var xi = 0; xi < xs.length; xi++) {
            var x = Math.max(half, Math.min(W - half, xs[xi])), roof = roofAt(x);
            for (var si = 0; si < stems.length; si++) {
              var bot = roof - stems[si], r = { l: x - w / 2 - 4, r: x + w / 2 + 4, t: bot - h, b: bot }, st = { l: x - 3, r: x + 3, t: bot, b: roof };
              if (r.t < 0) continue;
              var score = (hit(r) ? 100 : 0) + placed.filter(function (q) { return X2(r, q); }).length * 40 +
                placed.filter(function (q) { return X2(st, q); }).length * 3 + stemsUsed.filter(function (q) { return X2(r, q); }).length * 3 + d * 4 + si * .5;
              if (!best || score < best.score) best = { x: x, roof: roof, stem: stems[si], r: r, st: st, score: score };
            }
          }
          if (best && best.score < 3) break;
        }
        placed.push(best.r); if (best.st) stemsUsed.push(best.st);
        el.style.left = (best.x / W * 100).toFixed(2) + '%';
        el.style.bottom = (H - best.roof).toFixed(0) + 'px';
        el.style.setProperty('--stem', best.stem + 'px');
      });
    }
    function drawStars() {
      if (gl) return;
      var c = stars, w = c.clientWidth, h = c.clientHeight; if (!w) return; var d = Math.min(2, window.devicePixelRatio || 1);
      c.width = w * d; c.height = h * d; var x = c.getContext('2d'); x.scale(d, d); var r = rng(3);
      for (var i = 0; i < Math.round(w * h / 4200); i++) { x.fillStyle = 'rgba(255,255,255,' + (.3 + r() * .7) + ')'; x.beginPath(); x.arc(r() * w, r() * h * .6, r() * 1.3 + .3, 0, 7); x.fill(); }
    }

    /* time of day from the scroll: the sun drops from mid-afternoon height to well below the horizon */
    function sm(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
    var fr = { n: 0, sum: 0, done: false }, lastT = 0;
    function draw(now) {
      if (!gl || !geo) return;
      var W = scene.clientWidth, SH = scene.clientHeight, asp = W / SH;
      var el = .5 - 0.76 * sm(0, .8, p);                       /* sun elevation, radians-ish */
      var day = sm(.14, .3, el), gold = sm(.02, .14, el) * (1 - day), set = sm(-.07, .0, el) * (1 - sm(.06, .16, el)), blue = sm(-.2, -.08, el) * (1 - sm(-.04, .02, el)), n = 1 - sm(-.24, -.12, el);
      var tot = day + gold + set + blue + n; day /= tot; gold /= tot; set /= tot; blue /= tot; n /= tot;
      var sunX = (W < 700 ? .74 : .66) - .5;
      gl.uniform2f(U.uRes, cv.width, cv.height); gl.uniform1f(U.uT, reduced() ? 0 : now / 1000); gl.uniform1f(U.uCity, cityFrac); gl.uniform1f(U.uAsp, asp);
      gl.uniform1f(U.uN, n); gl.uniform1f(U.uGold, gold); gl.uniform1f(U.uSet, set); gl.uniform1f(U.uBlue, blue); gl.uniform1f(U.uDay, day);
      gl.uniform2f(U.uSun, sunX * .95 * asp, el);
      gl.uniform2f(U.uMoon, (W < 700 ? .3 : .38) * .95 * asp, -.06 + (W < 700 ? .62 : .5) * sm(.42, 1, p));
      var L = new Float32Array(24); lights.forEach(function (l, i) { L[i * 4] = l[0]; L[i * 4 + 1] = l[1]; L[i * 4 + 2] = l[2]; });
      gl.uniform4fv(U.uL, L); gl.uniform1f(U.uLn, lights.length);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!cv.classList.contains('on')) requestAnimationFrame(function () { cv.classList.add('on'); });
      /* slow phones: render the sky at a lower resolution */
      if (!fr.done && lastT) { var dt = now - lastT; if (dt < 300) { fr.n++; fr.sum += dt; } if (fr.n === 40) { fr.done = true; if (fr.sum / fr.n > 30) { qual = .6; sizeGL(); } } }
      lastT = now;
      scene.style.setProperty('--n', (n + blue * .6).toFixed(3));
    }
    var looping = false;
    function loop() {
      if (looping || !gl) return; looping = true;
      var last = 0, tick = function (now) { if (!vis || !gl || document.hidden) { looping = false; return; } /* about 30 frames a second is plenty for drifting clouds and saves battery */ if (now - last > 31 || running) { last = now; draw(now); } requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }
    document.addEventListener('visibilitychange', function () { if (!document.hidden) loop(); });

    city(); drawStars(); loop();
    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { city(); sizeGL(); place(); drawStars(); }, 150); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
    document.addEventListener('clive:lang', function () { setTimeout(place, 60); });

    function read() { var r = run.getBoundingClientRect(), span = r.height - window.innerHeight; goal = span > 0 ? Math.max(0, Math.min(1, -r.top / span)) : 0; kick(); }
    function apply() {
      scene.style.setProperty('--p', p.toFixed(4));
      scene.style.setProperty('--s2', Math.max(0, Math.min(1, 1 - Math.abs(p - .5) * 3.2)).toFixed(3));
      scene.classList.toggle('late', p > .55);
      var on = p > .62; if (on !== signsOn) { signsOn = on; signs.classList.toggle('on', on); [].forEach.call(signs.children, function (a) { a.tabIndex = on ? 0 : -1; }); }
      var mins = 15 * 60 + 30 + p * 6 * 60; if (time) time.textContent = String(Math.floor(mins / 60) % 24).padStart(2, '0') + ':' + String(Math.floor(mins % 60 / 15) * 15).padStart(2, '0');
      if (gl && !looping) draw(performance.now());
    }
    function step() {
      p += (goal - p) * (reduced() ? 1 : .14); if (Math.abs(goal - p) < .0006) p = goal; apply();
      if (p !== goal) requestAnimationFrame(step); else running = false;
    }
    function kick() { if (!running) { running = true; requestAnimationFrame(step); } }
    window.addEventListener('scroll', read, { passive: true }); read();
  }
  if (window.Clive && Clive.booted) go(); else document.addEventListener('clive:ready', go);
})();
