/* Hisob: the exercise engine. Every task is generated, so a lesson never repeats itself.
   A task: { k: kind, p: prompt key, ex: expression, a: answer, how: [worked steps], sk: skill, ... }
   Kinds: num (type the answer), line (place it on a number line), scale (balance an equation),
   make (reach the target from tiles), frac (shade a fraction), pick (choose an option).
   Markup in expressions: {3/4} is a stacked fraction, ^2 a power, x the unknown, □ the gap.
   Words inside steps are {u, e, r} objects (Uzbek, English, Russian). */
(function () {
  'use strict';

  /* ---------- random numbers: seeded for the daily puzzle, free elsewhere ---------- */
  function rng(seed) {
    var a = seed >>> 0;
    var f = function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    return {
      f: f,
      i: function (lo, hi) { return lo + Math.floor(f() * (hi - lo + 1)); },
      p: function (arr) { return arr[Math.floor(f() * arr.length)]; },
      sh: function (arr) { var a2 = arr.slice(); for (var i = a2.length - 1; i > 0; i--) { var j = Math.floor(f() * (i + 1)), t = a2[i]; a2[i] = a2[j]; a2[j] = t; } return a2; },
      c: function (p) { return f() < p; }
    };
  }
  function hashStr(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

  /* ---------- small maths ---------- */
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function lcm(a, b) { return a / gcd(a, b) * b; }
  function fr(n, d) { if (d < 0) { n = -n; d = -d; } var g = gcd(n, d); return { n: n / g, d: d / g }; }
  function fs(f) { return f.d === 1 ? N(f.n) : '{' + (f.n < 0 ? '−' + (-f.n) : f.n) + '/' + f.d + '}'; }   /* a fraction as markup */
  function N(x) { x = Math.round(x * 1e6) / 1e6; return (x < 0 ? '−' : '') + String(Math.abs(x)); }          /* a number as markup, with a real minus sign */
  function P(x) { return x < 0 ? '(' + N(x) + ')' : N(x); }                                                   /* in brackets when negative */
  function W(u, e, r) { return { u: u, e: e, r: r }; }
  var BEC = W('chunki', 'because', 'потому что');

  /* ---------- skills ---------- */
  var SK = {};

  /* Unit 1: adding and taking away */
  SK.add = function (d, R) {
    var a, b;
    if (d === 1) { var a0 = R.i(0, 5); a = R.i(1, 4) * 10 + a0; b = R.i(1, 4) * 10 + R.i(0, 9 - a0); }
    else if (d === 2) { var x0 = R.i(3, 9); a = R.i(1, 6) * 10 + x0; b = R.i(1, 3) * 10 + R.i(10 - x0, 9); }
    else if (d === 3) { a = R.i(120, 870); b = R.i(15, 99); }
    else { a = R.i(150, 780); b = R.i(130, 690); }
    var t = Math.floor(b / 10) * 10, u = b - t;
    return { k: 'num', p: 'calc', ex: a + ' + ' + b, a: a + b, sk: 'add', how: u && t ? [a + ' + ' + b + ' = ' + a + ' + ' + t + ' + ' + u, '= ' + (a + t) + ' + ' + u + ' = ' + (a + b)] : [a + ' + ' + b + ' = ' + (a + b)] };
  };
  SK.sub = function (d, R) {
    var a, b;
    if (d === 1) { var b0 = R.i(0, 5); a = R.i(4, 9) * 10 + R.i(b0, 9); b = R.i(1, 3) * 10 + b0; }
    else if (d === 2) { var a0 = R.i(0, 6); a = R.i(4, 9) * 10 + a0; b = R.i(1, 3) * 10 + R.i(a0 + 1, 9); }
    else if (d === 3) { a = R.i(210, 950); b = R.i(25, 99); }
    else { a = R.i(400, 990); b = R.i(120, a - 60); }
    var t = Math.floor(b / 10) * 10, u = b - t;
    return { k: 'num', p: 'calc', ex: a + ' − ' + b, a: a - b, sk: 'sub', how: u && t ? [a + ' − ' + b + ' = ' + a + ' − ' + t + ' − ' + u, '= ' + (a - t) + ' − ' + u + ' = ' + (a - b)] : [a + ' − ' + b + ' = ' + (a - b)] };
  };
  SK.miss = function (d, R) {
    var a = d < 3 ? R.i(12, 48) : R.i(60, 340), b = d < 3 ? R.i(11, 45) : R.i(25, 260), c = a + b;
    if (R.c(0.5)) return { k: 'num', p: 'miss', ex: '□ + ' + b + ' = ' + c, a: a, sk: 'miss', how: ['□ = ' + c + ' − ' + b + ' = ' + a] };
    return { k: 'num', p: 'miss', ex: c + ' − □ = ' + a, a: b, sk: 'miss', how: ['□ = ' + c + ' − ' + a + ' = ' + b] };
  };
  SK.lsum = function (d, R) {
    var a = R.i(1, 6) * 5 + R.i(0, 4), b = R.i(1, 8) * 5 + (d > 2 ? R.i(0, 4) : 0); if (a + b > 100) b = 100 - a - R.i(1, 9);
    return { k: 'line', p: 'line', ex: a + ' + ' + b, sk: 'lsum', line: { lo: 0, hi: 100, step: 10, lab: 50, v: a + b, tol: 3 }, a: a + b, how: [a + ' + ' + b + ' = ' + (a + b)] };
  };

  /* Unit 2: times tables */
  SK.mul = function (d, R) {
    var a, b;
    if (d === 1) { a = R.i(2, 5); b = R.i(2, 9); } else if (d === 2) { a = R.i(6, 9); b = R.i(3, 9); } else if (d === 3) { a = R.i(6, 12); b = R.i(6, 12); } else { a = R.i(12, 39); b = R.i(3, 9); }
    if (R.c(0.5) && d < 4) { var t = a; a = b; b = t; }
    var how;
    if (a >= 10 && a % 10) { var tt = a - a % 10; how = [a + ' × ' + b + ' = ' + tt + ' × ' + b + ' + ' + (a % 10) + ' × ' + b, '= ' + tt * b + ' + ' + (a % 10) * b + ' = ' + a * b]; }
    else if (b > 5 && b < 10) how = [a + ' × ' + b + ' = ' + a + ' × 5 + ' + a + ' × ' + (b - 5), '= ' + a * 5 + ' + ' + a * (b - 5) + ' = ' + a * b];
    else how = [a + ' × ' + b + ' = ' + a * b];
    return { k: 'num', p: 'calc', ex: a + ' × ' + b, a: a * b, sk: 'mul', how: how };
  };
  SK.mmiss = function (d, R) {
    var a = R.i(d < 2 ? 2 : 3, d < 3 ? 9 : 12), b = R.i(2, d < 3 ? 9 : 12);
    return { k: 'num', p: 'miss', ex: a + ' × □ = ' + a * b, a: b, sk: 'mmiss', how: ['□ = ' + a * b + ' ÷ ' + a + ' = ' + b, [BEC, ' ' + a + ' × ' + b + ' = ' + a * b]] };
  };
  SK.pat = function (d, R) {
    var s = [], how;
    if (d === 1) { var a = R.i(1, 20), k = R.i(2, 9); for (var i = 0; i < 5; i++) s.push(a + k * i); how = ['+' + k + ' → ' + s[3] + ' + ' + k + ' = ' + s[4]]; }
    else if (d === 2) { var a2 = R.i(60, 120), k2 = R.i(3, 12); for (var j = 0; j < 5; j++) s.push(a2 - k2 * j); how = ['−' + k2 + ' → ' + s[3] + ' − ' + k2 + ' = ' + s[4]]; }
    else if (d === 3) { var a3 = R.i(1, 5), k3 = R.p([2, 3]); for (var m = 0; m < 5; m++) s.push(a3 * Math.pow(k3, m)); how = ['×' + k3 + ' → ' + s[3] + ' × ' + k3 + ' = ' + s[4]]; }
    else {
      if (R.c(0.5)) { var o = R.i(1, 4); for (var q = 0; q < 5; q++) s.push((q + o) * (q + o)); how = [o + '^2, ' + (o + 1) + '^2, ' + (o + 2) + '^2, ' + (o + 3) + '^2 → ' + (o + 4) + '^2 = ' + s[4]]; }
      else { var a4 = R.i(1, 9), st = R.i(1, 4); s.push(a4); for (var z = 1; z < 5; z++) s.push(s[z - 1] + st + z - 1); how = ['+' + st + ', +' + (st + 1) + ', +' + (st + 2) + ' → +' + (st + 3) + ' = ' + s[4]]; }
    }
    return { k: 'num', p: 'pat', ex: s.slice(0, 4).join(', ') + ', □', a: s[4], sk: 'pat', how: how };
  };
  SK.mcmp = function (d, R) {
    var a, b, c, e;
    do { a = R.i(3, d < 3 ? 9 : 12); b = R.i(3, d < 3 ? 9 : 12); c = R.i(3, d < 3 ? 9 : 12); e = R.i(3, d < 3 ? 9 : 12); } while (a * b === c * e || Math.abs(a * b - c * e) > (d < 3 ? 12 : 8) || (a === c && b === e) || (a === e && b === c));
    return { k: 'pick', p: 'big', opts: [a + ' × ' + b, c + ' × ' + e], a: a * b > c * e ? 0 : 1, sk: 'mcmp', how: [a + ' × ' + b + ' = ' + a * b, c + ' × ' + e + ' = ' + c * e] };
  };

  /* Unit 3: division */
  SK.div = function (d, R) {
    if (d === 4) { var m = R.i(3, 9), q = R.i(12, 99), n = m * q, big = Math.floor(q / 10) * 10 * m; return { k: 'num', p: 'calc', ex: n + ' ÷ ' + m, a: q, sk: 'div', how: [n + ' ÷ ' + m + ' = (' + big + ' + ' + (n - big) + ') ÷ ' + m, '= ' + big / m + ' + ' + (n - big) / m + ' = ' + q] }; }
    var dv = d === 1 ? R.i(2, 5) : d === 2 ? R.i(6, 9) : R.i(6, 12), qq = R.i(2, d === 3 ? 12 : 9);
    return { k: 'num', p: 'calc', ex: dv * qq + ' ÷ ' + dv, a: qq, sk: 'div', how: [dv * qq + ' ÷ ' + dv + ' = ' + qq, [BEC, ' ' + dv + ' × ' + qq + ' = ' + dv * qq]] };
  };
  SK.rem = function (d, R) {
    var m = R.i(3, d < 3 ? 6 : 9), q = R.i(3, d < 3 ? 9 : 15), r = R.i(1, m - 1), n = m * q + r;
    return { k: 'num', p: 'rem', ex: n + ' ÷ ' + m, a: r, sk: 'rem', how: [m + ' × ' + q + ' = ' + m * q, n + ' − ' + m * q + ' = ' + r] };
  };
  var RULE = {
    2: W('Oxirgi raqami juft bo‘lsa', 'If the last digit is even', 'Если последняя цифра чётная'),
    3: W('Raqamlari yig‘indisi 3 ga bo‘linsa', 'If its digits add up to a multiple of 3', 'Если сумма цифр делится на 3'),
    4: W('Oxirgi ikki raqami 4 ga bo‘linsa', 'If its last two digits divide by 4', 'Если две последние цифры делятся на 4'),
    5: W('Oxirgi raqami 0 yoki 5 bo‘lsa', 'If it ends in 0 or 5', 'Если оканчивается на 0 или 5'),
    9: W('Raqamlari yig‘indisi 9 ga bo‘linsa', 'If its digits add up to a multiple of 9', 'Если сумма цифр делится на 9')
  };
  SK.divby = function (d, R) {
    var m = R.p(d < 3 ? [2, 5, 3] : [3, 4, 9]), good, opts = [];
    do { good = R.i(12, d < 3 ? 99 : 999); } while (good % m);
    while (opts.length < 3) { var x = good + R.i(-20, 20); if (x > 10 && x % m && opts.indexOf(x) < 0) opts.push(x); }
    var all = R.sh(opts.concat([good])), ds = String(good).split('').reduce(function (s, c) { return s + +c; }, 0);
    var how = [[RULE[m], ' → ' + good]]; if (m === 3 || m === 9) how.push(String(good).split('').join(' + ') + ' = ' + ds);
    how.push(good + ' ÷ ' + m + ' = ' + good / m);
    return { k: 'pick', p: 'divby', pv: m, opts: all.map(String), a: all.indexOf(good), sk: 'divby', how: how };
  };

  /* Unit 4: what a fraction is */
  SK.shade = function (d, R) {
    var b = R.p(d < 2 ? [2, 3, 4] : [3, 4, 5, 6, 8]), a = R.i(1, b - 1); while (gcd(a, b) > 1) a = R.i(1, b - 1); var k = d < 2 ? 1 : R.p([1, 2, 2, 3]); if (b * k > 16) k = 2; if (b * k > 16) k = 1;
    var n = b * k, shape = n <= 12 && R.c(0.6) ? 'pie' : 'bar';
    return { k: 'frac', p: 'shade', ex: '{' + a + '/' + b + '}', frac: { a: a, b: b, n: n, shape: shape }, a: a * k, sk: 'shade', how: k > 1 ? ['{' + a + '/' + b + '} = {' + a * k + '/' + n + '}', [W(n + ' bo‘lakdan ' + a * k + ' tasi', a * k + ' of ' + n + ' parts', a * k + ' из ' + n + ' частей')]] : [[W(b + ' bo‘lakdan ' + a + ' tasi', a + ' of ' + b + ' parts', a + ' из ' + b + ' частей')]] };
  };
  SK.lfrac = function (d, R) {
    var b = R.p(d < 3 ? [2, 3, 4, 5] : [3, 4, 5, 6, 8]), hi = d >= 3 && R.c(0.5) ? 2 : 1, a = R.i(1, b * hi - 1); while (a === b || gcd(a, b) > 1) a = R.i(1, b * hi - 1);
    var v = a / b;
    return { k: 'line', p: 'line', ex: '{' + a + '/' + b + '}', sk: 'lfrac', line: { lo: 0, hi: hi, step: hi === 2 ? 0.5 : 0.5, lab: 1, v: v, tol: Math.max(0.05, 0.4 / b) * hi }, a: v, how: ['{' + a + '/' + b + '} = ' + a + ' ÷ ' + b + ' ≈ ' + N(Math.round(v * 100) / 100)] };
  };
  SK.fcmp = function (d, R) {
    var a, b, c, e;
    do {
      if (d === 1) { b = e = R.i(4, 9); a = R.i(1, b - 1); c = R.i(1, b - 1); }
      else if (d === 2) { a = c = R.i(1, 4); b = R.i(a + 1, 9); e = R.i(a + 1, 9); }
      else { b = R.i(3, 9); e = R.i(3, 9); a = R.i(1, b - 1); c = R.i(1, e - 1); }
    } while (a * e === c * b || (d === 4 && Math.abs(a / b - c / e) > 0.12) || (d === 3 && b === e));
    var L = lcm(b, e), how = b === e ? [W('Maxraj bir xil — suratni solishtiramiz', 'Same bottom — compare the tops', 'Знаменатели равны — сравниваем числители')] : a === c ? [W('Surat bir xil — maxraji kichigi katta', 'Same top — the smaller bottom is bigger', 'Числители равны — больше та, где знаменатель меньше')] : ['{' + a + '/' + b + '} = {' + a * L / b + '/' + L + '}', '{' + c + '/' + e + '} = {' + c * L / e + '/' + L + '}'];
    return { k: 'pick', p: 'big', opts: ['{' + a + '/' + b + '}', '{' + c + '/' + e + '}'], a: a / b > c / e ? 0 : 1, sk: 'fcmp', how: how };
  };
  SK.fof = function (d, R) {
    var b = R.p([2, 3, 4, 5, 6, 8, 10]), a = d < 2 ? 1 : R.i(1, b - 1), k = R.i(2, d < 3 ? 6 : 12), n = b * k;
    return { k: 'num', p: 'calc', ex: W(n + ' ning {' + a + '/' + b + '} qismi', '{' + a + '/' + b + '} of ' + n, '{' + a + '/' + b + '} от ' + n), a: a * k, sk: 'fof', how: [n + ' ÷ ' + b + ' = ' + k, k + ' × ' + a + ' = ' + a * k] };
  };

  /* Unit 5: working with fractions */
  SK.fadd = function (d, R) {
    var b, e, a, c, minus = d === 4 && R.c(0.6);
    if (d === 1) { b = e = R.i(3, 12); a = R.i(1, b - 2); c = R.i(1, b - a - 1); }
    else if (d === 2) { b = R.p([2, 3, 4, 5]); e = b * R.p([2, 3]); a = R.i(1, b - 1); c = R.i(1, e - 1); }
    else { do { b = R.i(2, 7); e = R.i(2, 7); } while (b === e || e % b === 0 || b % e === 0); a = R.i(1, b - 1); c = R.i(1, e - 1); }
    if (minus && a / b < c / e) { var t1 = a, t2 = b; a = c; b = e; c = t1; e = t2; }
    if (minus && a * e === c * b) { a = b - 1; c = 1; e = b + 1; }
    var L = lcm(b, e), top = minus ? a * L / b - c * L / e : a * L / b + c * L / e, res = fr(top, L), sign = minus ? ' − ' : ' + ';
    var how = b === e ? ['{' + a + '/' + b + '}' + sign + '{' + c + '/' + e + '} = {' + top + '/' + L + '}'] : ['{' + a + '/' + b + '}' + sign + '{' + c + '/' + e + '} = {' + a * L / b + '/' + L + '}' + sign + '{' + c * L / e + '/' + L + '}', '= {' + top + '/' + L + '}'];
    if (res.d !== L) how.push('= ' + fs(res));
    return { k: 'num', p: 'calc', ex: '{' + a + '/' + b + '}' + sign + '{' + c + '/' + e + '}', a: res, keys: '/', sk: 'fadd', how: how };
  };
  SK.fmul = function (d, R) {
    var a = R.i(1, 5), b = R.i(a + 1, 9), c = R.i(1, 5), e = R.i(c + 1, 9), div = d === 4 && R.c(0.5);
    if (div) { var top = a * e, bot = b * c, r1 = fr(top, bot); return { k: 'num', p: 'calc', ex: '{' + a + '/' + b + '} ÷ {' + c + '/' + e + '}', a: r1, keys: '/', sk: 'fmul', how: ['{' + a + '/' + b + '} ÷ {' + c + '/' + e + '} = {' + a + '/' + b + '} × {' + e + '/' + c + '}', '= {' + top + '/' + bot + '}' + (r1.d !== bot || r1.n !== top ? ' = ' + fs(r1) : '')] }; }
    var r = fr(a * c, b * e);
    return { k: 'num', p: 'calc', ex: '{' + a + '/' + b + '} × {' + c + '/' + e + '}', a: r, keys: '/', sk: 'fmul', how: [[W('Surat × surat, maxraj × maxraj', 'Top × top, bottom × bottom', 'Числитель × числитель, знаменатель × знаменатель')], '{' + a + '/' + b + '} × {' + c + '/' + e + '} = {' + a * c + '/' + b * e + '}' + (r.n !== a * c ? ' = ' + fs(r) : '')] };
  };
  SK.simp = function (d, R) {
    var b = R.i(3, 9), a = R.i(1, b - 1); while (gcd(a, b) > 1) a = R.i(1, b - 1);
    var k = R.i(2, d < 3 ? 4 : 9), g = k;
    return { k: 'num', p: 'simp', ex: '{' + a * k + '/' + b * k + '}', a: { n: a, d: b }, simp: true, keys: '/', sk: 'simp', how: [[W('Ikkalasini ' + g + ' ga bo‘lamiz', 'Divide both by ' + g, 'Делим оба на ' + g)], '{' + a * k + '/' + b * k + '} = {' + a + '/' + b + '}'] };
  };

  /* Unit 6: decimals and percentages */
  SK.dec = function (d, R) {
    var a, b, op, res;
    if (d === 1) { a = R.i(11, 89) / 10; b = R.i(11, 89) / 10; op = R.c(0.6) ? '+' : '−'; }
    else if (d === 2) { a = R.i(105, 899) / 100; b = R.i(11, 89) / 10; op = R.c(0.5) ? '+' : '−'; }
    else if (d === 3) { a = R.i(12, 999) / 100; b = R.p([10, 100, 0.1]); op = '×'; }
    else { a = R.i(12, 95) / 10; b = R.i(2, 9); op = '×'; }
    if (op === '−' && a < b) { var t = a; a = b; b = t; }
    res = op === '+' ? a + b : op === '−' ? a - b : a * b; res = Math.round(res * 1000) / 1000;
    var how = op === '×' && (b === 10 || b === 100) ? [[W('Vergul ' + (b === 10 ? 1 : 2) + ' xona o‘ngga', 'Move the point ' + (b === 10 ? 1 : 2) + ' place' + (b === 10 ? '' : 's') + ' right', 'Запятая на ' + (b === 10 ? 1 : 2) + ' знак' + (b === 10 ? '' : 'а') + ' вправо')], N(a) + ' × ' + b + ' = ' + N(res)] :
      op === '×' && b === 0.1 ? [[W('Vergul 1 xona chapga', 'Move the point 1 place left', 'Запятая на 1 знак влево')], N(a) + ' × 0.1 = ' + N(res)] : [N(a) + ' ' + op + ' ' + N(b) + ' = ' + N(res)];
    return { k: 'num', p: 'calc', ex: N(a) + ' ' + op + ' ' + N(b), a: res, keys: '.', sk: 'dec', how: how };
  };
  SK.pct = function (d, R) {
    var p, n;
    if (d === 1) { p = R.p([50, 25, 10]); n = R.i(2, 20) * (p === 25 ? 4 : 10); }
    else if (d === 2) { p = R.p([20, 75, 5, 30]); n = R.i(2, 20) * 20; }
    else if (d === 3) { p = R.p([15, 35, 45, 12]); n = R.i(2, 12) * 20; if (p === 12) n = R.i(1, 9) * 50; }
    else {
      if (R.c(0.5)) { var whole = R.p([20, 40, 50, 80, 200, 250]), pp = R.p([10, 20, 25, 40, 60, 75]), part = whole * pp / 100; return { k: 'num', p: 'pctof', ex: W(part + ' son ' + whole + ' ning necha %?', part + ' is what % of ' + whole + '?', part + ' — это сколько % от ' + whole + '?'), a: pp, sk: 'pct', how: [part + ' ÷ ' + whole + ' = ' + N(part / whole), N(part / whole) + ' × 100 = ' + pp + '%'] }; }
      p = R.p([10, 20, 15, 25]); n = R.i(4, 30) * 20;
      var up = n + n * p / 100; return { k: 'num', p: 'calc', ex: n + ' + ' + p + '%', a: up, sk: 'pct', how: [p + '% · ' + n + ' = ' + n * p / 100, n + ' + ' + n * p / 100 + ' = ' + up] };
    }
    var res = Math.round(n * p) / 100, how = p === 10 ? [n + ' ÷ 10 = ' + N(res)] : p === 50 ? [n + ' ÷ 2 = ' + N(res)] : p === 25 ? [n + ' ÷ 4 = ' + N(res)] : ['10% → ' + N(n / 10), p + '% = ' + N(n / 10) + ' × ' + N(p / 10) + ' = ' + N(res)];
    return { k: 'num', p: 'calc', ex: W(n + ' ning ' + p + '%', p + '% of ' + n, p + '% от ' + n), a: res, keys: '.', sk: 'pct', how: how };
  };
  SK.ldec = function (d, R) {
    if (d >= 3 && R.c(0.5)) { var pc = R.i(1, 19) * 5; return { k: 'line', p: 'line', ex: pc + '%', sk: 'ldec', line: { lo: 0, hi: 1, step: 0.1, lab: 0.5, v: pc / 100, tol: 0.04, pct: 1 }, a: pc / 100, how: [pc + '% = ' + N(pc / 100)] }; }
    var v = d < 2 ? R.i(1, 9) / 10 : R.i(5, 95) / 100;
    return { k: 'line', p: 'line', ex: N(v), sk: 'ldec', line: { lo: 0, hi: 1, step: 0.1, lab: 0.5, v: v, tol: d < 2 ? 0.04 : 0.03 }, a: v, how: [N(v) + ' = ' + Math.round(v * 100) + '/100'] };
  };
  SK.dcmp = function (d, R) {
    var pairs = [
      function () { var a = R.i(2, 9) / 10, b = Math.round((a - R.i(1, 9) / 100 + (R.c(0.5) ? 0.1 : 0)) * 100) / 100; return [N(a), N(b), a, b, [N(a) + ' = ' + N(a.toFixed(2)) , N(b)]]; },
      function () { var b = R.p([2, 4, 5]), a = R.i(1, b - 1), v = a / b, w = Math.round((v + R.p([-1, 1]) * R.i(2, 8) / 100) * 100) / 100; return ['{' + a + '/' + b + '}', N(w), v, w, ['{' + a + '/' + b + '} = ' + N(v)]]; },
      function () { var p = R.i(2, 9) * 10 + R.p([0, 5]), w = Math.round((p / 100 + R.p([-1, 1]) * R.i(1, 6) / 100) * 100) / 100; return [p + '%', N(w), p / 100, w, [p + '% = ' + N(p / 100)]]; }
    ];
    var x; do { x = R.p(d < 2 ? [pairs[0]] : d < 3 ? pairs.slice(0, 2) : pairs)(); } while (x[2] === x[3] || x[3] <= 0);
    return { k: 'pick', p: 'big', opts: [x[0], x[1]], a: x[2] > x[3] ? 0 : 1, sk: 'dcmp', how: x[4] };
  };

  /* Unit 7: negative numbers */
  SK.lneg = function (d, R) {
    var v, ex, how;
    if (d === 1) { v = R.i(-9, -1); ex = N(v); how = [N(v)]; }
    else if (d === 2) { var a = R.i(-9, -2), b = R.i(1, 12); v = a + b; ex = N(a) + ' + ' + b; how = [N(a) + ' + ' + b + ' = ' + N(v)]; }
    else if (d === 3) { v = R.i(-19, -1) / 2; if (v === Math.round(v)) v -= 0.5; ex = N(v); how = [N(v)]; }
    else { var e = R.i(-3, -1), c = R.i(2, Math.floor(10 / -e)); v = c * e; ex = c + ' × ' + P(e); how = [c + ' × ' + P(e) + ' = ' + N(v)]; }
    return { k: 'line', p: 'line', ex: ex, sk: 'lneg', line: { lo: -10, hi: 10, step: 1, lab: 5, v: v, tol: 0.35 }, a: v, how: how };
  };
  SK.neg = function (d, R) {
    var a, b, ex, v, how;
    if (d === 1) { a = R.i(-12, -2); b = R.i(2, 15); v = a + b; ex = N(a) + ' + ' + b; how = [N(a) + ' + ' + b + ' = ' + N(v), [W(b + ' qadam o‘ngga', b + ' steps right', b + ' шагов вправо')]]; }
    else if (d === 2) { a = R.i(2, 15); b = R.i(a + 1, a + 15); v = a - b; ex = a + ' − ' + b; how = [a + ' − ' + b + ' = −(' + b + ' − ' + a + ') = ' + N(v)]; }
    else if (d === 3) { a = R.i(-9, -2); b = R.i(2, 9) * (R.c(0.5) ? -1 : 1); v = a * b; ex = N(a) + ' × ' + P(b); how = [[W(b < 0 ? 'Minus × minus = plyus' : 'Minus × plyus = minus', b < 0 ? 'minus × minus = plus' : 'minus × plus = minus', b < 0 ? 'минус × минус = плюс' : 'минус × плюс = минус')], N(a) + ' × ' + P(b) + ' = ' + N(v)]; }
    else { var q = R.i(2, 6), m = R.i(2, 5), c = R.i(-9, -2); a = -q * m; v = a / -m + c; ex = N(a) + ' ÷ ' + P(-m) + ' + ' + P(c); how = [N(a) + ' ÷ ' + P(-m) + ' = ' + q, q + ' + ' + P(c) + ' = ' + N(v)]; }
    return { k: 'num', p: 'calc', ex: ex, a: v, keys: '-', sk: 'neg', how: how };
  };
  SK.ncmp = function (d, R) {
    var a, b; do { a = d < 3 ? R.i(-12, -1) : R.i(-12, -1) + (R.c(0.5) ? 0.5 : 0); b = d < 2 ? R.i(-12, -1) : d < 3 ? R.i(-12, 5) : R.i(-12, -1) + (R.c(0.5) ? 0.5 : 0); } while (a === b);
    return { k: 'pick', p: 'big', opts: [N(a), N(b)], a: a > b ? 0 : 1, sk: 'ncmp', how: [[W('Nolga yaqinroq manfiy son kattaroq', 'The negative number closer to zero is bigger', 'Отрицательное число ближе к нулю больше')], (a > b ? N(a) + ' > ' + N(b) : N(b) + ' > ' + N(a))] };
  };

  /* Unit 8: equations */
  SK.scale = function (d, R) {
    var x = R.i(2, d < 3 ? 9 : 6), a, b, c, e;
    if (d === 1) { a = 1; b = R.i(1, 8); c = 0; e = x + b; }
    else if (d === 2) { a = R.i(2, 4); b = 0; c = 0; e = a * x; }
    else if (d === 3) { a = R.i(2, 3); b = R.i(1, 6); c = 0; e = a * x + b; }
    else { c = R.i(1, 2); a = c + R.i(1, 2); b = R.i(1, 5); e = (a - c) * x + b; }
    return { k: 'scale', p: 'scale', scale: { a: a, b: b, c: c, d: e }, a: x, sk: 'scale', how: eqHow(a, b, c, e, x) };
  };
  function eqStr(a, b, c, e) { var L = (a ? (a === 1 ? '' : a) + 'x' : '') + (b ? (a ? ' + ' : '') + b : '') || '0', Rr = (c ? (c === 1 ? '' : c) + 'x' : '') + (e ? (c ? ' + ' : '') + e : '') || '0'; return L + ' = ' + Rr; }
  function eqHow(a, b, c, e, x) {
    var s = []; if (c) s.push((a - c === 1 ? '' : a - c) + 'x + ' + b + ' = ' + e);
    var k = a - c; if (b) s.push((k === 1 ? '' : k) + 'x = ' + e + ' − ' + b + ' = ' + (e - b)); if (k > 1) s.push('x = ' + (e - b) + ' ÷ ' + k + ' = ' + x);
    if (!s.length) s.push('x = ' + x); return s;
  }
  SK.solve = function (d, R) {
    var x = R.i(2, 12), a, b, c, ex, how;
    if (d === 1) { b = R.i(3, 20); if (R.c(0.5)) { ex = 'x + ' + b + ' = ' + (x + b); how = ['x = ' + (x + b) + ' − ' + b + ' = ' + x]; } else { x += b; ex = 'x − ' + b + ' = ' + (x - b); how = ['x = ' + (x - b) + ' + ' + b + ' = ' + x]; } }
    else if (d === 2) { a = R.i(2, 9); if (R.c(0.5)) { ex = a + 'x = ' + a * x; how = ['x = ' + a * x + ' ÷ ' + a + ' = ' + x]; } else { ex = '{x/' + a + '} = ' + x; x = x * a; how = ['x = ' + x / a + ' × ' + a + ' = ' + x]; } }
    else if (d === 3) { a = R.i(2, 6); b = R.i(1, 15); var neg = R.c(0.4); c = neg ? a * x - b : a * x + b; ex = a + 'x ' + (neg ? '−' : '+') + ' ' + b + ' = ' + c; how = [a + 'x = ' + c + (neg ? ' + ' : ' − ') + b + ' = ' + a * x, 'x = ' + a * x + ' ÷ ' + a + ' = ' + x]; }
    else { a = R.i(2, 5); b = R.i(1, 6); c = a * (x + b); ex = a + '(x + ' + b + ') = ' + c; how = ['x + ' + b + ' = ' + c + ' ÷ ' + a + ' = ' + (x + b), 'x = ' + (x + b) + ' − ' + b + ' = ' + x]; }
    return { k: 'num', p: 'solve', ex: ex, a: x, sk: 'solve', how: how };
  };

  /* Unit 9: powers and roots */
  SK.pow = function (d, R) {
    var b, n, v, ex, how;
    if (d === 1) { b = R.i(2, 12); ex = b + '^2'; v = b * b; how = [b + '^2 = ' + b + ' × ' + b + ' = ' + v]; }
    else if (d === 2) { if (R.c(0.5)) { b = R.i(2, 5); ex = b + '^3'; v = b * b * b; how = [b + '^3 = ' + b + ' × ' + b + ' × ' + b + ' = ' + v]; } else { n = R.i(2, 5); ex = '10^' + n; v = Math.pow(10, n); how = ['10^' + n + ' = 1' + new Array(n + 1).join('0') + ' (' + n + ' × 0)']; } }
    else if (d === 3) { if (R.c(0.5)) { n = R.i(3, 10); ex = '2^' + n; v = Math.pow(2, n); how = ['2^' + n + ' = 2^' + (n - 1) + ' × 2 = ' + v / 2 + ' × 2 = ' + v]; } else { b = R.i(4, 15); ex = '√' + b * b; v = b; how = ['√' + b * b + ' = ' + b, [BEC, ' ' + b + '^2 = ' + b * b]]; } }
    else { if (R.c(0.5)) { b = R.i(2, 9); ex = '(−' + b + ')^2'; v = b * b; how = ['(−' + b + ') × (−' + b + ') = ' + v]; } else { b = R.i(2, 9); n = R.i(2, 4); ex = '√' + b * b + ' × ' + n + '^2'; v = b * n * n; how = ['√' + b * b + ' = ' + b, n + '^2 = ' + n * n, b + ' × ' + n * n + ' = ' + v]; } }
    return { k: 'num', p: 'calc', ex: ex, a: v, sk: 'pow', how: how };
  };
  SK.est = function (d, R) {
    var n; do { n = R.i(5, d < 3 ? 60 : 140); } while (Math.sqrt(n) === Math.round(Math.sqrt(n)));
    var r = Math.sqrt(n), f = Math.floor(r), lo = Math.max(0, f - 2), hi = lo + 5;
    return { k: 'line', p: 'line', ex: '√' + n, sk: 'est', line: { lo: lo, hi: hi, step: 1, lab: 1, v: r, tol: 0.3 }, a: r, how: [f + '^2 = ' + f * f + ', ' + (f + 1) + '^2 = ' + (f + 1) * (f + 1), '√' + n + ' ≈ ' + N(Math.round(r * 100) / 100)] };
  };
  SK.pcmp = function (d, R) {
    var pairs = [[2, 5, 5, 2], [3, 4, 4, 3], [2, 6, 6, 2], [2, 10, 10, 2], [3, 5, 5, 3], [2, 3, 3, 2], [4, 5, 5, 4], [2, 8, 8, 2], [3, 3, 2, 5], [5, 3, 3, 5]], p = R.p(pairs);
    if (R.c(0.5)) p = [p[2], p[3], p[0], p[1]];
    var A = Math.pow(p[0], p[1]), B = Math.pow(p[2], p[3]); if (A === B) return SK.pcmp(d, R);
    return { k: 'pick', p: 'big', opts: [p[0] + '^' + p[1], p[2] + '^' + p[3]], a: A > B ? 0 : 1, sk: 'pcmp', how: [p[0] + '^' + p[1] + ' = ' + A, p[2] + '^' + p[3] + ' = ' + B] };
  };

  /* Unit 10: order of operations */
  SK.ord = function (d, R) {
    var a = R.i(2, 9), b = R.i(2, 9), c = R.i(2, 9), e, ex, v, how, wrong;
    if (d === 1) { ex = a + ' + ' + b + ' × ' + c; v = a + b * c; wrong = (a + b) * c; how = [[W('Avval ko‘paytirish', 'Multiply first', 'Сначала умножение')], b + ' × ' + c + ' = ' + b * c, a + ' + ' + b * c + ' = ' + v]; }
    else if (d === 2) { if (R.c(0.5)) { ex = '(' + a + ' + ' + b + ') × ' + c; v = (a + b) * c; wrong = a + b * c; how = [[W('Avval qavs', 'Brackets first', 'Сначала скобки')], a + ' + ' + b + ' = ' + (a + b), (a + b) + ' × ' + c + ' = ' + v]; } else { e = R.i(2, 6); ex = a * b + ' − ' + c + ' × ' + e; if (a * b <= c * e) { ex = c * e + a * b + ' − ' + c + ' × ' + e; v = a * b; wrong = (c * e + a * b - c) * e; how = [c + ' × ' + e + ' = ' + c * e, (c * e + a * b) + ' − ' + c * e + ' = ' + v]; } else { v = a * b - c * e; wrong = (a * b - c) * e; how = [c + ' × ' + e + ' = ' + c * e, a * b + ' − ' + c * e + ' = ' + v]; } } }
    else if (d === 3) { e = R.i(2, 4); var q = c * e; ex = (q * b + a) + ' − ' + q + ' ÷ ' + c + ' × ' + b; v = q * b + a - e * b; wrong = null; how = [q + ' ÷ ' + c + ' = ' + e, e + ' × ' + b + ' = ' + e * b, (q * b + a) + ' − ' + e * b + ' = ' + v]; }
    else { var s = R.i(1, 3), t = R.i(1, 3); e = R.i(5, 20); ex = a + ' × (' + s + ' + ' + t + ')^2 − ' + e; v = a * (s + t) * (s + t) - e; wrong = (a * (s + t)) * (a * (s + t)) - e; how = [s + ' + ' + t + ' = ' + (s + t), (s + t) + '^2 = ' + (s + t) * (s + t), a + ' × ' + (s + t) * (s + t) + ' = ' + a * (s + t) * (s + t), a * (s + t) * (s + t) + ' − ' + e + ' = ' + v]; }
    return { k: 'num', p: 'calc', ex: ex, a: v, keys: v < 0 ? '-' : '', sk: 'ord', how: how, wrong: wrong };
  };
  SK.opick = function (d, R) {
    var t; do { t = SK.ord(Math.min(d, 2), R); } while (t.wrong == null || t.wrong === t.a);
    var opts = R.sh([t.a, t.wrong]);
    return { k: 'pick', p: 'which', ex: t.ex, opts: opts.map(N), a: opts.indexOf(t.a), sk: 'opick', how: t.how };
  };

  /* make the target: tiles and + − × ÷ */
  var OPS = { '+': function (a, b) { return a + b; }, '−': function (a, b) { return a - b; }, '×': function (a, b) { return a * b; }, '÷': function (a, b) { return a / b; } };
  function okStep(op, a, b) { var r = OPS[op](a, b); return r > 0 && r === Math.round(r) && r < 100000 && !(op === '÷' && b === 1) && !(op === '×' && (a === 1 || b === 1)); }
  function build(R, nums, ops, steps, lo, hi) {
    /* a chain: start from one tile, then fold in another tile at every step, so every step of the solution counts */
    for (var tries = 0; tries < 600; tries++) {
      var pool = R.sh(nums), cur = pool.pop(), sol = [], n = R.i(steps[0], steps[1]);
      for (var s = 0; s < n && pool.length; s++) {
        var x = pool.pop(), a = Math.max(cur, x), b = Math.min(cur, x), op = R.p(ops);
        if (!okStep(op, a, b)) op = okStep('×', a, b) && R.c(0.5) ? '×' : '+';
        cur = OPS[op](a, b); sol.push(a + ' ' + op + ' ' + b + ' = ' + cur);
      }
      if (cur >= lo && cur <= hi && nums.indexOf(cur) < 0 && sol.length >= steps[0]) return { target: cur, sol: sol };
    }
    return null;
  }
  SK.make = function (d, R, ops) {
    ops = ops || (d < 2 ? ['+', '−'] : ['+', '−', '×']);
    for (;;) {
      var n = d < 3 ? 3 : 4, nums = []; for (var i = 0; i < n; i++) nums.push(R.i(1, d < 3 ? 9 : 12));
      var b = build(R, nums, ops, [n - 1, n - 1], 10, d < 3 ? 60 : 150);
      if (b) return { k: 'make', p: 'make', make: { nums: nums, target: b.target, ops: ['+', '−', '×', '÷'] }, a: b.target, sk: 'make', how: b.sol };
    }
  };
  SK.mkdiv = function (d, R) { return Object.assign(SK.make(Math.max(d, 3), R, ['×', '÷', '+', '÷']), { sk: 'mkdiv' }); };
  SK.mkall = function (d, R) { return Object.assign(SK.make(Math.max(d, 3), R, ['+', '−', '×', '÷']), { sk: 'mkall' }); };

  /* ---------- the course: ten units of four lessons ---------- */
  var UNITS = [
    { id: 'u1', sym: '+', c: '#FF7A2F', t: W('Qo‘shish va ayirish', 'Adding and taking away', 'Сложение и вычитание'), s: W('Ikki va uch xonali sonlar, yetishmayotgan son', 'Two- and three-digit numbers, the missing number', 'Двух- и трёхзначные числа, пропущенное число'), mix: [['add', 1], ['sub', 1], ['lsum', 1], ['miss', 2], ['make', 2]] },
    { id: 'u2', sym: '×', c: '#E5484D', t: W('Ko‘paytirish', 'Times tables', 'Таблица умножения'), s: W('Jadval, naqshlar, qaysi biri katta', 'Tables, patterns, which is bigger', 'Таблица, закономерности, что больше'), mix: [['mul', 1], ['mmiss', 1], ['pat', 1], ['mcmp', 2], ['make', 3]] },
    { id: 'u3', sym: '÷', c: '#D6409F', t: W('Bo‘lish', 'Division', 'Деление'), s: W('Bo‘lish, qoldiq, bo‘linish belgilari', 'Sharing, remainders, divisibility rules', 'Деление, остаток, признаки делимости'), mix: [['div', 1], ['rem', 1], ['divby', 2], ['mkdiv', 3]] },
    { id: 'u4', sym: '½', c: '#8E4EC6', t: W('Kasr nima', 'What a fraction is', 'Что такое дробь'), s: W('Bo‘yash, sonlar o‘qi, solishtirish', 'Shading, the number line, comparing', 'Закрашивание, числовая прямая, сравнение'), mix: [['shade', 1], ['lfrac', 1], ['fcmp', 1], ['fof', 2]] },
    { id: 'u5', sym: '¾', c: '#3E63DD', t: W('Kasrlar bilan amallar', 'Working with fractions', 'Действия с дробями'), s: W('Qo‘shish, qisqartirish, ko‘paytirish', 'Adding, simplifying, multiplying', 'Сложение, сокращение, умножение'), mix: [['fadd', 1], ['simp', 1], ['shade', 2], ['fmul', 3]] },
    { id: 'u6', sym: '%', c: '#0090FF', t: W('O‘nli kasr va foiz', 'Decimals and percentages', 'Десятичные дроби и проценты'), s: W('Vergul, foizlar, chegirmalar', 'The decimal point, percentages, discounts', 'Запятая, проценты, скидки'), mix: [['dec', 1], ['pct', 1], ['ldec', 1], ['dcmp', 2]] },
    { id: 'u7', sym: '−', c: '#12A594', t: W('Manfiy sonlar', 'Negative numbers', 'Отрицательные числа'), s: W('Noldan pastda: o‘q, amallar, ishoralar', 'Below zero: the line, sums and signs', 'Ниже нуля: прямая, действия, знаки'), mix: [['lneg', 1], ['neg', 1], ['ncmp', 1]] },
    { id: 'u8', sym: 'x', c: '#30A46C', t: W('Tenglamalar', 'Equations', 'Уравнения'), s: W('Tarozini muvozanatda saqlang', 'Keep the scales balanced', 'Держите весы в равновесии'), mix: [['scale', 1], ['solve', 1], ['scale', 1]], n: 8 },
    { id: 'u9', sym: '√', c: '#AD7F00', t: W('Daraja va ildiz', 'Powers and roots', 'Степени и корни'), s: W('Kvadrat, kub, taxminiy ildiz', 'Squares, cubes, estimating roots', 'Квадраты, кубы, оценка корней'), mix: [['pow', 1], ['est', 1], ['pcmp', 1]] },
    { id: 'u10', sym: '( )', c: '#E54666', t: W('Amallar tartibi', 'Order of operations', 'Порядок действий'), s: W('Qavslar, avval nima, katta nishon', 'Brackets, what comes first, the big target', 'Скобки, что сначала, большая цель'), mix: [['ord', 1], ['opick', 1], ['mkall', 2]] }
  ];
  UNITS.forEach(function (u, i) { u.i = i; });

  function lesson(ui, n, seed) {
    var u = UNITS[ui], R = rng(seed == null ? (Math.random() * 4294967296) >>> 0 : seed), d = Math.min(4, n);
    var pool = u.mix.filter(function (m) { return m[1] <= d; }).map(function (m) { return m[0]; });
    var count = (u.n || 10) + (n === 4 ? 2 : 0), out = [], order = [];
    while (order.length < count) order = order.concat(R.sh(pool));
    order = order.slice(0, count);
    /* the slow kinds (scale, make) not more than three times outside the equations unit */
    order.forEach(function (sk) { var t = SK[sk](d, R); t.d = d; t.u = ui; out.push(t); });
    /* warm up: the first task is an easy one of the first skill */
    out[0] = SK[u.mix[0][0]](Math.max(1, d - 1), R); out[0].d = Math.max(1, d - 1); out[0].u = ui;
    return out;
  }
  /* a practice set from the skills the learner got wrong */
  function practice(mist, count) {
    var R = rng((Math.random() * 4294967296) >>> 0), keys = Object.keys(mist || {}).filter(function (k) { return SK[k]; });
    if (!keys.length) return [];
    keys.sort(function (a, b) { return (mist[b].n || 0) - (mist[a].n || 0); });
    keys = keys.slice(0, 5);
    var out = []; for (var i = 0; i < (count || 10); i++) { var k = keys[i % keys.length], d = Math.max(1, Math.min(4, mist[k].d || 2)), t = SK[k](d, R); t.d = d; out.push(t); }
    return R.sh(out);
  }

  /* ---------- the daily puzzle: six tiles, one three-digit target, the same for everyone ---------- */
  var EPOCH = Date.UTC(2026, 11, 3);
  function daily(date) {
    var R = rng(hashStr('hisob:' + date));
    for (;;) {
      var small = [], big = R.sh([25, 50, 75, 100]).slice(0, 2);
      for (var i = 0; i < 4; i++) small.push(R.i(1, 10));
      var nums = R.sh(small.concat(big)), b = build(R, nums, ['+', '×', '−', '×', '+', '÷'], [3, 5], 101, 999);
      if (b) return { no: Math.floor((Date.UTC(+date.slice(0, 4), +date.slice(5, 7) - 1, +date.slice(8, 10)) - EPOCH) / 864e5) + 1, nums: nums, target: b.target, sol: b.sol, ops: ['+', '−', '×', '÷'] };
    }
  }

  /* ---------- the sprint: a minute of quick sums ---------- */
  var SPR = { e: [['add', 1], ['sub', 1], ['mul', 1], ['add', 2], ['div', 1]], m: [['add', 2], ['sub', 2], ['mul', 2], ['div', 2], ['neg', 1], ['mul', 3], ['pct', 1]], h: [['mul', 3], ['div', 3], ['neg', 2], ['neg', 3], ['pow', 1], ['pct', 2], ['ord', 1], ['sub', 3], ['fof', 2]] };
  function sprint(level, R) {
    R = R || rng((Math.random() * 4294967296) >>> 0);
    for (;;) { var m = R.p(SPR[level] || SPR.e), t = SK[m[0]](m[1], R); if (t.k === 'num' && typeof t.a === 'number' && t.a === Math.round(t.a)) { t.d = m[1]; return t; } }
  }

  /* ---------- checking an answer ---------- */
  function parse(s) {
    s = String(s || '').replace(/\s+/g, '').replace(/[−–]/g, '-').replace(',', '.');
    if (!s) return null;
    var m = /^(-?\d+)\/(-?\d+)$/.exec(s);
    if (m) { var n = +m[1], d = +m[2]; return d ? { n: n, d: d } : null; }
    if (!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return null;
    return +s;
  }
  function val(x) { return x == null ? NaN : typeof x === 'object' ? x.n / x.d : x; }
  function check(t, input) {
    var p = parse(input); if (p == null) return false;
    if (t.simp) return typeof p === 'object' && p.d > 0 && gcd(p.n, p.d) === 1 && p.n === t.a.n && p.d === t.a.d;
    return Math.abs(val(p) - val(t.a)) < 1e-9;
  }
  function ansStr(t) { return typeof t.a === 'object' ? fs(t.a) : N(t.a); }

  window.HISOB = { units: UNITS, skills: SK, lesson: lesson, practice: practice, daily: daily, sprint: sprint, parse: parse, check: check, ans: ansStr, val: val, rng: rng, okStep: okStep, OPS: OPS, eqStr: eqStr, N: N, gcd: gcd };
})();
