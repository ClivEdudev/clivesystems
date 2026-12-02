/* Clivo interface parts shared by the whole app: custom menus (right-click and press-and-hold instead of the
   browser's own), emoji picker, message formatting, small sounds. */
(function () {
  'use strict';
  var touch = window.matchMedia && matchMedia('(hover: none)').matches;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  /* the browser's own menu stays only in text fields; everywhere else Clivo shows its own */
  document.addEventListener('contextmenu', function (e) {
    var t = e.target;
    if (t.closest && t.closest('input,textarea,[contenteditable="true"],.native')) return;
    e.preventDefault();
  });

  /* ---------------- press and hold (touch) ---------------- */
  function hold(el, fn) {
    var timer = 0, x0 = 0, y0 = 0, fired = false;
    el.addEventListener('pointerdown', function (e) {
      fired = false;
      if (e.pointerType === 'mouse' || e.button) return;
      x0 = e.clientX; y0 = e.clientY;
      clearTimeout(timer);
      timer = setTimeout(function () { fired = true; setTimeout(function () { fired = false; }, 700); if (navigator.vibrate) navigator.vibrate(10); fn({ clientX: x0, clientY: y0, target: e.target, touch: true }); }, 460);
    });
    el.addEventListener('pointermove', function (e) { if (timer && (Math.abs(e.clientX - x0) > 9 || Math.abs(e.clientY - y0) > 9)) { clearTimeout(timer); timer = 0; } });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { el.addEventListener(ev, function () { clearTimeout(timer); timer = 0; }); });
    el.addEventListener('click', function (e) { if (fired) { e.preventDefault(); e.stopPropagation(); fired = false; } }, true);
    el.addEventListener('contextmenu', function (e) { if (e.target.closest && e.target.closest('input,textarea')) return; e.preventDefault(); e.stopPropagation(); if (!fired) fn(e); });
  }

  /* ---------------- menus ---------------- */
  var open = null;
  function closeMenu() {
    if (!open) return;
    var o = open; open = null;
    o.box.classList.remove('on'); o.bg.classList.remove('on');
    if (o.held) o.held.classList.remove('held');
    document.removeEventListener('keydown', o.key, true);
    window.removeEventListener('resize', closeMenu);
    setTimeout(function () { o.box.remove(); o.bg.remove(); }, 160);
    if (o.onClose) o.onClose();
  }
  /* items: [{ ic, t, act, danger, hint, sub: [...] , on: bool }] or '-' ; opts: { x, y, held, react: { list, pick, more, mine } , title } */
  function menu(items, opts) {
    closeMenu();
    opts = opts || {};
    var bg = document.createElement('div'); bg.className = 'cmb' + (opts.touch || touch ? ' dim' : '');
    var box = document.createElement('div'); box.className = 'cm'; box.setAttribute('role', 'menu');
    document.body.appendChild(bg); document.body.appendChild(box);
    var o = open = { box: box, bg: bg, held: opts.held, onClose: opts.onClose };
    if (opts.held) opts.held.classList.add('held');
    function render(list, back) {
      var h = '';
      if (opts.react && !back) h += '<div class="cmr">' + opts.react.list.map(function (e) { return '<button data-e="' + esc(e) + '" class="' + (opts.react.mine && opts.react.mine.indexOf(e) >= 0 ? 'on' : '') + '">' + emo(e) + '</button>'; }).join('') + (opts.react.more ? '<button data-more="1" class="more" aria-label="More">' + ICON('plus') + '</button>' : '') + '</div>';
      if (opts.title && !back) h += '<p class="cmt">' + esc(opts.title) + '</p>';
      if (back) h += '<button class="cmi back" data-back="1">' + ICON('back') + '<span>' + esc(back) + '</span></button><i class="cms"></i>';
      list.forEach(function (it, i) {
        if (!it) return;
        if (it === '-') { h += '<i class="cms"></i>'; return; }
        h += '<button class="cmi' + (it.danger ? ' warn' : '') + (it.on ? ' on' : '') + '" role="menuitem" data-i="' + i + '">' + (it.ic ? ICON(it.ic) : '<span class="ie">' + esc(it.e || '') + '</span>') + '<span>' + esc(it.t) + '</span>' + (it.hint ? '<small>' + esc(it.hint) + '</small>' : '') + (it.sub ? ICON('next', 'nx') : '') + (it.on ? ICON('check', 'nx') : '') + '</button>';
      });
      box.innerHTML = h;
      box.querySelectorAll('[data-i]').forEach(function (b) {
        b.onclick = function (e) {
          e.stopPropagation();
          var it = list[+b.getAttribute('data-i')];
          if (it.sub) { render(it.sub, it.t); place(); return; }
          closeMenu(); if (it.act) setTimeout(function () { it.act(); }, 0);
        };
      });
      var bk = box.querySelector('[data-back]'); if (bk) bk.onclick = function (e) { e.stopPropagation(); render(items); place(); };
      box.querySelectorAll('[data-e]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); var em = b.getAttribute('data-e'); closeMenu(); opts.react.pick(em); }; });
      var mo = box.querySelector('[data-more]'); if (mo) mo.onclick = function (e) { e.stopPropagation(); var r = mo.getBoundingClientRect(); closeMenu(); emojiPicker({ x: r.left, y: r.top, pick: opts.react.pick }); };
      var f = box.querySelector('.cmi'); if (f && !touch) f.focus({ preventScroll: true });
    }
    function place() {
      var W = window.innerWidth, H = window.innerHeight, r = { width: box.offsetWidth, height: box.offsetHeight };
      var x = opts.x != null ? opts.x : W / 2 - r.width / 2, y = opts.y != null ? opts.y : H / 2 - r.height / 2;
      if (x + r.width > W - 8) x = Math.max(8, W - r.width - 8);
      if (y + r.height > H - 8) y = Math.max(8, y - r.height);
      if (y + r.height > H - 8) y = Math.max(8, H - r.height - 8);
      box.style.left = Math.max(8, x) + 'px'; box.style.top = Math.max(8, y) + 'px';
    }
    render(items);
    place();
    requestAnimationFrame(function () { box.classList.add('on'); bg.classList.add('on'); });
    bg.addEventListener('pointerdown', function (e) { e.preventDefault(); closeMenu(); });
    bg.addEventListener('contextmenu', function (e) { e.preventDefault(); closeMenu(); });
    o.key = function (e) {
      var bs = Array.prototype.slice.call(box.querySelectorAll('.cmi')), i = bs.indexOf(document.activeElement);
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeMenu(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); (bs[i + 1] || bs[0]).focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); (bs[i - 1] || bs[bs.length - 1]).focus(); }
    };
    document.addEventListener('keydown', o.key, true);
    window.addEventListener('resize', closeMenu);
    return box;
  }

  /* ---------------- icons ---------------- */
  var IC = {
    plus: '<path d="M12 5v14M5 12h14"/>', back: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>', check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
    reply: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 6 6v4"/>', fwd: '<path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 0 0-6 6v4"/>',
    copy: '<rect x="8" y="8" width="13" height="13" rx="2.5"/><path d="M16 8V5.5A2.5 2.5 0 0 0 13.5 3h-8A2.5 2.5 0 0 0 3 5.5v8A2.5 2.5 0 0 0 5.5 16H8"/>',
    edit: '<path d="M4 20l4.5-1L19 8.5a2.1 2.1 0 0 0-3-3L5.5 16z"/>', trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    pin: '<path d="M9 4h6l-1 6 4 3v2H6v-2l4-3z"/><path d="M12 15v6"/>', unpin: '<path d="M9 4h6l-1 6 4 3v2H6v-2l4-3z"/><path d="M12 15v6M4 4l16 16"/>',
    flag: '<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>', ban: '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',
    bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>', mute: '<path d="M6 16v-5a6 6 0 0 1 9.5-4.9M18 11v5l2 2H8"/><path d="M10 21h4M3 3l18 18"/>',
    archive: '<rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9M10 13h4"/>',
    read: '<path d="M2 12.5l4.5 4.5L16 7"/><path d="M10 15.5l1.5 1.5L21 7"/>', unread: '<circle cx="12" cy="12" r="4" fill="currentColor"/><circle cx="12" cy="12" r="9"/>',
    select: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.3"/>',
    save: '<path d="M6 3h12v18l-6-4-6 4z"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>', link: '<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>',
    open: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>', down: '<path d="M12 4v12M6 11l6 6 6-6M5 20h14"/>',
    exit: '<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 17l-5-5 5-5M5 12h11"/>', search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    image: '<rect x="3" y="3.5" width="18" height="17" rx="2.5"/><circle cx="9" cy="9.5" r="2"/><path d="M21 16l-5-5L5 20.5"/>', text: '<path d="M5 6h14M5 12h14M5 18h9"/>',
    at: '<circle cx="12" cy="12" r="4"/><path d="M16 12v1.5a2.5 2.5 0 0 0 5 0V12a9 9 0 1 0-3.5 7.1"/>', clean: '<path d="M4 20h16M7 16l9-9 3 3-9 9H7z"/>',
    wall: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 15l5-5 4 4 3-3 6 6"/>', smile: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a4.5 4.5 0 0 0 7 0M9 9.5v.5M15 9.5v.5"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', play: '<path d="M7 5l12 7-12 7z" fill="currentColor"/>', pause: '<path d="M7 5h3v14H7zM14 5h3v14h-3z" fill="currentColor"/>',
    file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>', poll: '<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',
    silent: '<path d="M11 5L6 9H3v6h3l5 4z"/><path d="M22 9l-6 6M16 9l6 6"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/>'
  };
  function ICON(n, cls) { return '<svg class="i' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (IC[n] || '') + '</svg>'; }

  /* ---------------- emoji ---------------- */
  var EM = {
    '😀': '😀 😃 😄 😁 😆 😅 🤣 😂 🙂 🙃 😉 😊 😇 🥰 😍 🤩 😘 😗 😚 😋 😛 😜 🤪 😝 🤑 🤗 🤭 🫢 🤫 🤔 🫡 🤐 🤨 😐 😑 😶 🫥 😏 😒 🙄 😬 😮‍💨 🤥 😌 😔 😪 🤤 😴 😷 🤒 🤕 🤢 🤮 🥵 🥶 🥴 😵 🤯 🤠 🥳 🥸 😎 🤓 🧐 😕 🫤 😟 🙁 😮 😯 😲 😳 🥺 🥹 😦 😧 😨 😰 😥 😢 😭 😱 😖 😣 😞 😓 😩 😫 🥱 😤 😡 😠 🤬 😈 👿 💀 💩 🤡 👻 👽 🤖 😺 😸 😹 😻 😼 😽 🙀 😿 😾',
    '👋': '👋 🤚 🖐️ ✋ 🖖 👌 🤌 🤏 ✌️ 🤞 🫰 🤟 🤘 🤙 👈 👉 👆 👇 ☝️ 👍 👎 ✊ 👊 🤛 🤜 👏 🙌 🫶 👐 🤲 🤝 🙏 ✍️ 💅 🤳 💪 🧠 👀 👁️ 👅 👄 🫦 👶 🧒 👦 👧 🧑 👱 👨 🧔 👩 🧓 👴 👵 🙋 🙇 🤦 🤷 🧑‍🎓 🧑‍🏫 🧑‍💻 🧑‍🍳 🧑‍🎨 🦸 🧙 🧚 🕺 💃 👯 🧘 🏃 🚶',
    '❤️': '❤️ 🧡 💛 💚 🩵 💙 💜 🤎 🖤 🩶 🤍 💔 ❣️ 💕 💞 💓 💗 💖 💘 💝 💟 ☮️ ✝️ ☪️ 🕉️ ☯️ ✡️ 🔯 ♈ ♉ ♊ ♋ ♌ ♍ ♎ ♏ ♐ ♑ ♒ ♓ 🆗 🆒 🆕 🆓 💯 ✅ ☑️ ✔️ ❌ ❎ ➕ ➖ ➗ ✖️ ♾️ ‼️ ⁉️ ❓ ❔ ❕ ❗ 〰️ 💱 💲 ⚠️ 🚸 ⛔ 🚫 🔞 📵 🔕 🔇 💤 🌀 ♻️ 💠 🔱 ⭐ 🌟 ✨ ⚡ 🔥 💥 ☄️ 🎵 🎶',
    '🐶': '🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐨 🐯 🦁 🐮 🐷 🐸 🐵 🙈 🙉 🙊 🐔 🐧 🐦 🐤 🦆 🦅 🦉 🦇 🐺 🐗 🐴 🦄 🐝 🪱 🐛 🦋 🐌 🐞 🐜 🐢 🐍 🦎 🐙 🦑 🦀 🐠 🐟 🐬 🐳 🦈 🐊 🐅 🐆 🦓 🐘 🦒 🐪 🐫 🐑 🐐 🦌 🐕 🐈 🐓 🦚 🦜 🕊️ 🌵 🎄 🌲 🌳 🌴 🌱 🌿 ☘️ 🍀 🍁 🍂 🍃 🌷 🌹 🥀 🌺 🌸 🌼 🌻 🌞 🌝 🌚 🌙 ⭐ 🌍 🪐 ☀️ 🌤️ ⛅ 🌧️ ⛈️ 🌩️ ❄️ ☃️ 🌈 🌊',
    '🍉': '🍏 🍎 🍐 🍊 🍋 🍌 🍉 🍇 🍓 🫐 🍈 🍒 🍑 🥭 🍍 🥥 🥝 🍅 🍆 🥑 🥦 🥬 🥒 🌶️ 🫑 🌽 🥕 🧄 🧅 🥔 🍠 🥐 🥯 🍞 🥖 🫓 🧀 🥚 🍳 🥞 🧇 🥓 🥩 🍗 🍖 🌭 🍔 🍟 🍕 🥪 🌮 🌯 🥙 🧆 🥗 🍝 🍜 🍲 🍛 🍣 🍱 🥟 🍤 🍚 🍙 🍘 🍥 🥮 🍢 🍡 🍧 🍨 🍦 🥧 🧁 🍰 🎂 🍮 🍭 🍬 🍫 🍿 🍩 🍪 🌰 🥜 🍯 🥛 ☕ 🫖 🍵 🧃 🥤 🧋 🍶 🧊',
    '⚽': '⚽ 🏀 🏈 ⚾ 🥎 🎾 🏐 🏉 🥏 🎱 🏓 🏸 🏒 🥅 ⛳ 🏹 🎣 🥊 🥋 🛹 ⛸️ 🎿 🏆 🥇 🥈 🥉 🏅 🎖️ 🎗️ 🎫 🎟️ 🎪 🎭 🎨 🎬 🎤 🎧 🎼 🎹 🥁 🎷 🎺 🎸 🪕 🎻 🎲 ♟️ 🎯 🎳 🎮 🕹️ 🧩 🚗 🚕 🚌 🚎 🏎️ 🚓 🚑 🚒 🚲 🛵 🏍️ ✈️ 🚀 🛸 🚁 ⛵ 🚢 🚆 🚇 🗺️ 🏔️ ⛰️ 🏕️ 🏖️ 🏜️ 🏝️ 🏟️ 🏛️ 🏗️ 🏠 🏡 🏢 🏥 🏦 🏨 🏫 🕌 ⛪ 🕍 🗼 🗽',
    '💡': '⌚ 📱 💻 ⌨️ 🖥️ 🖨️ 🖱️ 💽 💾 💿 📷 📸 📹 🎥 📞 ☎️ 📺 📻 🎙️ ⏰ ⏳ ⌛ 📡 🔋 🔌 💡 🔦 🕯️ 💸 💵 💰 💳 💎 ⚖️ 🧰 🔧 🔨 ⚒️ 🛠️ ⛏️ 🔩 ⚙️ 🧲 🔫 💣 🔪 🛡️ 🔮 🧿 💊 💉 🧬 🔬 🔭 🧹 🧺 🧻 🧼 🛁 🔑 🗝️ 🚪 🛋️ 🛏️ 🧸 🎁 🎈 🎏 🎀 🎊 🎉 ✉️ 📩 📨 📦 📫 📮 📜 📃 📄 📑 📊 📈 📉 🗒️ 📆 📅 🗑️ 📁 📂 🗂️ 📰 📓 📔 📒 📕 📗 📘 📙 📚 📖 🔖 🔗 📎 📐 📏 📌 📍 ✂️ 🖊️ 🖋️ ✒️ 🖌️ 🖍️ 📝 ✏️ 🔍 🔒 🔓',
    '🇺🇿': '🇺🇿 🇰🇿 🇰🇬 🇹🇯 🇹🇲 🇦🇫 🇷🇺 🇹🇷 🇩🇪 🇬🇧 🇺🇸 🇫🇷 🇮🇹 🇪🇸 🇨🇳 🇯🇵 🇰🇷 🇮🇳 🇦🇪 🇸🇦 🇪🇬 🇵🇰 🇮🇷 🇦🇿 🇬🇪 🇺🇦 🇵🇱 🇨🇦 🇧🇷 🇦🇷 🇦🇺 🏳️ 🏴 🏁 🚩 🏳️‍🌈'
  };
  /* Clive's black wolf: custom emoji (:w-name:) and animated stickers (:wg-name:), drawn as SVG in wolf/ */
  var WOLF = ["happy", "grin", "laugh", "joy", "love", "kiss", "wink", "cool", "think", "wow", "shock", "sad", "cry", "angry", "sleepy", "shy", "smug", "awkward", "party", "dizzy", "howl", "thumbs", "wave", "heart"], WGIF = ["wave", "laugh", "love", "cry", "angry", "party", "sleepy", "howl", "thumbs", "wink", "dizzy", "heart"];
  var WRE = /:(wg?)-([a-z]+):/g;
  function wolfImg(kind, name, cls) { var ok = (kind === 'wg' ? WGIF : WOLF).indexOf(name) >= 0; if (!ok) return null; return '<img class="' + (cls || (kind === 'wg' ? 'cgif' : 'cem')) + '" src="wolf/' + (kind === 'wg' ? 'a/' : '') + name + '.svg" alt=":' + kind + '-' + name + ':" title="' + name + '" draggable="false" loading="lazy">'; }
  /* one emoji (or wolf token) as HTML, for reactions and buttons */
  function emo(e) { var m = /^:(wg?)-([a-z]+):$/.exec(e || ''); return (m && wolfImg(m[1], m[2])) || esc(e); }
  function isWolf(e) { return /^:wg?-[a-z]+:$/.test(e || ''); }
  function recent() { try { return JSON.parse(localStorage.getItem('clivo.emoji') || '[]'); } catch (e) { return []; } }
  function addRecent(e) { var r = recent().filter(function (x) { return x !== e; }); r.unshift(e); localStorage.setItem('clivo.emoji', JSON.stringify(r.slice(0, 32))); }
  function emojiPicker(opts) {
    closeMenu();
    var bg = document.createElement('div'); bg.className = 'cmb on';
    var box = document.createElement('div'); box.className = 'ep';
    var cats = ['🕘', 'W'].concat(opts.sticker ? ['GIF'] : []).concat(Object.keys(EM)), cur = recent().length ? '🕘' : 'W';
    document.body.appendChild(bg); document.body.appendChild(box);
    function grid(c) {
      if (c === 'GIF') return WGIF.map(function (n) { return '<button class="gifb" data-g=":wg-' + n + ':">' + wolfImg('wg', n) + '</button>'; }).join('');
      var l = c === '🕘' ? recent().filter(function (e) { return !/^:wg-/.test(e); }) : c === 'W' ? WOLF.map(function (n) { return ':w-' + n + ':'; }) : EM[c].split(' ');
      return l.map(function (e) { return '<button data-e="' + esc(e) + '"' + (isWolf(e) ? ' class="wb"' : '') + '>' + emo(e) + '</button>'; }).join('') || '<p class="muted">…</p>';
    }
    function tab(c) { return c === 'W' ? wolfImg('w', 'happy', 'cem tabw') : c === 'GIF' ? '<b class="gtab">GIF</b>' : c; }
    function draw() {
      box.innerHTML = '<div class="ept">' + cats.map(function (c) { return '<button data-c="' + c + '" class="' + (c === cur ? 'on' : '') + '" title="' + (c === 'W' ? 'Clive wolf' : c === 'GIF' ? 'GIF' : '') + '">' + tab(c) + '</button>'; }).join('') + '</div><div class="epg' + (cur === 'GIF' ? ' gifs' : cur === 'W' ? ' wolves' : '') + '">' + grid(cur) + '</div>';
      box.querySelectorAll('[data-c]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); cur = b.getAttribute('data-c'); draw(); }; });
      box.querySelectorAll('[data-g]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); opts.sticker(b.getAttribute('data-g')); shut(); }; });
      box.querySelectorAll('[data-e]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); var em = b.getAttribute('data-e'); addRecent(em); opts.pick(em); if (!opts.keep) shut(); }; });
    }
    function shut() { box.remove(); bg.remove(); document.removeEventListener('keydown', key, true); if (opts.onClose) opts.onClose(); }
    function key(e) { if (e.key === 'Escape') { e.stopPropagation(); shut(); } }
    draw();
    var W = window.innerWidth, H = window.innerHeight, r = box.getBoundingClientRect();
    var x = opts.x != null ? opts.x : (W - r.width) / 2, y = opts.y != null ? opts.y - r.height - 8 : (H - r.height) / 2;
    box.style.left = Math.max(8, Math.min(x, W - r.width - 8)) + 'px'; box.style.top = Math.max(8, Math.min(y, H - r.height - 8)) + 'px';
    bg.addEventListener('pointerdown', function (e) { e.preventDefault(); shut(); });
    document.addEventListener('keydown', key, true);
    return { close: shut };
  }

  /* ---------------- formatting: **bold** __italic__ ~~strike~~ `code` ```block``` ||spoiler|| @mention links ---------------- */
  function fmt(text, mentions, meId) {
    var keep = [];
    function stash(h) { keep.push(h); return '\u0000' + (keep.length - 1) + '\u0000'; }
    var s = String(text || '');
    s = s.replace(/```([\s\S]+?)```/g, function (_, c) { return stash('<pre>' + esc(c.replace(/^\n/, '')) + '</pre>'); });
    s = s.replace(/`([^`\n]+)`/g, function (_, c) { return stash('<code>' + esc(c) + '</code>'); });
    s = s.replace(WRE, function (all, k, n) { var h = wolfImg(k, n); return h ? stash(h) : all; });
    s = s.replace(/https?:\/\/[^\s<]+[^\s<.,;:!?)\]'"]/g, function (u) { return stash('<a href="' + esc(u) + '" target="_blank" rel="noopener nofollow" data-link="1">' + esc(u.length > 60 ? u.slice(0, 57) + '…' : u) + '</a>'); });
    (mentions || []).forEach(function (m) {
      if (!m || !m.n) return;
      var at = '@' + m.n;
      s = s.split(at).join(stash('<b class="men' + (m.id === meId ? ' me' : '') + '" data-prof="' + esc(m.id) + '">' + esc(at) + '</b>'));
    });
    s = esc(s);
    s = s.replace(/\*\*([^*\n][\s\S]*?)\*\*/g, '<b>$1</b>').replace(/__([^_\n][\s\S]*?)__/g, '<i>$1</i>').replace(/~~([^~\n][\s\S]*?)~~/g, '<s>$1</s>')
      .replace(/\|\|([^|\n][\s\S]*?)\|\|/g, '<span class="spo" data-spo="1">$1</span>').replace(/\n/g, '<br>');
    return s.replace(/\u0000(\d+)\u0000/g, function (_, i) { return keep[+i]; });
  }
  function plain(text) { return String(text || '').replace(/```|\*\*|__|~~|\|\||`/g, '').replace(WRE, function (all, k, n) { return (k === 'wg' ? WGIF : WOLF).indexOf(n) >= 0 ? '🐺' : all; }); }

  /* ---------------- sounds ---------------- */
  var ac = null;
  function sound(kind) {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      var notes = kind === 'send' ? [[880, 0, 0.07]] : kind === 'mention' ? [[660, 0, 0.09], [880, 0.1, 0.09], [1100, 0.2, 0.12]] : [[740, 0, 0.08], [990, 0.09, 0.12]];
      notes.forEach(function (n) {
        var o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime + n[1];
        o.type = 'sine'; o.frequency.value = n[0]; o.connect(g); g.connect(ac.destination);
        g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(kind === 'send' ? 0.05 : 0.09, t0 + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t0 + n[2]);
        o.start(t0); o.stop(t0 + n[2] + 0.02);
      });
    } catch (e) {}
  }

  function size(n) { return n < 1024 ? n + ' B' : n < 1048576 ? (n / 1024).toFixed(0) + ' KB' : (n / 1048576).toFixed(1) + ' MB'; }

  window.ClivoUI = { emo: emo, isWolf: isWolf, WOLF: WOLF, WGIF: WGIF, addIcons: function (m) { Object.keys(m).forEach(function (k) { if (!IC[k]) IC[k] = m[k]; }); }, menu: menu, closeMenu: closeMenu, hold: hold, icon: ICON, emojiPicker: emojiPicker, EM: EM, fmt: fmt, plain: plain, sound: sound, size: size, esc: esc, touch: touch, addRecent: addRecent };
})();
