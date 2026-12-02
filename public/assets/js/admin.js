/* Owner control panel. Only the owner's c-ID can save; the server checks every save with the c-ID server.
   Edits stay as a draft here until "Save & publish", then every visitor gets them within a minute. */
(function () {
  'use strict';
  var LANGS = ['en', 'uz', 'ru'], LN = { en: 'English', uz: 'O‘zbekcha', ru: 'Русский' };
  var PAGE = 40;

  function go() {
    var C = window.Clive, $ = C.$, $$ = C.$$, esc = C.esc, ic = C.icon;
    var box = $('#adm');
    var A = C.load('clive.cid', null), token = A && /^[a-f0-9]{48}$/.test(A.token || '') ? A.token : null;
    var STR = {}, live = null, draft = null, who = null, shown = PAGE, tab = 'texts';
    var q = '', pageF = '', onlyEd = false;

    function gate(html) { box.innerHTML = '<div class="gate">' + html + '</div>'; }
    function api(path, opts) {
      opts = opts || {};
      var h = { authorization: 'Bearer ' + token }; if (opts.body) h['content-type'] = 'application/json';
      return fetch(path, { method: opts.body ? 'POST' : 'GET', headers: h, body: opts.body ? JSON.stringify(opts.body) : undefined, cache: 'no-store' })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw Object.assign({ status: r.status }, j); return j; }); });
    }
    function clone(o) { return JSON.parse(JSON.stringify(o)); }
    function blank() { return { v: 1, text: { en: {}, uz: {}, ru: {} }, banner: { on: false, tone: 'info', href: '', en: '', uz: '', ru: '' }, contact: { email: '', telegram: '' } }; }
    function fill(s) { var b = blank(); s = s || {}; LANGS.forEach(function (l) { b.text[l] = Object.assign({}, (s.text || {})[l] || {}); }); Object.assign(b.banner, s.banner || {}); Object.assign(b.contact, s.contact || {}); b.at = s.at || ''; return b; }
    function body(s) { return { v: 1, text: s.text, banner: s.banner, contact: s.contact }; }
    function changes() { return JSON.stringify(body(draft)) === JSON.stringify(body(live)) ? 0 : diffCount(); }
    function diffCount() {
      var n = 0;
      LANGS.forEach(function (l) {
        var a = draft.text[l], b = live.text[l], ks = {};
        Object.keys(a).concat(Object.keys(b)).forEach(function (k) { ks[k] = 1; });
        Object.keys(ks).forEach(function (k) { if ((a[k] || '') !== (b[k] || '')) n++; });
      });
      if (JSON.stringify(draft.banner) !== JSON.stringify(live.banner)) n++;
      if (JSON.stringify(draft.contact) !== JSON.stringify(live.contact)) n++;
      return n;
    }

    /* ---------- start: who is this? ---------- */
    if (location.protocol.indexOf('http') !== 0) { gate('<p class="muted">Open the panel on the live site.</p>'); return; }
    if (!token) {
      gate('<span class="chip">' + ic('lock') + 'Owner only</span><h1>Control panel</h1><p class="muted">Sign in with your c-ID first, then come back here.</p>' +
        '<a class="btn primary" href="me.html">' + ic('id') + 'Sign in with c-ID</a>');
      return;
    }
    api('/api/admin/whoami').then(function (j) {
      who = j;
      if (!j.owner) {
        try { localStorage.setItem('clive.owner', '0'); } catch (e) {}
        gate('<span class="chip">' + ic('lock') + 'Owner only</span><h1>Not your panel</h1><p class="muted">You are signed in as c-ID ' + esc(fmtNo(j.cid)) + '. Only the owner of this site can open the control panel.</p><a class="btn ghost" href="index.html">' + ic('home') + 'Back home</a>');
        return;
      }
      try { localStorage.setItem('clive.owner', '1'); } catch (e) {}
      return Promise.all([
        fetch('assets/admin-strings.json?v=' + Date.now()).then(function (r) { return r.json(); }),
        fetch('/api/site', { cache: 'no-store' }).then(function (r) { return r.json(); })
      ]).then(function (res) { STR = res[0]; live = fill(res[1].empty ? null : res[1]); draft = clone(live); frame(); });
    }).catch(function (e) {
      if (e && e.status === 401) gate('<h1>Signed out</h1><p class="muted">Your c-ID sign-in has ended. Sign in again.</p><a class="btn primary" href="me.html">' + ic('id') + 'Sign in with c-ID</a>');
      else gate('<h1>Can’t reach the server</h1><p class="muted">' + esc((e && e.error) || 'Check your internet and reload.') + '</p>');
    });
    function fmtNo(n) { n = String(n || ''); return n.replace(/(\d{4})(?=\d)/g, '$1 '); }

    /* ---------- the panel ---------- */
    function frame() {
      var pages = {}; Object.keys(STR).forEach(function (k) { STR[k].p.forEach(function (p) { pages[p] = 1; }); });
      box.innerHTML =
        '<div class="top"><div><span class="chip">' + ic('sliders') + 'Owner</span><h1 class="mt1">Control panel</h1></div>' +
        '<div class="who">' + ic('id') + '<span>' + esc(who.name || 'Clive') + ' · c-ID ' + esc(fmtNo(who.cid)) + '</span><a class="btn ghost sm" href="index.html" target="_blank" rel="noopener">' + ic('ext') + 'Open site</a></div></div>' +
        '<div class="tabs" role="tablist">' + [['texts', 'Texts', 'type'], ['banner', 'Banner', 'bell'], ['contact', 'Contact', 'mail'], ['history', 'History & backup', 'clock']].map(function (t) {
          return '<button type="button" role="tab" data-tab="' + t[0] + '" aria-selected="' + (t[0] === tab) + '">' + t[1] + '</button>';
        }).join('') + '</div>' +
        '<div class="pane" id="p-texts"><div class="bar"><input class="input" id="q" type="search" placeholder="Search any text, in any language, or a key"><select class="select" id="pf"><option value="">All pages</option>' +
        Object.keys(pages).sort().map(function (p) { return '<option>' + esc(p) + '</option>'; }).join('') + '</select>' +
        '<label class="sw"><input type="checkbox" id="oe">Changed only</label></div><p class="note" id="cnt"></p><div id="list"></div><div class="more" id="more"></div></div>' +
        '<div class="pane" id="p-banner"></div><div class="pane" id="p-contact"></div><div class="pane" id="p-history"></div>' +
        '<div class="savebar" id="sb"><span><b id="sbn">0</b> unsaved change(s)</span><button class="btn ghost sm" type="button" id="disc">Discard</button><button class="btn primary sm" type="button" id="save">' + ic('check') + 'Save & publish</button></div>';
      $$('[data-tab]', box).forEach(function (b) { b.onclick = function () { tab = b.getAttribute('data-tab'); show(); }; });
      var qt = 0;
      $('#q').oninput = function (e) { clearTimeout(qt); qt = setTimeout(function () { q = e.target.value.trim().toLowerCase(); shown = PAGE; list(); }, 150); };
      $('#pf').onchange = function (e) { pageF = e.target.value; shown = PAGE; list(); };
      $('#oe').onchange = function (e) { onlyEd = e.target.checked; shown = PAGE; list(); };
      $('#disc').onclick = function () { if (confirm('Throw away all unsaved changes?')) { draft = clone(live); show(); } };
      $('#save').onclick = save;
      window.addEventListener('beforeunload', function (e) { if (changes()) { e.preventDefault(); e.returnValue = ''; } });
      show();
    }
    function show() {
      $$('[data-tab]', box).forEach(function (b) { b.setAttribute('aria-selected', String(b.getAttribute('data-tab') === tab)); });
      $$('.pane', box).forEach(function (p) { p.classList.toggle('on', p.id === 'p-' + tab); });
      if (tab === 'texts') list(); else if (tab === 'banner') banner(); else if (tab === 'contact') contact(); else history();
      bar();
    }
    function bar() { var n = changes(); $('#sbn').textContent = n; $('#sb').classList.toggle('on', n > 0); }

    /* ---------- texts ---------- */
    function cur(k, l) { var o = draft.text[l][k]; return o != null && o !== '' ? o : STR[k][l]; }
    function edited(k) { return LANGS.some(function (l) { return draft.text[l][k] != null && draft.text[l][k] !== ''; }); }
    function list() {
      var keys = Object.keys(STR).filter(function (k) {
        var s = STR[k];
        if (pageF && s.p.indexOf(pageF) < 0) return false;
        if (onlyEd && !edited(k)) return false;
        if (!q) return true;
        return (k + ' ' + LANGS.map(function (l) { return cur(k, l) + ' ' + s[l]; }).join(' ')).toLowerCase().indexOf(q) >= 0;
      });
      keys.sort(function (a, b) { return (edited(b) - edited(a)) || (STR[a].p.length ? 0 : 1) - (STR[b].p.length ? 0 : 1) || (a < b ? -1 : 1); });
      $('#cnt').textContent = keys.length + ' text(s)' + (q || pageF || onlyEd ? ' match' : ' on the site') + '. Empty a box to go back to the original.';
      $('#list').innerHTML = keys.slice(0, shown).map(function (k) {
        var s = STR[k];
        return '<div class="trow' + (edited(k) ? ' ed' : '') + '" data-k="' + esc(k) + '"><div class="rk"><span><code>' + esc(k) + '</code>' + (s.p.length ? ' · ' + esc(s.p.slice(0, 4).join(', ')) + (s.p.length > 4 ? ' +' + (s.p.length - 4) : '') : ' · menus & messages') + '</span>' +
          (edited(k) ? '<button class="btn ghost sm" type="button" data-reset>' + ic('refresh') + 'Original</button>' : '') + '</div><div class="langs">' +
          LANGS.map(function (l) {
            var ch = draft.text[l][k] != null && draft.text[l][k] !== '';
            return '<label class="l">' + LN[l] + '<textarea class="input' + (ch ? ' ch' : '') + '" data-l="' + l + '" rows="2" placeholder="' + esc(s[l]) + '">' + esc(cur(k, l)) + '</textarea></label>';
          }).join('') + '</div></div>';
      }).join('') || '<p class="muted">Nothing matches.</p>';
      $('#more').innerHTML = keys.length > shown ? '<button class="btn ghost" type="button">Show more (' + (keys.length - shown) + ' left)</button>' : '';
      var mb = $('#more button'); if (mb) mb.onclick = function () { shown += PAGE; list(); };
      $$('#list .trow', box).forEach(function (row) {
        var k = row.getAttribute('data-k');
        $$('textarea', row).forEach(function (ta) {
          ta.oninput = function () {
            var l = ta.getAttribute('data-l'), v = ta.value;
            if (v.trim() === '' || v === STR[k][l]) delete draft.text[l][k]; else draft.text[l][k] = v;
            ta.classList.toggle('ch', draft.text[l][k] != null);
            row.classList.toggle('ed', edited(k)); bar();
          };
        });
        var rb = row.querySelector('[data-reset]');
        if (rb) rb.onclick = function () { LANGS.forEach(function (l) { delete draft.text[l][k]; }); list(); bar(); };
      });
    }

    /* ---------- banner ---------- */
    function banner() {
      var b = draft.banner, p = $('#p-banner');
      p.innerHTML = '<div class="card"><h3>Announcement banner</h3><p>A bar across the top of every page. Visitors can close it; it comes back when you change it.</p>' +
        '<label class="sw mt2"><input type="checkbox" id="b-on"' + (b.on ? ' checked' : '') + '>Show the banner</label>' +
        '<div class="grid2 mt2"><label class="l">Colour<select class="select" id="b-tone">' + [['info', 'Blue · news'], ['good', 'Green · good news'], ['warn', 'Orange · important']].map(function (o) { return '<option value="' + o[0] + '"' + (b.tone === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>' +
        '<label class="l">Link (optional)<input class="input" id="b-href" placeholder="https://… or shop.html" value="' + esc(b.href) + '"></label></div>' +
        '<div class="langs mt2">' + LANGS.map(function (l) { return '<label class="l">' + LN[l] + '<textarea class="input" data-bl="' + l + '" maxlength="300" placeholder="' + (l === 'en' ? 'e.g. New lessons are out!' : 'Empty = English text') + '">' + esc(b[l]) + '</textarea></label>'; }).join('') + '</div>' +
        '<p class="note">Plain text only, up to 300 characters.</p></div>';
      $('#b-on').onchange = function (e) { b.on = e.target.checked; bar(); };
      $('#b-tone').onchange = function (e) { b.tone = e.target.value; bar(); };
      $('#b-href').oninput = function (e) { b.href = e.target.value.trim(); bar(); };
      $$('[data-bl]', p).forEach(function (t) { t.oninput = function () { b[t.getAttribute('data-bl')] = t.value; bar(); }; });
    }

    /* ---------- contact ---------- */
    function contact() {
      var c = draft.contact, p = $('#p-contact');
      p.innerHTML = '<div class="card"><h3>Contact details</h3><p>Changes the email and Telegram shown everywhere on the site: contact page, shop, links page, buttons and the search menu.</p>' +
        '<div class="grid2 mt2"><label class="l">Email<input class="input" id="c-mail" type="email" placeholder="clivesystems94@gmail.com" value="' + esc(c.email) + '"></label>' +
        '<label class="l">Telegram username<input class="input" id="c-tg" placeholder="clive077" value="' + esc(c.telegram) + '"></label></div>' +
        '<p class="note">Leave empty to use the originals (clivesystems94@gmail.com and @clive077).</p></div>';
      $('#c-mail').oninput = function (e) { c.email = e.target.value.trim(); bar(); };
      $('#c-tg').oninput = function (e) { c.telegram = e.target.value.trim().replace(/^@/, ''); bar(); };
    }

    /* ---------- history & backup ---------- */
    function history() {
      var p = $('#p-history');
      p.innerHTML = '<div class="grid2"><div class="card"><h3>Saved versions</h3><p>Every save is kept (the last 40). Restoring makes that version live again.</p><ul class="hist mt2" id="hl"><li class="muted">Loading…</li></ul></div>' +
        '<div class="card"><h3>Backup</h3><p>Download everything you changed as a file, or load a file back in as a draft.</p><div class="bk mt2">' +
        '<button class="btn ghost" type="button" id="exp">' + ic('download') + 'Download backup</button><label class="btn ghost">' + ic('upload') + 'Load backup<input type="file" id="imp" accept="application/json,.json" hidden></label></div>' +
        '<h3 class="mt3">Start over</h3><p>Puts every text, the banner and the contact details back to the originals as a draft. Nothing changes until you save.</p><button class="btn ghost mt1" type="button" id="wipe">' + ic('trash') + 'Back to originals</button></div></div>';
      $('#exp').onclick = function () {
        var a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([JSON.stringify(body(draft), null, 2)], { type: 'application/json' }));
        a.download = 'clivesystems-site-' + new Date().toISOString().slice(0, 10) + '.json'; a.click();
      };
      $('#imp').onchange = function (e) {
        var f = e.target.files[0]; if (!f) return;
        f.text().then(function (t) { var j = JSON.parse(t); var at = draft.at; draft = fill(j); draft.at = at; C.toast('Backup loaded as a draft. Save to publish.'); show(); })
          .catch(function () { C.toast('That file is not a panel backup.'); });
      };
      $('#wipe').onclick = function () { if (confirm('Put everything back to the originals? (You still need to save.)')) { var at = draft.at; draft = blank(); draft.at = at; show(); } };
      api('/api/admin/history').then(function (j) {
        $('#hl').innerHTML = (j.items || []).map(function (at, i) {
          return '<li><span>' + esc(new Date(at).toLocaleString()) + (i === 0 ? ' <span class="chip">live</span>' : '') + '</span>' + (i ? '<button class="btn ghost sm" type="button" data-at="' + esc(at) + '">' + ic('repeat') + 'Restore</button>' : '') + '</li>';
        }).join('') || '<li class="muted">Nothing saved yet.</li>';
        $$('[data-at]', p).forEach(function (b) {
          b.onclick = function () {
            if (changes() && !confirm('You have unsaved changes. Restore anyway and lose them?')) return;
            api('/api/admin/restore', { body: { at: b.getAttribute('data-at') } }).then(function (r) { published(r.site); C.toast('Restored.'); history(); }).catch(err);
          };
        });
      }).catch(function () { $('#hl').innerHTML = '<li class="muted">Couldn’t load the list.</li>'; });
    }

    /* ---------- save ---------- */
    function published(site) {
      live = fill(site); draft = clone(live);
      C.save('clive.site', site);
      bar();
    }
    function err(e) { C.toast((e && e.error) || 'Saving didn’t work. Check your internet.'); }
    function save() {
      var btn = $('#save'); btn.disabled = true;
      api('/api/admin/save', { body: { site: body(draft), base: live.at || '' } }).then(function (r) {
        published(r.site); C.toast('Published. Visitors see it within a minute.'); show();
      }).catch(err).then(function () { btn.disabled = false; });
    }
  }
  if (window.Clive && Clive.booted) go(); else document.addEventListener('clive:ready', go);
})();
