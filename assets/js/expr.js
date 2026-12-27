/* العبارات الجبرية: تحليل ما يكتبه الطالب، حسابه (بالأعداد المركبة)، ومقارنته بالجواب مهما كانت صورته. وفيه كسور دقيقة Q. */
(function (g) {
  const App = g.App;
  /* ---------- كسور دقيقة ---------- */
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const mk = (n, d = 1) => { if (!d) throw new Error('قسمة على صفر'); if (d < 0) { n = -n; d = -d; } const k = gcd(n, d); return { n: n / k + 0, d: d / k }; };
  const of = (v) => {
    if (typeof v === 'object') return v;
    const [p, q = 1] = String(v).split('/'); const f = (s) => { const t = String(s), k = (t.split('.')[1] || '').length; return mk(Math.round(+t * 10 ** k), 10 ** k); };
    const a = f(p), b = f(q); return mk(a.n * b.d, a.d * b.n);
  };
  const Q = {
    of, mk, add: (a, b) => (a = of(a), b = of(b), mk(a.n * b.d + b.n * a.d, a.d * b.d)), sub: (a, b) => Q.add(a, Q.neg(b)), neg: (a) => (a = of(a), mk(-a.n, a.d)),
    mul: (a, b) => (a = of(a), b = of(b), mk(a.n * b.n, a.d * b.d)), div: (a, b) => (a = of(a), b = of(b), mk(a.n * b.d, a.d * b.n)),
    num: (a) => (a = of(a), a.n / a.d), zero: (a) => of(a).n === 0, eq: (a, b) => (a = of(a), b = of(b), a.n === b.n && a.d === b.d),
    tex: (a) => (a = of(a), a.d === 1 ? String(a.n) : (a.n < 0 ? '-' : '') + `\\frac{${Math.abs(a.n)}}{${a.d}}`),
    /** عشري إن كان منتهيًا قصيرًا، وإلا كسر */
    dec: (a) => { a = of(a); const v = a.n / a.d; return Math.abs(v * 1e4 - Math.round(v * 1e4)) < 1e-9 ? String(+v.toFixed(4)) : Q.tex(a); },
    str: (a) => (a = of(a), a.d === 1 ? String(a.n) : `${a.n}/${a.d}`),
  };
  App.Q = Q;

  /* ---------- أعداد مركبة ---------- */
  const C = {
    add: (a, b) => [a[0] + b[0], a[1] + b[1]], sub: (a, b) => [a[0] - b[0], a[1] - b[1]], mul: (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]],
    div: (a, b) => { const d = b[0] ** 2 + b[1] ** 2; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; },
  };
  const real = (z) => Math.abs(z[1]) < 1e-12;
  const pow = (a, b) => {
    if (real(b) && Number.isInteger(b[0]) && Math.abs(b[0]) <= 60) { let r = [1, 0]; for (let i = 0; i < Math.abs(b[0]); i++) r = C.mul(r, a); return b[0] < 0 ? C.div([1, 0], r) : r; }
    if (real(a) && real(b)) {
      if (a[0] >= 0) return [a[0] ** b[0], 0];
      for (let q = 3; q <= 15; q += 2) { const p = Math.round(b[0] * q); if (Math.abs(p / q - b[0]) < 1e-9) return [(p % 2 ? -1 : 1) * Math.abs(a[0]) ** b[0], 0]; }
    }
    const m = Math.hypot(...a), t = Math.atan2(a[1], a[0]), L = Math.log(m), R = Math.exp(b[0] * L - b[1] * t), T = b[0] * t + b[1] * L; return m ? [R * Math.cos(T), R * Math.sin(T)] : [0, 0];
  };

  /* ---------- المحلل ---------- */
  const clean = (s) => String(s).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[−–]/g, '-').replace(/[×·⋅]/g, '*').replace(/[٫]/g, '.').replace(/،/g, ',').replace(/÷/g, '/').replace(/\s+/g, '');
  const parse = (src, keep) => {
    const s = clean(src); let i = 0;
    const err = () => { throw new Error('عبارة غير مفهومة: ' + src); };
    const eat = (c) => (s.startsWith(c, i) ? ((i += c.length), true) : false), need = (c) => eat(c) || err();
    const expr = () => { let a = term(); for (;;) { if (eat('+')) a = ['+', a, term()]; else if (eat('-')) a = ['-', a, term()]; else return a; } };
    const term = () => {
      let a = unary();
      for (;;) {
        if (eat('*')) a = ['*', a, unary()]; else if (eat('/')) a = ['/', a, unary()];
        else if (i < s.length && /[\d.a-zA-Z(]/.test(s[i])) {
          const f = s.startsWith('frac(', i), b = power();
          // عدد يليه كسر عددي = عدد كسري (1 ½)
          if (f && a[0] === 'num' && b[0] === '/' && b[1][0] === 'num' && b[2][0] === 'num') a = ['+', a, b, 'mixed']; else if (f && a[0] === 'neg' && a[1][0] === 'num' && b[0] === '/' && b[1][0] === 'num' && b[2][0] === 'num') a = ['neg', ['+', a[1], b, 'mixed']]; else a = ['*', a, b];
        } else return a;
      }
    };
    const unary = () => (eat('-') ? ['neg', unary()] : eat('+') ? unary() : power());
    const power = () => { const a = atom(); return eat('^') ? ['^', a, unary()] : a; };
    const atom = () => {
      const m = s.slice(i).match(/^(\d+\.?\d*|\.\d+)/); if (m) { i += m[0].length; return ['num', +m[0]]; }
      if (eat('frac(')) { const a = expr(); need(','); const b = expr(); need(')'); return ['/', a, b]; }
      if (eat('sqrt(')) { const a = expr(); need(')'); return ['root', ['num', 2], a]; }
      if (eat('root(')) { const n = expr(); need(','); const a = expr(); need(')'); return ['root', n, a]; }
      if (eat('abs(')) { const a = expr(); need(')'); return ['abs', a]; }
      if (eat('(')) { const a = expr(); need(')'); return keep ? ['par', a] : a; }
      if (/[a-zA-Z]/.test(s[i] || '')) return ['var', s[i++]];
      return err();
    };
    if (!s) err(); const r = expr(); if (i < s.length) err(); return r;
  };
  const ev = (n, v) => {
    switch (n[0]) {
      case 'num': return [n[1], 0];
      case 'var': return n[1] === 'i' ? [0, 1] : v[n[1]] === undefined ? [NaN, NaN] : [v[n[1]], 0];
      case 'neg': return C.sub([0, 0], ev(n[1], v));
      case '+': return C.add(ev(n[1], v), ev(n[2], v)); case '-': return C.sub(ev(n[1], v), ev(n[2], v));
      case '*': return C.mul(ev(n[1], v), ev(n[2], v)); case '/': return C.div(ev(n[1], v), ev(n[2], v)); case '^': return pow(ev(n[1], v), ev(n[2], v));
      case 'abs': return [Math.hypot(...ev(n[1], v)), 0];
      case 'root': { const k = ev(n[1], v)[0], a = ev(n[2], v); return real(a) && a[0] < 0 && k % 2 === 1 ? [-(Math.abs(a[0]) ** (1 / k)), 0] : pow(a, [1 / k, 0]); }
    }
  };
  const vars = (n, set = new Set()) => { if (n[0] === 'var') { if (n[1] !== 'i') set.add(n[1]); } else n.slice(1).forEach((c) => Array.isArray(c) && vars(c, set)); return set; };
  const PTS = [1.37, 0.61, 2.43, -1.19, 3.07, -0.47, 1.83, -2.21, 0.29, 4.13, -3.31, 5.7];
  const close = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) <= 1e-7 * (1 + Math.hypot(...a) + Math.hypot(...b));
  /** هل العبارتان متساويتان لكل قيم المتغيرات؟ (اختبار عددي في نقاط كثيرة، موجبة فقط مع pos) */
  const same = (A, B, pos) => {
    if (typeof A === 'string') A = parse(A); if (typeof B === 'string') B = parse(B);
    const V = [...vars(A, vars(B))].sort(); if (!V.length) return close(ev(A, {}), ev(B, {}));
    let good = 0;
    for (let k = 0; k < PTS.length; k++) {
      const v = Object.fromEntries(V.map((x, j) => [x, ((t) => (pos ? Math.abs(t) : t))(PTS[(k + j * 5) % PTS.length] * (1 + j * 0.13))])), a = ev(A, v), b = ev(B, v);
      if (!Number.isFinite(a[0]) || !Number.isFinite(b[0]) || (!hasI(A) && !real(a))) continue;
      if (!close(a, b)) return false; good++;
    }
    return good >= 3;
  };
  const hasI = (n) => (n[0] === 'var' ? n[1] === 'i' : n.slice(1).some((c) => Array.isArray(c) && hasI(c)));

  /* ---------- هل الصورة مبسطة؟ ---------- */
  const terms = (n) => (n[3] === 'mixed' ? [n] : n[0] === '+' || n[0] === '-' ? [...terms(n[1]), ...terms(n[2])] : n[0] === 'neg' ? terms(n[1]) : [n]);
  const facs = (n) => (n[0] === '*' ? [...facs(n[1]), ...facs(n[2])] : n[0] === 'neg' ? facs(n[1]) : [n]);
  const sumIn = (n) => facs(n).some((f) => terms(f).length > 1 || (f[0] === '^' && terms(f[1]).length > 1));
  const plain = (n) => n[0] === 'num' || (n[0] === 'neg' && plain(n[1])) || n[3] === 'mixed' || (n[0] === '/' && plain(n[1]) && plain(n[2]));
  const size = (n) => 1 + n.slice(1).reduce((s, c) => s + (Array.isArray(c) ? size(c) : 0), 0);
  const walk = (n, fn) => { fn(n); n.slice(1).forEach((c) => Array.isArray(c) && walk(c, fn)); };
  const has = (n, k) => { let r = false; walk(n, (x) => (r = r || x[0] === k)); return r; };
  /** جذر أبسط صورة: لا قوة كاملة تحت الجذر، ولا جذر في المقام */
  const radOK = (S, A) => {
    let ok = true;
    walk(S, (n) => {
      if (n[0] === 'root') { const k = n[1][1] || 2; facs(n[2]).forEach((f) => { if (f[0] === 'num' && Number.isInteger(f[1])) { for (let p = 2; p ** k <= f[1]; p++) if (f[1] % p ** k === 0) ok = false; } if (f[0] === '^' && f[2][0] === 'num' && f[2][1] >= k) ok = false; if (f[0] === '/') ok = false; }); }
      if (n[0] === '/' && has(n[2], 'root')) { let inA = false; walk(A, (m) => (inA = inA || (m[0] === '/' && has(m[2], 'root')))); if (!inA) ok = false; }
    });
    return ok;
  };
  /** form: 'factored' تحليل، 'expanded' منشورة، وإلا «أبسط صورة» بمقارنة عدد الحدود والحجم */
  const tidy = (S, A, form) => {
    const ts = terms(S), ta = terms(A);
    if (form === 'any') return true;
    // الصورة الأسية: بلا جذور ولا أسس سالبة ولا أسس كسرية في المقام. والصورة الجذرية: بلا أسس كسرية
    if (form === 'expo' || form === 'radical') { let ok = form === 'expo' ? !has(S, 'root') : has(S, 'root'); const val = (n) => ev(n, {})[0]; walk(S, (n) => { if (n[0] === '^' && !vars(n[2]).size && (form === 'expo' ? val(n[2]) < 0 : !Number.isInteger(val(n[2])))) ok = false; if (form === 'expo' && n[0] === '/') walk(n[2], (m) => { if (m[0] === '^' && !vars(m[2]).size && !Number.isInteger(val(m[2]))) ok = false; }); }); return ok && terms(S).length <= terms(A).length && size(S) <= size(A) * 1.8 + 4; } if (form === 'rad') return !has(A, 'root') || radOK(S, A);
    if (has(A, 'root') && !radOK(S, A)) return false;
    if (form === 'factored') return ts.length === 1 && facs(S).reduce((s, f) => s + (f[0] === '^' && f[2][0] === 'num' ? f[2][1] : 1), 0) >= facs(A).reduce((s, f) => s + (f[0] === '^' && f[2][0] === 'num' ? f[2][1] : 1), 0) - 1 && sumIn(S);
    if (ts.length > ta.length) return false;
    if (form === 'expanded') return !ts.some(sumIn);
    return size(S) <= size(A) * 1.6 + 4;
  };
  App.X = { parse, ev, same, tidy, plain, vars, clean, val: (s) => { const z = ev(parse(s), {}); return real(z) ? z[0] : NaN; } };

  /* ---------- من نص بسيط إلى TeX: "(2x+3)/(4) sqrt(5)" ---------- */
  const P = { par: 4, '+': 1, '-': 1, neg: 1.5, '*': 2, '/': 4, '^': 3, num: 4, var: 4, root: 4, abs: 4 };
  const bare = (n) => (n[0] === 'par' ? n[1] : n);
  const T = (n) => {
    const w = (c, p) => (P[c[0]] < p ? `\\left(${T(c)}\\right)` : T(c));
    switch (n[0]) {
      case 'par': { const s = T(n[1]); return /frac|sqrt/.test(s) ? `\\left(${s}\\right)` : `(${s})`; }
      case 'num': return String(n[1]); case 'var': return n[1]; case 'neg': return '-' + w(n[1], 2);
      case '+': return n[3] ? T(n[1]) + T(n[2]) : T(n[1]) + '+' + w(n[2], 1.6); case '-': return T(n[1]) + '-' + w(n[2], 1.6);
      case '*': { const a = w(n[1], 1.5), b = w(n[2], 2), dot = /[\d}]$/.test(a) && /^(\d|\\frac)/.test(b) ? '\\cdot ' : ''; return a + dot + b; }
      case '/': if (n[1][0] === 'neg' && n[1][1][0] === 'num') return '-' + T(['/', n[1][1], n[2]]); return `\\frac{${T(bare(n[1]))}}{${T(bare(n[2]))}}`; case '^': return `${P[n[1][0]] < 4 || n[1][0] === '/' || n[1][0] === 'root' ? `\\left(${T(n[1])}\\right)` : T(n[1])}^{${T(bare(n[2]))}}`;
      case 'root': return n[1][1] === 2 ? `\\sqrt{${T(n[2])}}` : `\\sqrt[${T(n[1])}]{${T(n[2])}}`; case 'abs': return `\\left|${T(n[1])}\\right|`;
    }
  };
  App.tx = (s) => T(parse(s, true));
})(typeof window !== 'undefined' ? window : globalThis);
