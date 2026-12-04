/* Ustaxona editor: a small code editor built for learning on a phone as well as a laptop.
   A transparent textarea sits over a highlighted copy of the code. It closes tags and brackets for you,
   keeps indentation, and turns any number or colour under the caret into a slider or a swatch you can drag —
   so you discover what `padding: 16px` does by feeling it. */
(function () {
  'use strict';
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  var VOID = { area: 1, base: 1, br: 1, col: 1, embed: 1, hr: 1, img: 1, input: 1, link: 1, meta: 1, source: 1, track: 1, wbr: 1 };

  /* ---- highlighting ---- */
  function hiHtml(s) {
    var out = '', i = 0, m;
    var re = /<!--[\s\S]*?(-->|$)|<\/?[a-zA-Z][\w-]*(?:\s+[^\s=>\/]+(?:\s*=\s*(?:"[^"]*"?|'[^']*'?|[^\s>]*))?)*\s*\/?>?|&[#\w]+;/g;
    while ((m = re.exec(s))) {
      out += '<span class="tx">' + esc(s.slice(i, m.index)) + '</span>';
      var tk = m[0];
      if (tk.slice(0, 4) === '<!--') out += '<span class="cm">' + esc(tk) + '</span>';
      else if (tk[0] === '&') out += '<span class="en">' + esc(tk) + '</span>';
      else {
        var mm = /^(<\/?)([\w-]+)([\s\S]*?)(\/?>?)$/.exec(tk);
        if (!mm) out += esc(tk);
        else {
          var attrs = mm[3].replace(/([^\s=]+)(\s*=\s*)?("[^"]*"?|'[^']*'?|[^\s>]*)?/g, function (a, n, eq, v) { return '<span class="at">' + esc(n) + '</span>' + (eq ? '<span class="pu">' + esc(eq) + '</span>' : '') + (v ? '<span class="st">' + esc(v) + '</span>' : ''); });
          out += '<span class="pu">' + esc(mm[1]) + '</span><span class="tg">' + esc(mm[2]) + '</span>' + attrs + '<span class="pu">' + esc(mm[4]) + '</span>';
        }
      }
      i = m.index + tk.length;
      if (/^<style/i.test(tk) && tk.slice(-1) === '>') { var e = s.toLowerCase().indexOf('</style', i); if (e < 0) e = s.length; out += hiCss(s.slice(i, e)); i = e; re.lastIndex = e; }
    }
    return out + '<span class="tx">' + esc(s.slice(i)) + '</span>';
  }
  function hiCss(s) {
    var out = '', i = 0, depth = 0, m, re = /\/\*[\s\S]*?(\*\/|$)|"[^"]*"?|'[^']*'?|[{}:;]|#[0-9a-fA-F]{3,8}\b|-?\d*\.?\d+(?:px|rem|em|%|vh|vw|s|ms|deg|fr)?|@[\w-]+/g;
    var state = 'sel';
    while ((m = re.exec(s))) {
      var gap = s.slice(i, m.index), tk = m[0];
      out += '<span class="' + (state === 'sel' ? 'sl' : state === 'prop' ? 'pr' : 'va') + '">' + esc(gap) + '</span>';
      if (tk.slice(0, 2) === '/*') out += '<span class="cm">' + esc(tk) + '</span>';
      else if (tk === '{') { depth++; state = 'prop'; out += '<span class="pu">{</span>'; }
      else if (tk === '}') { depth = Math.max(0, depth - 1); state = 'sel'; out += '<span class="pu">}</span>'; }
      else if (tk === ':' && state === 'prop') { state = 'val'; out += '<span class="pu">:</span>'; }
      else if (tk === ';') { if (state === 'val') state = 'prop'; out += '<span class="pu">;</span>'; }
      else if (tk[0] === '@') { out += '<span class="kw">' + esc(tk) + '</span>'; }
      else if (tk[0] === '#' && state === 'val') out += '<span class="co" style="--sw:' + tk + '">' + esc(tk) + '</span>';
      else if (/^-?\d|^-?\./.test(tk) && state === 'val') out += '<span class="nu">' + esc(tk) + '</span>';
      else if (tk[0] === '"' || tk[0] === "'") out += '<span class="st">' + esc(tk) + '</span>';
      else out += '<span class="' + (state === 'sel' ? 'sl' : state === 'prop' ? 'pr' : 'va') + '">' + esc(tk) + '</span>';
      i = m.index + tk.length;
    }
    return out + '<span class="' + (state === 'sel' ? 'sl' : state === 'prop' ? 'pr' : 'va') + '">' + esc(s.slice(i)) + '</span>';
  }

  /* ---- what is under the caret: a number with a unit, or a colour ---- */
  var NAMED = ['black', 'white', 'red', 'green', 'blue', 'orange', 'gold', 'brown', 'pink', 'purple', 'gray', 'grey', 'navy', 'teal', 'tomato', 'crimson', 'olive', 'maroon', 'beige', 'ivory', 'khaki', 'coral', 'salmon', 'chocolate', 'tan', 'wheat', 'skyblue', 'steelblue', 'seagreen', 'darkgreen', 'darkred', 'lightgray', 'whitesmoke', 'transparent'];
  function tokenAt(s, pos) {
    var L = s.slice(Math.max(0, pos - 40), pos), R = s.slice(pos, pos + 40), base = pos - L.length;
    var mL = /(-?\d*\.?\d*)([a-z%]*)$/.exec(L), mR = /^(\d*\.?\d*)([a-z%]*)/.exec(R);
    var num = (mL ? mL[1] : '') + (mR ? mR[1] : ''), start = pos - (mL ? mL[0].length : 0);
    var unit = (mR && mR[1] === '' && mL ? mL[2] : '') + (mR ? mR[2] : ''), whole = s.slice(start, pos + (mR ? mR[0].length : 0));
    var mm = /^(-?\d*\.?\d+)([a-z%]*)$/.exec(whole);
    if (mm && /\d/.test(mm[1])) return { kind: 'num', start: start, end: start + whole.length, value: parseFloat(mm[1]), unit: mm[2], text: whole, dec: (mm[1].split('.')[1] || '').length };
    var hl = /#[0-9a-fA-F]{0,8}$/.exec(L), hr = /^[0-9a-fA-F]*/.exec(R);
    if (hl) { var hx = hl[0] + hr[0]; if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(hx)) return { kind: 'color', start: pos - hl[0].length, end: pos - hl[0].length + hx.length, text: hx }; }
    var wl = /[a-z]+$/i.exec(L), wr = /^[a-z]+/i.exec(R), w = (wl ? wl[0] : '') + (wr ? wr[0] : '');
    if (w && NAMED.indexOf(w.toLowerCase()) >= 0) { var ctx = s.slice(Math.max(0, base), pos); if (/:[^;{}]*$/.test(s.slice(Math.max(0, pos - 80), pos))) return { kind: 'color', start: pos - (wl ? wl[0].length : 0), end: pos + (wr ? wr[0].length : 0), text: w }; }
    return null;
  }
  function stepFor(t) { if (t.unit === 'em' || t.unit === 'rem') return .05; if (t.unit === 's') return .05; if (t.dec) return Math.pow(10, -t.dec); if (!t.unit && Math.abs(t.value) <= 3) return .1; return 1; }

  /* ---- the editor ---- */
  function Editor(host, o) {
    this.o = o || {}; this.lang = this.o.lang || 'html'; this.host = host;
    host.classList.add('ed');
    host.innerHTML = '<div class="ed-in"><div class="ed-gut" aria-hidden="true"></div><div class="ed-area"><pre class="ed-hi" aria-hidden="true"><code></code></pre><textarea class="ed-ta" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="' + (this.o.label || 'code') + '"></textarea><div class="ed-mark" hidden></div></div></div><div class="ed-scrub" hidden></div>';
    this.ta = host.querySelector('.ed-ta'); this.hi = host.querySelector('.ed-hi code'); this.gut = host.querySelector('.ed-gut'); this.area = host.querySelector('.ed-area'); this.scrubEl = host.querySelector('.ed-scrub'); this.markEl = host.querySelector('.ed-mark');
    var self = this;
    this.ta.addEventListener('input', function () { self.paint(); self.changed(); });
    this.ta.addEventListener('scroll', function () { self.sync(); });
    this.ta.addEventListener('keydown', function (e) { self.key(e); });
    this.ta.addEventListener('beforeinput', function (e) { self.before(e); });
    ['keyup', 'click', 'select'].forEach(function (ev) { self.ta.addEventListener(ev, function () { self.caret(); }); });
    document.addEventListener('selectionchange', function () { if (document.activeElement === self.ta) self.caret(); });
    this.ta.addEventListener('blur', function () { setTimeout(function () { if (!self.scrubbing && document.activeElement !== self.ta && !self.scrubEl.contains(document.activeElement)) self.hideScrub(); }, 150); });
    this.set(this.o.value || '');
  }
  var EP = Editor.prototype;
  EP.set = function (v, keepCaret) { var p = this.ta.selectionStart; this.ta.value = v; if (keepCaret) this.ta.setSelectionRange(p, p); this.paint(); };
  EP.get = function () { return this.ta.value; };
  EP.changed = function () { if (this.o.onChange) this.o.onChange(this.ta.value); };
  EP.paint = function () {
    var v = this.ta.value;
    this.hi.innerHTML = (this.lang === 'css' ? hiCss(v) : hiHtml(v)) + '\n';
    var n = v.split('\n').length, g = ''; for (var i = 1; i <= n; i++) g += '<i>' + i + '</i>';
    if (this.gut.childElementCount !== n) this.gut.innerHTML = g;
    this.sync();
  };
  EP.sync = function () { this.hi.parentNode.scrollTop = this.ta.scrollTop; this.hi.parentNode.scrollLeft = this.ta.scrollLeft; this.gut.scrollTop = this.ta.scrollTop; this.markEl.style.transform = 'translate(' + (-this.ta.scrollLeft) + 'px,' + (-this.ta.scrollTop) + 'px)'; };
  /* type text the way a person would, so the browser's undo keeps working */
  EP.insert = function (text, selStart, selEnd) {
    var ta = this.ta; ta.focus();
    if (selStart != null) ta.setSelectionRange(selStart, selEnd == null ? selStart : selEnd);
    var ok = false; try { ok = document.execCommand('insertText', false, text); } catch (e) {}
    if (!ok) { var s = ta.selectionStart, en = ta.selectionEnd; ta.value = ta.value.slice(0, s) + text + ta.value.slice(en); ta.setSelectionRange(s + text.length, s + text.length); this.paint(); this.changed(); }
  };
  EP.replaceRange = function (a, b, text, keepSel) { var ta = this.ta, st = ta.scrollTop; this.insert(text, a, b); if (keepSel) ta.setSelectionRange(a, a + text.length); ta.scrollTop = st; this.sync(); };
  EP.indentAt = function (pos) { var v = this.ta.value, ls = v.lastIndexOf('\n', pos - 1) + 1, m = /^[ \t]*/.exec(v.slice(ls)); return m[0]; };
  EP.key = function (e) {
    var ta = this.ta, v = ta.value, s = ta.selectionStart, en = ta.selectionEnd;
    if (e.key === 'Escape') { this.hideScrub(); return; }
    if (e.key === 'Tab') {
      e.preventDefault();
      if (s !== en && v.slice(s, en).indexOf('\n') >= 0) { var ls = v.lastIndexOf('\n', s - 1) + 1, block = v.slice(ls, en), nb = e.shiftKey ? block.replace(/^ {1,2}/gm, '') : block.replace(/^/gm, '  '); this.insert(nb, ls, en); ta.setSelectionRange(ls, ls + nb.length); }
      else if (e.shiftKey) { var ls2 = v.lastIndexOf('\n', s - 1) + 1; if (v.slice(ls2, ls2 + 2) === '  ') this.insert('', ls2, ls2 + 2); }
      else this.expandOrTab();
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      if (this.lang === 'css' && s === en && /^;[ \t]*(\n|$)/.test(v.slice(s)) && /:\s*\S/.test(v.slice(v.lastIndexOf('\n', s - 1) + 1, s))) { s = en = s + 1; ta.setSelectionRange(s, s); }
      var ind = this.indentAt(s), before = v.slice(0, s), after = v.slice(en);
      var openTag = /<([a-zA-Z][\w-]*)(\s[^<>]*)?>\s*$/.exec(before), closeNext = /^\s*<\/([\w-]+)>/.exec(after);
      if (/\{\s*$/.test(before) && /^\s*\}/.test(after)) { this.insert('\n' + ind + '  \n' + ind); ta.setSelectionRange(s + ind.length + 3, s + ind.length + 3); }
      else if (openTag && closeNext && openTag[1].toLowerCase() === closeNext[1].toLowerCase()) { this.insert('\n' + ind + '  \n' + ind); ta.setSelectionRange(s + ind.length + 3, s + ind.length + 3); }
      else if (/\{\s*$/.test(before) || (openTag && !VOID[openTag[1].toLowerCase()])) this.insert('\n' + ind + '  ');
      else this.insert('\n' + ind);
      return;
    }
    if (e.key === 'Backspace' && s === en && s > 0) {
      var pair = v.slice(s - 1, s + 1); if (pair === '{}' || pair === '()' || pair === '""' || pair === "''" || pair === '[]') { e.preventDefault(); this.insert('', s - 1, s + 1); }
    }
    if ((e.ctrlKey || e.metaKey) && e.key === '/') { e.preventDefault(); this.toggleComment(); }
  };
  EP.before = function (e) {
    if (e.inputType !== 'insertText' || !e.data || e.data.length !== 1) return;
    var ta = this.ta, v = ta.value, s = ta.selectionStart, en = ta.selectionEnd, ch = e.data, self = this;
    var pairs = { '{': '}', '(': ')', '[': ']', '"': '"', "'": "'" };
    /* the learner closes a CSS rule on a new line while the editor's own } is waiting below: use that one instead of adding a second */
    if (ch === '}' && this.lang === 'css' && s === en) {
      var nb = /^\s*\}/.exec(v.slice(s)), ob = (v.match(/\{/g) || []).length, cb = (v.match(/\}/g) || []).length + 1;
      if (nb && cb > ob) {
        e.preventDefault(); var ls2 = v.lastIndexOf('\n', s - 1) + 1, lead2 = v.slice(ls2, s), from = s, put = '}';
        if (/^\s*$/.test(lead2)) { from = ls2; put = lead2.slice(2) + '}'; }
        this.insert(put, from, s + nb[0].length); ta.setSelectionRange(from + put.length, from + put.length); this.caret(); return;
      }
    }
    if (s === en && (ch === '}' || ch === ')' || ch === ']' || ch === '"' || ch === "'" || (ch === ';' && this.lang === 'css')) && v[s] === ch) { e.preventDefault(); ta.setSelectionRange(s + 1, s + 1); this.caret(); return; }
    if (pairs[ch] && s === en) {
      if ((ch === "'" ) && /\w$/.test(v.slice(0, s))) return; // don’t pair the apostrophe in “o‘zbek”
      if (this.lang === 'html' && (ch === '{' || ch === '(' || ch === '[')) return;
      if (this.lang === 'html' && (ch === '"' || ch === "'") && !/<[^>]*$/.test(v.slice(0, s))) return;
      e.preventDefault(); this.insert(ch + pairs[ch]); ta.setSelectionRange(s + 1, s + 1); return;
    }
    /* typing a closing tag (or }) at the start of an indented line steps it back one level, like a real editor */
    if (s === en && ((ch === '/' && this.lang === 'html' && v[s - 1] === '<') || (ch === '}' && this.lang === 'css'))) {
      var ls = v.lastIndexOf('\n', s - 1) + 1, lead = v.slice(ls, ch === '/' ? s - 1 : s);
      if (/^ {2,}$/.test(lead)) { this.insert('', ls, ls + 2); s = en = s - 2; ta.setSelectionRange(s, s); v = ta.value; }
    }
    if (ch === '>' && this.lang === 'html' && s === en) {
      /* the learner typed a closing tag themselves: if the editor had already closed it for them, drop the extra one */
      var cm = /<\/([a-zA-Z][\w-]*)\s*$/.exec(v.slice(0, s));
      if (cm) {
        var nm = cm[1].toLowerCase(), rest = v.slice(s), mm = new RegExp('^(\\s*)</' + nm + '\\s*>', 'i').exec(rest);
        var opens = (v.match(new RegExp('<' + nm + '(?=[\\s>/])', 'gi')) || []).length, closes = (v.match(new RegExp('</' + nm + '\\s*>', 'gi')) || []).length + 1;
        if (mm && closes > opens) { e.preventDefault(); this.insert('>', s, s + mm[0].length); ta.setSelectionRange(s + 1, s + 1); this.caret(); return; }
      }
      var m = /<([a-zA-Z][\w-]*)(?:\s[^<>]*)?$/.exec(v.slice(0, s));
      if (m && !VOID[m[1].toLowerCase()] && v.slice(s - 1, s) !== '/') {
        var tag = m[1], close = '</' + tag + '>';
        if (v.slice(s, s + close.length).toLowerCase() !== close.toLowerCase()) { e.preventDefault(); this.insert('>' + close); ta.setSelectionRange(s + 1, s + 1); return; }
      }
    }
    if (ch === ' ' && this.lang === 'css' && s === en && v.slice(s - 2, s) === ': ') { e.preventDefault(); return; }
    if (ch === ':' && this.lang === 'css' && s === en) {
      var line = v.slice(v.lastIndexOf('\n', s - 1) + 1, s);
      if (/^\s*[a-z-]+$/.test(line) && /\{[^}]*$/.test(v.slice(0, s)) && !/^\s*;/.test(v.slice(s))) { e.preventDefault(); this.insert(': ;'); ta.setSelectionRange(s + 2, s + 2); return; }
    }
  };
  /* Emmet-lite: type a tag name (or tag.class) and press Tab to get the pair */
  EP.expandOrTab = function () {
    var ta = this.ta, v = ta.value, s = ta.selectionStart, m = /(^|[\s>])([a-z][a-z0-9]*)(\.[\w-]+)?$/.exec(v.slice(0, s));
    if (this.lang === 'html' && m) {
      var tag = m[2], cls = m[3] ? ' class="' + m[3].slice(1) + '"' : '', st = s - (m[2] + (m[3] || '')).length;
      var known = /^(html|head|body|title|h[1-6]|p|a|ul|ol|li|div|span|section|header|footer|nav|main|img|strong|em|button|form|label|input|textarea|details|summary|article|aside|figure|figcaption|br|hr|small|table|tr|td|th|link|meta|style)$/;
      if (known.test(tag)) {
        if (VOID[tag]) { var vt = tag === 'img' ? '<img src="" alt="">' : tag === 'link' ? '<link rel="stylesheet" href="style.css">' : tag === 'input' ? '<input type="text">' : '<' + tag + '>'; this.insert(vt, st, s); var q = vt.indexOf('""'); if (q >= 0) ta.setSelectionRange(st + q + 1, st + q + 1); return; }
        var href = tag === 'a' ? ' href=""' : '';
        this.insert('<' + tag + cls + href + '></' + tag + '>', st, s);
        var c = st + tag.length + cls.length + href.length + 2; if (href) c = st + tag.length + cls.length + 8; ta.setSelectionRange(c, c); return;
      }
    }
    this.insert('  ');
  };
  EP.toggleComment = function () {
    var ta = this.ta, v = ta.value, s = ta.selectionStart, ls = v.lastIndexOf('\n', s - 1) + 1, le = v.indexOf('\n', ta.selectionEnd); if (le < 0) le = v.length;
    var line = v.slice(ls, le), o = this.lang === 'css' ? ['/* ', ' */'] : ['<!-- ', ' -->'], m = new RegExp('^(\\s*)' + o[0].replace(/[.*+?^${}()|[\]\\/]/g, '\\$&') + '([\\s\\S]*?)' + o[1].replace(/[.*+?^${}()|[\]\\/]/g, '\\$&') + '\\s*$').exec(line);
    var ind = /^\s*/.exec(line)[0];
    this.insert(m ? m[1] + m[2] : ind + o[0] + line.slice(ind.length) + o[1], ls, le);
  };
  /* the scrubber: a slider for numbers, swatches for colours */
  EP.caret = function () {
    if (this.scrubbing || this.o.noScrub) return;
    var ta = this.ta; if (ta.selectionStart !== ta.selectionEnd) return this.hideScrub();
    var tk = tokenAt(ta.value, ta.selectionStart);
    if (this.lang === 'html' && tk && tk.kind === 'num' && !/style=|<style[\s\S]*$/.test(ta.value.slice(0, tk.start).slice(-400))) tk = null;
    if (!tk) return this.hideScrub();
    if (this.o.onCaret) this.o.onCaret(ta.selectionStart);
    this.showScrub(tk);
  };
  EP.caretXY = function (pos) {
    var v = this.ta.value, line = v.slice(0, pos).split('\n'), cs = getComputedStyle(this.ta), lh = parseFloat(cs.lineHeight) || 20, pl = parseFloat(cs.paddingLeft) || 0, pt = parseFloat(cs.paddingTop) || 0;
    var cw = this.cw || (this.cw = (function (ta) { var sp = document.createElement('span'); sp.style.cssText = 'position:absolute;visibility:hidden;white-space:pre;font:' + getComputedStyle(ta).font; sp.textContent = 'MMMMMMMMMM'; document.body.appendChild(sp); var w = sp.getBoundingClientRect().width / 10; sp.remove(); return w; })(this.ta));
    return { x: pl + line[line.length - 1].length * cw - this.ta.scrollLeft, y: pt + (line.length - 1) * lh - this.ta.scrollTop, lh: lh };
  };
  EP.showScrub = function (tk) {
    var self = this, el = this.scrubEl, p = this.caretXY(tk.start), aRect = this.area.getBoundingClientRect(), hRect = this.host.getBoundingClientRect();
    var top = p.y + aRect.top - hRect.top - 54; if (top < 4) top = p.y + aRect.top - hRect.top + p.lh + 6;
    el.style.left = Math.max(4, Math.min(hRect.width - 236, p.x + aRect.left - hRect.left - 40)) + 'px'; el.style.top = top + 'px';
    this.tok = tk;
    if (tk.kind === 'num') {
      el.className = 'ed-scrub num';
      el.innerHTML = '<span class="sc-v">' + tk.text + '</span><div class="sc-track" role="slider" aria-label="value" tabindex="0"><i></i><b></b></div><button class="sc-b" data-d="-1" aria-label="−">−</button><button class="sc-b" data-d="1" aria-label="+">+</button>';
      var track = el.querySelector('.sc-track'), x0 = 0, v0 = 0, step = stepFor(tk);
      var setV = function (nv) {
        var t = self.tok; nv = Math.round(nv / step) * step; var dec = step < 1 ? (String(step).split('.')[1] || '').length : 0;
        if (/^(px|%|vh|vw|rem|em|fr)$/.test(t.unit) || t.unit === '') { if (nv < 0 && !/^-/.test(t.text) && t.unit !== '') nv = 0; }
        var txt = nv.toFixed(dec).replace(/\.0+$/, '') + t.unit; if (txt === t.text) return;
        self.replaceRange(t.start, t.end, txt);
        t.end = t.start + txt.length; t.text = txt; t.value = nv; el.querySelector('.sc-v').textContent = txt;
        self.ta.setSelectionRange(t.start + Math.min(txt.length, 1), t.start + Math.min(txt.length, 1));
      };
      track.addEventListener('pointerdown', function (e) { e.preventDefault(); track.setPointerCapture(e.pointerId); self.scrubbing = true; x0 = e.clientX; v0 = self.tok.value; el.classList.add('drag'); });
      track.addEventListener('pointermove', function (e) { if (!self.scrubbing) return; var dx = e.clientX - x0, k = Math.abs(dx) > 120 ? 2 : 1; track.querySelector('b').style.transform = 'translateX(' + Math.max(-80, Math.min(80, dx)) + 'px)'; setV(v0 + Math.round(dx / 4) * step * k); });
      var end = function () { if (!self.scrubbing) return; self.scrubbing = false; el.classList.remove('drag'); track.querySelector('b').style.transform = ''; self.ta.focus(); };
      track.addEventListener('pointerup', end); track.addEventListener('pointercancel', end);
      track.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); setV(self.tok.value + step); } if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); setV(self.tok.value - step); } });
      Array.prototype.forEach.call(el.querySelectorAll('.sc-b'), function (b) { b.addEventListener('pointerdown', function (e) { e.preventDefault(); }); b.onclick = function () { setV(self.tok.value + step * +b.getAttribute('data-d')); }; });
    } else {
      el.className = 'ed-scrub col';
      var sw = ['#1B1B1F', '#FFFFFF', '#F4EBDD', '#7A4A2A', '#C0392B', '#E67E22', '#F1C40F', '#27AE60', '#1ABC9C', '#2E86DE', '#2C3E8F', '#8E44AD', '#E84393', '#95A5A6'];
      el.innerHTML = '<span class="sc-cur" style="background:' + tk.text + '"></span>' + sw.map(function (c) { return '<button class="sc-sw" data-c="' + c + '" style="background:' + c + '" aria-label="' + c + '"></button>'; }).join('') + '<label class="sc-pick" aria-label="colour"><input type="color" value="' + (/^#[0-9a-f]{6}$/i.test(tk.text) ? tk.text : '#000000') + '"></label>';
      var put = function (c) { var t = self.tok; self.replaceRange(t.start, t.end, c); t.end = t.start + c.length; t.text = c; el.querySelector('.sc-cur').style.background = c; };
      Array.prototype.forEach.call(el.querySelectorAll('.sc-sw'), function (b) { b.addEventListener('pointerdown', function (e) { e.preventDefault(); }); b.onclick = function () { put(b.getAttribute('data-c')); }; });
      var inp = el.querySelector('input'); inp.addEventListener('input', function () { self.scrubbing = true; put(inp.value); }); inp.addEventListener('change', function () { self.scrubbing = false; });
    }
    el.hidden = false;
  };
  EP.hideScrub = function () { if (!this.scrubbing) { this.scrubEl.hidden = true; this.tok = null; } };
  /* point at a piece of the code: the mirror uses this when you tap something on the page */
  EP.reveal = function (a, b) {
    var ta = this.ta, v = ta.value, line = v.slice(0, a).split('\n').length - 1, cs = getComputedStyle(ta), lh = parseFloat(cs.lineHeight) || 20;
    ta.focus({ preventScroll: true }); ta.setSelectionRange(a, b);
    ta.scrollTop = Math.max(0, line * lh - ta.clientHeight / 3); this.sync();
    var p = this.caretXY(a), q = this.caretXY(b);
    var m = this.markEl; m.hidden = false; var lines = v.slice(a, b).split('\n').length;
    m.style.top = (p.y + ta.scrollTop) + 'px'; m.style.left = '0'; m.style.height = (lines * lh) + 'px'; m.style.width = '100%';
    m.classList.remove('flash'); void m.offsetWidth; m.classList.add('flash'); this.sync();
    clearTimeout(this.mt); var self = this; this.mt = setTimeout(function () { m.hidden = true; }, 1600);
  };
  window.UXE = { Editor: Editor, hiHtml: hiHtml, hiCss: hiCss, tokenAt: tokenAt };
})();
