/* Clivo voice messages: record with the mic (with a live wave), play back with a wave you can tap to seek. */
(function () {
  'use strict';
  var TYPES = ['audio/webm;codecs=opus', 'audio/ogg;codecs=opus', 'audio/mp4', 'audio/webm'];
  function pickType() { if (!window.MediaRecorder) return null; for (var i = 0; i < TYPES.length; i++) if (MediaRecorder.isTypeSupported(TYPES[i])) return TYPES[i]; return ''; }
  function ext(type) { return /ogg/.test(type) ? 'ogg' : /mp4/.test(type) ? 'm4a' : 'webm'; }

  /* start(onTick) → { stop(): Promise<{blob, type, ext, dur, wave}>, cancel() } */
  async function start(onTick) {
    var type = pickType();
    if (type === null) throw new Error('no-recorder');
    var stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    var rec = new MediaRecorder(stream, type ? { mimeType: type, audioBitsPerSecond: 32000 } : undefined);
    var chunks = [], levels = [], t0 = Date.now(), ctx, an, buf, iv;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      an = ctx.createAnalyser(); an.fftSize = 512; ctx.createMediaStreamSource(stream).connect(an); buf = new Uint8Array(an.fftSize);
    } catch (e) {}
    rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
    rec.start(250);
    iv = setInterval(function () {
      var lv = 0;
      if (an) { an.getByteTimeDomainData(buf); var sum = 0; for (var i = 0; i < buf.length; i++) { var v = (buf[i] - 128) / 128; sum += v * v; } lv = Math.min(1, Math.sqrt(sum / buf.length) * 3.2); }
      levels.push(lv);
      var s = (Date.now() - t0) / 1000;
      if (onTick) onTick(s, lv, levels);
      if (s >= 300) api.stop();
    }, 100);
    function end() { clearInterval(iv); stream.getTracks().forEach(function (t) { t.stop(); }); try { ctx && ctx.close(); } catch (e) {} }
    var done = null;
    var api = {
      stop: function () {
        if (done) return done;
        done = new Promise(function (ok) {
          rec.onstop = function () {
            end();
            var real = rec.mimeType || type || 'audio/webm', blob = new Blob(chunks, { type: real.split(';')[0] });
            ok({ blob: blob, type: real.split(';')[0], ext: ext(real), dur: Math.round((Date.now() - t0) / 100) / 10, wave: wave(levels, 48) });
          };
          rec.stop();
        });
        return done;
      },
      cancel: function () { rec.onstop = function () { end(); }; try { rec.stop(); } catch (e) { end(); } }
    };
    return api;
  }
  function wave(levels, n) {
    if (!levels.length) return Array(n).fill(0.1);
    var out = [], step = levels.length / n;
    for (var i = 0; i < n; i++) {
      var a = Math.floor(i * step), b = Math.max(a + 1, Math.floor((i + 1) * step)), m = 0;
      for (var j = a; j < b && j < levels.length; j++) m = Math.max(m, levels[j]);
      out.push(Math.round(Math.max(0.08, m) * 100) / 100);
    }
    return out;
  }
  function clock(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  function bars(w) { return (w || []).map(function (v) { return '<i style="height:' + Math.round(14 + v * 86) + '%"></i>'; }).join(''); }

  /* one player at a time */
  var playing = null;
  function bind(el, data, getUrl) {
    var btn = el.querySelector('.vp'), wv = el.querySelector('.vw'), tm = el.querySelector('.vt'), sp = el.querySelector('.vs'), audio = null, rate = 1;
    function paint() {
      var p = audio && audio.duration ? audio.currentTime / audio.duration : 0;
      var bs = wv.children, n = Math.round(p * bs.length); for (var i = 0; i < bs.length; i++) bs[i].classList.toggle('on', i < n);
      tm.textContent = clock(audio && !audio.paused ? audio.currentTime : (data.dur || 0));
    }
    async function ensure() {
      if (audio) return audio;
      var u = await getUrl(); if (!u) return null;
      audio = new Audio(u); audio.preload = 'auto'; audio.playbackRate = rate;
      audio.addEventListener('timeupdate', paint);
      audio.addEventListener('ended', function () { el.classList.remove('on'); audio.currentTime = 0; paint(); if (playing === audio) playing = null; });
      audio.addEventListener('pause', function () { el.classList.remove('on'); });
      audio.addEventListener('play', function () { el.classList.add('on'); el.classList.add('heard'); });
      return audio;
    }
    btn.onclick = async function (e) {
      e.stopPropagation();
      var a = await ensure(); if (!a) return;
      if (a.paused) { if (playing && playing !== a) playing.pause(); playing = a; a.play().catch(function () {}); } else a.pause();
    };
    wv.onclick = async function (e) {
      e.stopPropagation();
      var a = await ensure(); if (!a) return;
      var r = wv.getBoundingClientRect(), p = (e.clientX - r.left) / r.width;
      var go = function () { a.currentTime = p * a.duration; paint(); };
      if (a.duration) go(); else a.addEventListener('loadedmetadata', go, { once: true });
    };
    sp.onclick = function (e) { e.stopPropagation(); rate = rate === 1 ? 1.5 : rate === 1.5 ? 2 : 1; sp.textContent = rate + '×'; if (audio) audio.playbackRate = rate; };
    paint();
  }
  function html(data) {
    return '<div class="voice"><button class="vp" aria-label="Play"><svg class="i ip" viewBox="0 0 24 24"><path d="M7 5l12 7-12 7z" fill="currentColor"/></svg><svg class="i ia" viewBox="0 0 24 24"><path d="M7 5h3v14H7zM14 5h3v14h-3z" fill="currentColor"/></svg></button>' +
      '<span class="vm"><span class="vw">' + bars(data.wave) + '</span><span class="vi"><span class="vt">' + clock(data.dur || 0) + '</span><button class="vs">1×</button></span></span></div>';
  }
  window.ClivoVoice = { supported: function () { return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder); }, start: start, html: html, bind: bind, bars: bars, clock: clock };
})();
