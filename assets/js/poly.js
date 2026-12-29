/* بُناة الفصلين الثالث والرابع: كثيرات الحدود والأعداد المركبة والمعادلات. كثيرة الحدود = مصفوفة معاملات من الأعلى درجة إلى الأدنى. */
(function (g) {
  const App = g.App, Q = App.Q, X = App.X, r = String.raw;
  const abs = (q) => (Q.num(q) < 0 ? Q.neg(q) : Q.of(q)), isInt = (q) => Q.of(q).d === 1, one = (q) => Q.eq(q, 1);
  /** مجموع حدود: [[معامل، رمز TeX، رمز نصي]] */
  const sumT = (T, tex) => { let s = ''; for (const [c, t, p] of T) { if (Q.zero(c)) continue; const n = Q.num(c) < 0, v = tex ? t : p, k = v && one(abs(c)) ? '' : tex ? Q.tex(abs(c)) : isInt(c) ? Q.str(abs(c)) : `(${Q.str(abs(c))})`; s += (n ? '-' : s ? '+' : '') + k + v; } return s || '0'; };
  const terms = (A, v) => A.map((c, i) => { const e = A.length - 1 - i; return [c, e ? v + (e > 1 ? `^${e > 9 ? `{${e}}` : e}` : '') : '', e ? v + (e > 1 ? `^${e}` : '') : '']; });
  const pt = (A, v = 'x') => sumT(terms(A, v), 1), ps = (A, v = 'x') => sumT(terms(A, v), 0);
  const trim = (A) => { A = A.map(Q.of); while (A.length > 1 && Q.zero(A[0])) A = A.slice(1); return A; };
  const pad = (A, n) => Array(Math.max(0, n - A.length)).fill(Q.of(0)).concat(A.map(Q.of));
  const add = (A, B, s = 1) => { const n = Math.max(A.length, B.length); A = pad(A, n); B = pad(B, n); return trim(A.map((a, i) => (s > 0 ? Q.add(a, B[i]) : Q.sub(a, B[i])))); };
  const mul = (A, B) => { const R = Array(A.length + B.length - 1).fill(Q.of(0)); A.forEach((a, i) => B.forEach((b, j) => (R[i + j] = Q.add(R[i + j], Q.mul(a, b))))); return trim(R); };
  const scale = (k, A) => trim(A.map((a) => Q.mul(k, a)));
  const comp = (A, B) => A.reduce((S, a) => add(mul(S, B), [a]), [0]);
  const at = (A, x) => A.reduce((s, a) => Q.add(Q.mul(s, x), a), Q.of(0));
  const par = (q) => (!isInt(q) ? `\\left(${Q.tex(q)}\\right)` : Q.num(q) < 0 ? `(${Q.tex(q)})` : Q.tex(q));

  /* ---------- الجذور التربيعية ---------- */
  /** n = k²·m */
  const sqf = (n) => { let k = 1, m = n; for (let p = 2; p * p <= m; p++) while (m % (p * p) === 0) { m /= p * p; k *= p; } return [k, m]; };
  /** جذر عدد نسبي (قد يكون سالبًا) في أبسط صورة */
  const rt = (q) => { q = Q.of(q); const neg = q.n < 0, [k, m] = sqf(Math.abs(q.n) * q.d), c = Q.mk(k, q.d), n = Math.abs(c.n), i = neg ? 'i' : ''; const up = `${n === 1 && (i || m > 1) ? '' : n}${i}${m > 1 ? r`\sqrt{${m}}` : ''}`, us = `${n === 1 && (i || m > 1) ? '' : n}${i}${m > 1 ? `sqrt(${m})` : ''}`; return { tex: q.n ? (c.d > 1 ? r`\frac{${up}}{${c.d}}` : up) : '0', str: q.n ? (c.d > 1 ? `(${us})/${c.d}` : us) : '0', rat: m === 1 && !neg, m, k: c, neg }; };

  /* ---------- الأعداد المركبة [a,b] ---------- */
  const ct = ([a, b]) => sumT([[a, '', ''], [b, 'i', 'i']], 1), cs = ([a, b]) => sumT([[a, '', ''], [b, 'i', 'i']], 0), cp = (z) => `(${ct(z)})`;
  const cf = (z, label = 'الناتج') => [{ type: 'expr', label, a: cs(z), form: 'any' }];
  const C3 = {
    sqrtNeg: (n) => { const [k, m] = sqf(n), t = rt(-n); return { q: r`$\sqrt{-${n}}$`, chk: `sqrt(-${n})`, steps: [['افصل السالب', r`$$\sqrt{-${n}}=\sqrt{-1}\cdot\sqrt{${n}}=i\sqrt{${n}}$$`, 'iunit'], m === 1 ? ['خذ الجذر', r`$$\sqrt{${n}}=${k}$$`] : k > 1 ? ['أخرج أكبر مربع كامل', r`$$i\sqrt{${k * k}\cdot ${m}}=${k}i\sqrt{${m}}$$`] : ['هل يبسط أكثر؟', `العدد ${n} لا يقبل القسمة على مربع كامل غير 1، فهذه أبسط صورة.`]], a: `$${t.tex}$`, f: [{ type: 'expr', label: 'الناتج', a: t.str, form: 'rad' }] }; },
    ipow: (n) => { const m = n % 4, R = ['1', 'i', '-1', '-i'][m]; return { q: r`$i^{${n}}$`, chk: `i^${n}`, steps: [['اقسم الأس على 4', r`$$${n}=4(${(n - m) / 4})+${m}$$`, 'ipow'], ['استعمل قوة الأربعة', r`$$i^{${n}}=(i^4)^{${(n - m) / 4}}\cdot i^{${m}}=1\cdot i^{${m}}$$`, 'ipow'], ['من جدول القوى', r`$$i^{${m}}=${R}$$`, 'ipow']], a: `$${R}$`, f: [{ type: 'expr', label: 'الناتج', a: R, form: 'any' }] }; },
    add: (a, b, s = 1) => { const z = s > 0 ? [Q.add(a[0], b[0]), Q.add(a[1], b[1])] : [Q.sub(a[0], b[0]), Q.sub(a[1], b[1])], o = s > 0 ? '+' : '-'; return { z, q: `$${cp(a)}${o}${cp(b)}$`, chk: `(${cs(a)})${o}(${cs(b)})`, steps: [['جمّع الحقيقي مع الحقيقي والتخيلي مع التخيلي', r`$$(${a[0]}${o}${par(b[0])})+(${a[1]}${o}${par(b[1])})i$$`, 'cadd'], ['بسّط', `$$${ct(z)}$$`]], a: `$${ct(z)}$`, f: cf(z) }; },
    mul: (a, b) => { const [p, q] = a, [u, v] = b, z = [Q.sub(Q.mul(p, u), Q.mul(q, v)), Q.add(Q.mul(p, v), Q.mul(q, u))], pu = Q.mul(p, u), pv = Q.mul(p, v), qu = Q.mul(q, u), qv = Q.mul(q, v); return { z, q: `$${cp(a)}${cp(b)}$`, chk: `(${cs(a)})(${cs(b)})`, steps: [['وزّع كل حد على كل حد', `$$${sumT([[pu, '', ''], [pv, 'i', ''], [qu, 'i', ''], [qv, 'i^2', '']], 1)}$$`, 'cmul'], [r`ضع $-1$ مكان $i^2$`, `$$${sumT([[pu, '', ''], [Q.add(pv, qu), 'i', '']], 1)}${Q.num(qv) < 0 ? '-' : '+'}${Q.tex(abs(qv))}(-1)$$`, 'iunit'], ['اجمع', `$$${ct(z)}$$`, 'cadd']], a: `$${ct(z)}$`, f: cf(z) }; },
    div: (a, b) => { const [c, d] = b, cj = [c, Q.neg(d)], N = C3.mul(a, cj).z, D = Q.add(Q.mul(c, c), Q.mul(d, d)), z = [Q.div(N[0], D), Q.div(N[1], D)]; return { z, q: r`$\frac{${ct(a)}}{${ct(b)}}$`, chk: `(${cs(a)})/(${cs(b)})`, steps: [['اضرب في مرافق المقام', r`مرافق $${ct(b)}$ هو $${ct(cj)}$: $$\frac{${ct(a)}}{${ct(b)}}\cdot\frac{${ct(cj)}}{${ct(cj)}}$$`, 'conj'], ['المقام يصير عددًا حقيقيًا', r`$$${Q.zero(c) ? '' : par(c) + '^2+'}${par(d)}^2=${Q.tex(D)}$$`, 'conj'], ['اضرب البسط', `$$${cp(a)}${cp(cj)}=${ct(N)}$$`, 'cmul'], [r`اكتب الناتج على الصورة $a+bi$`, r`$$\frac{${ct(N)}}{${Q.tex(D)}}=${ct(z)}$$`]], a: `$${ct(z)}$`, f: cf(z) }; },
    /** a x² + c = 0 */
    pure: (a, c, v = 'x') => { const u = Q.div(Q.neg(c), a), t = rt(u); return { q: `$${pt([a, 0, c], v)}=0$`, steps: [['انقل الثابت', `$$${pt([a, 0, 0], v)}=${Q.tex(Q.neg(c))}$$`], ...(one(a) ? [] : [['اقسم على المعامل', `$$${v}^2=${Q.tex(u)}$$`]]), ['خذ الجذر التربيعي للطرفين', r`$$${v}=\pm\sqrt{${Q.tex(u)}}$$`, 'iunit', { y: r`للعدد مربعان: موجب وسالب. $(8i)^2=-64$ و $(-8i)^2=-64$ أيضًا، فلا بد من كتابة $\pm$.` }], ['بسّط', `$$${v}=\\pm ${t.tex}$$`, 'iunit']], a: `$${v}=\\pm ${t.tex}$`, f: [{ type: 'set', label: 'الحلان', a: [t.str, '-' + t.str], form: 'rad' }], eqn: ps([a, 0, c], v) }; },
  };

  /* ---------- القانون العام ---------- */
  const roots = (a, b, c) => { // معاملات صحيحة
    const D = b * b - 4 * a * c, [k, m] = D ? sqf(Math.abs(D)) : [0, 1]; if (D >= 0 && m === 1) { const x = Q.mk(-b + k, 2 * a), y = Q.mk(-b - k, 2 * a); return { D, rat: true, S: D ? [x, y] : [x], str: (D ? [x, y] : [x]).map(Q.str), tex: (D ? [x, y] : [x]).map(Q.tex) }; }
    let p = -b, s = k, d = 2 * a; if (d < 0) { p = -p; d = -d; } const G = [p, s, d].map(Math.abs).filter(Boolean).reduce((x, y) => { while (y) [x, y] = [y, x % y]; return x; }); p /= G; s /= G; d /= G;
    const i = D < 0 ? 'i' : '', rd = (t) => `${s === 1 && (m > 1 || i) ? '' : s}${i}${m > 1 ? (t ? r`\sqrt{${m}}` : `sqrt(${m})`) : ''}`, one1 = (sg, t) => { const n = (p ? p : '') + (sg === '-' ? '-' : p ? '+' : '') + rd(t); return d === 1 ? n : t ? r`\frac{${n}}{${d}}` : `(${n})/${d}`; };
    const pm = (p || '') + r`\pm ` + rd(1); return { D, rat: false, str: [one1('+'), one1('-')], tex: [one1('+', 1), one1('-', 1)], pm: d === 1 ? pm : r`\frac{${pm}}{${d}}`, val: [[p / d, 0], [p / d, 0]] };
  };
  const kind = (D) => (D < 0 ? 3 : D === 0 ? 2 : sqf(D)[1] === 1 ? 0 : 1);
  const KINDS = ['جذران حقيقيان نسبيان', 'جذران حقيقيان غير نسبيين', 'جذر حقيقي مكرر مرتين', 'جذران مركبان مترافقان'];
  const P3 = {
    /** raw: نص المعادلة كما في الكتاب؛ pre: خطوات قبل الصورة القياسية */
    quad: (a, b, c, o = {}) => {
      const v = o.v || 'x', R = roots(a, b, c), D = R.D, std = `${pt([a, b, c], v)}=0`, [k, m] = D ? sqf(Math.abs(D)) : [0, 1], sD = r`\sqrt{${D}}`;
      const S = [...(o.pre || []), ['حدّد المعاملات', r`من الصورة القياسية $${std}$: $$a=${a}\;,\;b=${b}\;,\;c=${c}$$`, 'qform'], ['عوّض في القانون', r`$$${v}=\frac{-(${b})\pm\sqrt{(${b})^2-4(${a})(${c})}}{2(${a})}$$`, 'qform'], ['احسب ما تحت الجذر', r`$$${v}=\frac{${-b}\pm${sD}}{${2 * a}}$$`, 'disc']];
      if (D === 0) S.push(['الجذر صفر', r`$$${v}=\frac{${-b}}{${2 * a}}=${R.tex[0]}$$`, 'disc']);
      else if (R.rat) S.push(['اكتب الحلين منفصلين', r`$$${v}=\frac{${-b}+${k}}{${2 * a}}=${R.tex[0]}\qquad ${v}=\frac{${-b}-${k}}{${2 * a}}=${R.tex[1]}$$`]);
      else { const inner = `${k > 1 || (m === 1 && D > 0) ? k : m === 1 && D < 0 && k === 1 ? '' : k > 1 ? k : ''}${D < 0 ? 'i' : ''}${m > 1 ? r`\sqrt{${m}}` : ''}`; if (inner !== r`\sqrt{${D}}`) S.push(['بسّط الجذر', r`$$${sD}=${inner}$$`, D < 0 ? 'iunit' : 'disc']); S.push(['اختصر واكتب الحلين', r`$$${v}=${R.pm}$$`]); }
      return { q: r`حل المعادلة باستعمال القانون العام: $${o.raw || std}$`, R, steps: S, a: D === 0 ? `$${v}=${R.tex[0]}$ (مكرر مرتين)` : R.rat ? `$${v}=${R.tex.join(',\\;')}$` : `$${v}=${R.pm}$`, f: [D === 0 ? { label: 'الجذر المكرر', a: R.str[0] } : { type: 'set', label: 'الحلان', a: R.str, form: 'rad' }], eqn: ps([a, b, c], v) };
    },
    disc: (a, b, c, o = {}) => { const v = o.v || 'x', D = b * b - 4 * a * c, k = kind(D); return { q: r`أوجد قيمة المميز، وحدّد عدد الجذور وأنواعها: $${o.raw || pt([a, b, c], v) + '=0'}$`, steps: [...(o.pre || []), ['حدّد المعاملات', r`$$a=${a}\;,\;b=${b}\;,\;c=${c}$$`, 'qform'], ['احسب المميز', r`$$b^2-4ac=(${b})^2-4(${a})(${c})=${b * b}${-4 * a * c < 0 ? '-' : '+'}${Math.abs(4 * a * c)}=${D}$$`, 'disc'], ['فسّر الإشارة', D < 0 ? 'المميز سالب.' : D === 0 ? 'المميز صفر.' : k === 0 ? r`المميز موجب، وهو مربع كامل: $${D}=${sqf(D)[0]}^2$.` : 'المميز موجب، لكنه ليس مربعًا كاملًا.', 'disc']], a: `المميز $${D}$ ، ${KINDS[k]}.`, f: [{ label: 'المميز', a: D }, { type: 'choice', label: 'نوع الجذور:', o: KINDS, a: k }] }; },
    /** معادلة من جذرين نسبيين */
    fromRoots: (p, q) => { const s = Q.add(p, q), t = Q.mul(p, q), L = s.d * t.d / ((a, b) => { while (b) [a, b] = [b, a % b]; return a; })(s.d, t.d), E = [Q.of(L), Q.neg(Q.mul(s, L)), Q.mul(t, L)]; return { q: r`اكتب المعادلة التربيعية التي جذراها $${Q.tex(p)}$ و $${Q.tex(q)}$ بمعاملات صحيحة.`, steps: [['مجموع الجذرين', r`$$${Q.tex(p)}+${par(q)}=${Q.tex(s)}$$`, 'vieta'], ['حاصل الضرب', r`$$${par(p)}\cdot${par(q)}=${Q.tex(t)}$$`, 'vieta'], [r`من $-\frac ba$ و $\frac ca$`, L === 1 ? r`بأخذ $a=1$ يكون $b=${Q.tex(E[1])}$ و $c=${Q.tex(E[2])}$` : r`المقام المشترك ${L}، فنأخذ $a=${L}$ ، ومنه $b=${Q.tex(E[1])}$ و $c=${Q.tex(E[2])}$`, 'vieta']], a: `$${pt(E)}=0$`, f: [{ type: 'expr', label: 'الطرف الأيسر (يساوي صفرًا)', a: ps(E), form: 'expanded' }], root: [p, q] }; },

    /* ---------- القسمة ---------- */
    long: (A, B, v = 'x', o = {}) => {
      A = A.map(Q.of); B = B.map(Q.of); const n = B.length, q = [], S = []; let R = A.slice(), W = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس'];
      const head = r`\frac{${pt(A, v)}}{${pt(B, v)}}`;
      if (A.some(Q.zero)) S.push(['رتّب وأكمل الحدود الناقصة', r`ضع صفرًا مكان كل حد غائب: $$${A.map((c, i) => { const e = A.length - 1 - i, t = e ? v + (e > 1 ? `^${e}` : '') : ''; return (Q.num(c) < 0 ? '-' : i ? '+' : '') + (t && one(abs(c)) ? '' : Q.tex(abs(c))) + t; }).join('')}$$`, 'ldiv']);
      while (R.length >= n) { const k = Q.div(R[0], B[0]), d = R.length - n, T = [k, ...Array(d).fill(Q.of(0))], M = B.map((b) => Q.mul(k, b)); q.push(k); const R2 = R.map((x, i) => (i < n ? Q.sub(x, M[i]) : x)).slice(1); if (!Q.zero(k)) S.push([`الحد ${W[S.filter((s) => /^الحد/.test(s[0])).length] || 'التالي'} في الناتج`, r`$$\frac{${pt([R[0], ...Array(R.length - 1).fill(0)], v)}}{${pt([B[0], ...Array(n - 1).fill(0)], v)}}=\h{${pt(T, v)}}$$ اضرب واطرح: $$\left(${pt(R, v)}\right)-\left(${pt([...M, ...Array(d).fill(0)], v)}\right)=${pt(trim(R2.length ? R2 : [0]), v)}$$`, 'ldiv']); R = R2; }
      const rem = trim(R.length ? R : [0]); return P3._div(A, B, trim(q), rem, v, S, head, o);
    },
    _div: (A, B, q, rem, v, S, head, o) => { const z = rem.length === 1 && Q.zero(rem[0]), neg = Q.num(rem[0]) < 0, tail = z ? '' : r`${neg ? '-' : '+'}\frac{${pt(neg ? scale(-1, rem) : rem, v)}}{${pt(B, v)}}`; S.push(['اكتب الناتج', z ? 'الباقي صفر، فالقسمة تامة.' : r`الباقي $${pt(rem, v)}$ يُكتب فوق المقسوم عليه: $$${pt(q, v)}${tail}$$`, 'ldiv']); return { quo: q, rem, q: o.q || `أوجد ناتج: $$(${pt(A, v)})\\div(${pt(B, v)})$$`, steps: S, a: `$${pt(q, v)}${tail}$`, f: [{ type: 'expr', label: 'ناتج القسمة', a: ps(q, v), form: 'expanded' }, rem.length > 1 ? { type: 'expr', label: 'الباقي', a: ps(rem, v), form: 'expanded' } : { label: 'الباقي', a: Q.str(rem[0]) }], dv: [ps(A, v), ps(B, v)] }; },
    synthTex: (A, s, full = true) => { const M = [], W = [Q.of(A[0])]; for (let i = 1; i < A.length; i++) { M.push(Q.mul(W[i - 1], s)); W.push(Q.add(A[i], M[i - 1])); } return { W, tex: r`\begin{array}{r|${'r'.repeat(A.length)}}${Q.tex(s)}&${A.map(Q.tex).join('&')}\\${full ? `&&${M.map(Q.tex).join('&')}` : `&${'&'.repeat(A.length - 1)}`}\\\hline &${W.map((w, i) => (i === W.length - 1 ? (full ? `\\h{${Q.tex(w)}}` : '') : full || !i ? Q.tex(w) : '')).join('&')}\end{array}` }; },
    synth: (A, B, v = 'x', o = {}) => {
      A = A.map(Q.of); B = B.map(Q.of); const d = B[0], s = Q.neg(Q.div(B[1], d)), A1 = A.map((a) => Q.div(a, d)), t = P3.synthTex(A1, s), W = t.W, q = W.slice(0, -1), rem = Q.mul(W[W.length - 1], d), S = [];
      if (!one(d)) S.push([r`اجعل معامل $${v}$ في المقسوم عليه 1`, r`اقسم كل الحدود على ${Q.str(d)}: $$\frac{${pt(A1, v)}}{${pt([1, Q.div(B[1], d)], v)}}$$`, 'synth', { y: r`القسمة التركيبية مبنية على مقسوم عليه صورته $x-r$. وقسمة البسط والمقام على العدد نفسه لا تغير قيمة الكسر.` }]);
      S.push([r`حدّد $r$ واكتب المعاملات`, r`المقسوم عليه يصير صفرًا عند $r=${Q.tex(s)}$.${A.some(Q.zero) ? ' ضع صفرًا مكان كل حد غائب.' : ''} أنزل المعامل الأول كما هو: $$${P3.synthTex(A1, s, false).tex}$$`, 'synth'], [r`اضرب في $r$ واجمع، وكرّر`, r`$$${t.tex}$$`, 'synth'], ['اقرأ الناتج', r`الأعداد في الصف الأخير معاملات الناتج، ودرجته أقل بواحد: $$${pt(q, v)}$$${one(d) ? '' : r` والباقي $${Q.tex(W[W.length - 1])}$ مقسوم على $${pt([1, Q.div(B[1], d)], v)}$ ، وبضرب البسط والمقام في ${Q.str(d)} يصير فوق $${pt(B, v)}$.`}`, 'synth']);
      return P3._div(A, B, trim(q), [rem], v, S, '', o);
    },

    /* ---------- الدوال ---------- */
    value: (A, x, nm = 'f', v = 'x') => { const y = at(A, x), parts = terms(A, v).filter(([c]) => !Q.zero(c)).map(([c, t]) => [c, t.replace(v, '')]), ev = A.map((c, i) => Q.mul(c, [...Array(A.length - 1 - i)].reduce((p) => Q.mul(p, x), Q.of(1)))).filter((q, i) => !Q.zero(A[i])); return { y, steps: [['عوّض عن المتغير', `$$${nm}(\\h{${Q.dec(x)}})=${terms(A, v).filter(([c]) => !Q.zero(c)).map(([c, t], i) => (Q.num(c) < 0 ? '-' : i ? '+' : '') + (t && one(abs(c)) ? '' : Q.dec(abs(c))) + t.replace(v, `(\\h{${Q.dec(x)}})`)).join('')}$$`, 'pval'], ['احسب كل حد', `$$${ev.map((q, i) => (Q.num(q) < 0 ? '-' : i ? '+' : '') + Q.dec(abs(q))).join('')}$$`], ['اجمع', `$$${nm}(${Q.dec(x)})=${Q.dec(y)}$$`]], a: `$${nm}(${Q.dec(x)})=${Q.dec(y)}$`, f: [{ label: `$${nm}(${Q.dec(x)})=$`, a: Q.str(y) }], ev: [ps(A), Q.str(x)] }; },
    /** k·f(B(v)) + ... : L = [[k, اسم, A, B]] */
    compose: (L, v) => { const Z = L.map(([k, nm, A, B]) => ({ k, nm, A, B, c: comp(A, B), s: scale(k, comp(A, B)) })), T = Z.reduce((S, z) => add(S, z.s), [0]), ks = (k, f) => (f ? '' : Q.num(k) < 0 ? '-' : '+') + (f && Q.num(k) < 0 ? '-' : '') + (one(abs(k)) ? '' : Q.dec(abs(k))); const q = Z.map((z, i) => `${ks(z.k, !i)}${z.nm}(${pt(z.B, v)})`).join(''); return { T, q: `$${q}$`, steps: [...Z.flatMap((z) => [[r`جد $${z.nm}(${pt(z.B, v)})$`, `$$${terms(z.A, 'x').filter(([c]) => !Q.zero(c)).map(([c, t], i) => (Q.num(c) < 0 ? '-' : i ? '+' : '') + (t && one(abs(c)) ? '' : Q.tex(abs(c))) + t.replace('x', `(\\h{${pt(z.B, v)}})`)).join('')}=${pt(z.c, v)}$$`, 'pval'], ...(one(z.k) ? [] : [[`اضرب في ${Q.dec(z.k)}`, `$$${pt(z.s, v)}$$`, 'pval']])]), ...(Z.length > 1 ? [['اجمع الحدود المتشابهة', `$$${Z.map((z) => `\\left(${pt(z.s, v)}\\right)`).join('+')}=${pt(T, v)}$$`, 'padd']] : [])], a: `$${pt(T, v)}$`, f: [{ type: 'expr', label: 'الناتج', a: ps(T, v), form: 'expanded' }], cmp: L.map(([k, , A, B]) => [Q.num(k), ps(A), ps(B, v)]) }; },
    /** معادلة على الصورة التربيعية a·x^{2k}+b·x^{k}+c=0 مع u=x² */
    biq: (a, b, c, o = {}) => { const v = o.v || 'x', R = roots(a, b, c), us = R.S, S = [[r`اكتبها على الصورة التربيعية`, r`$$${sumT([[a, `(${v}^2)^2`, ''], [b, `(${v}^2)`, ''], [c, '', '']], 1)}=0$$`, 'qshape'], [r`افرض $u=${v}^2$`, r`$$${pt([a, b, c], 'u')}=0$$`, 'qshape']]; const t = us.map(rt), str = t.flatMap((z) => [z.str, '-' + z.str]); S.push([r`حلّ بالنسبة إلى $u$`, r`$$u=${us.map(Q.tex).join(r`\quad\text{,}\quad u=`)}$$`, 'zprod'], [r`ارجع إلى $${v}$`, us.map((u, i) => r`$$${v}^2=${Q.tex(u)}\;\Rightarrow\;${v}=\pm ${t[i].tex}$$`).join(''), 'qshape', { y: r`السؤال عن $${v}$ وليس عن $u$. كل قيمة للمربع تعطي قيمتين متعاكستين، لذلك تحصل على أربعة حلول، وهذا يوافق الدرجة الرابعة.` }]); return { q: r`حل المعادلة: $${pt([a, 0, b, 0, c], v)}=0$`, steps: S, a: `$${v}=${t.map((z) => '\\pm ' + z.tex).join(',\\;')}$`, f: [{ type: 'set', label: 'الحلول الأربعة', a: str, form: 'rad' }], eqn: ps([a, 0, b, 0, c], v) }; },
    pt, ps, add, mul, scale, comp, at, trim, rt, sqf, roots, kind, KINDS, ct, cs, sumT, terms, par,
  };
  /* ---------- نظريتا الباقي والعوامل، والجذور والأصفار ---------- */
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const num = (A) => A.map(Q.num), LET = (n) => (n === 1 ? 'مرة' : n === 2 ? 'مرتين' : n + ' مرات');
  /** تحليل كثيرة حدود بمعاملات صحيحة: { k, L: [[معاملات، تكرار]] } */
  const factor = (A) => {
    A = A.slice(); let k = A.reduce(gcd, 0); if (A[0] < 0) k = -k; A = A.map((x) => x / k); const L = [], put = (F, m = 1) => { const e = L.find(([G]) => G.join() === F.join()); if (e) e[1] += m; else L.push([F, m]); };
    while (A.length > 1 && A[A.length - 1] === 0) { put([1, 0]); A = A.slice(0, -1); }
    const divs = (n) => { n = Math.abs(n); return Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0); };
    again: while (A.length > 2) { for (const q of divs(A[0])) for (const t of divs(A[A.length - 1])) for (const s of [t, -t]) if (gcd(s, q) === 1 && Q.zero(at(A, Q.mk(s, q)))) { const W = []; let c = 0; for (let i = 0; i < A.length - 1; i++) { c = (A[i] + c * s) / q; W.push(c); } put([q, -s]); A = W; continue again; } break; }
    if (A.length === 5 && !A[1] && !A[3]) { const [a, , b, , c] = A, D = b * b - 4 * a * c; if (D >= 0 && Number.isInteger(Math.sqrt(D))) { factor([a, b, c]).L.forEach(([[q, s], m]) => put([q, 0, s], m)); A = [1]; } }
    if (A.length > 1) put(A); return { k, L };
  };
  const facStr = ({ k, L }, tex, v = 'x') => { const one2 = L.length === 1 && L[0][1] === 1 && Math.abs(k) === 1; return (k === 1 ? '' : k === -1 ? '-' : k) + L.map(([F, m]) => { const s = tex ? pt(F, v) : ps(F, v), mono = F.length === 2 && F[1] === 0 && F[0] === 1; return (mono || one2 ? s : '(' + s + ')') + (m > 1 ? '^' + m : ''); }).join(''); };
  Object.assign(P3, {
    factor, facStr,
    /** f(r) بالتعويض التركيبي */
    sub: (A, x, nm = 'f', v = 'x') => { const t = P3.synthTex(A.map(Q.of), Q.of(x)), y = t.W[t.W.length - 1], miss = A.some((c) => Q.zero(c)); return { y, steps: [[r`استعمل القسمة التركيبية بالعدد $${Q.tex(x)}$`, r`حسب نظرية الباقي: $${nm}(${Q.tex(x)})$ يساوي باقي القسمة على $${pt([1, Q.neg(x)], v)}$.${miss ? ' ضع صفرًا مكان كل حد غائب.' : ''} $$${t.tex}$$`, 'remth'], ['اقرأ الباقي', `$$${nm}(${Q.tex(x)})=${Q.dec(y)}$$`, 'remth']], a: `$${nm}(${Q.tex(x)})=${Q.dec(y)}$`, f: [{ label: `$${nm}(${Q.tex(x)})=$`, a: Q.str(y) }], ev: [ps(A), Q.str(x)] }; },
    /** هل (q x + s) عامل؟ ثم أوجد العوامل الأخرى */
    isFactor: (A, B, v = 'x') => {
      const x = Q.mk(-B[1], B[0]), t = P3.synthTex(A.map(Q.of), x), rem = t.W[t.W.length - 1], ok = Q.zero(rem), S = [['طبّق نظرية العوامل', r`$${pt(B, v)}$ يساوي صفرًا عند $${v}=${Q.tex(x)}$ ، فاحسب قيمة كثيرة الحدود عنده: $$${t.tex}$$`, 'facth'], ['اقرأ الباقي', ok ? r`الباقي صفر، إذن $${pt(B, v)}$ **عامل**.` : r`الباقي $${Q.tex(rem)}\ne0$ ، إذن $${pt(B, v)}$ **ليس عاملًا**.`, 'facth']];
      const F = factor(A), q = num(t.W.slice(0, -1)).map((c) => c / B[0]), G = ok && factor(q), whole = facStr(F, 1, v);
      if (ok) S.push(['استعمل ناتج القسمة', r`$$${pt(A, v)}=(${pt(B, v)})(${pt(q, v)})$$${B[0] > 1 ? r` (قسمنا الصف الأخير على ${B[0]} لأن المقسوم عليه $${pt(B, v)}$)` : ''}`, 'facth']); if (ok && (G.L.length > 1 || G.L[0][1] > 1 || G.k !== 1)) S.push(['حلّل الناتج', `$$${pt(q, v)}=${facStr(G, 1, v)}$$`, 'fmeth']);
      return { ok, q: r`حدّد ما إذا كان $${pt(B, v)}$ عاملًا من عوامل كثيرة الحدود $${pt(A, v)}$ أم لا، ثم حلّلها تحليلًا تامًّا.`, steps: S, a: ok ? r`نعم، والتحليل التام: $${whole}$` : 'ليس عاملًا.', f: [{ type: 'choice', label: r`هل $${pt(B, v)}$ عامل؟`, o: ['نعم', 'لا'], a: ok ? 0 : 1 }, ...(ok ? [{ type: 'expr', label: 'التحليل التام', a: facStr(F, 0, v), form: 'factored' }] : [])], chk: ps(A, v), eqs: ok ? [facStr(F, 0, v)] : [] };
    },
    /** حل معادلة كثيرة حدود بالتحليل مع عدد الجذور وأنواعها. o.pre خطوات التحليل، o.raw نص المعادلة */
    solve: (A, o = {}) => {
      const v = o.v || 'x', F = factor(A), R = []; let re = 0, im = 0; const W = [];
      for (const [G, m] of F.L) { const rep = m > 1 ? ' (مكرر ' + LET(m) + ')' : ''; if (G.length === 2) { const x = Q.mk(-G[1], G[0]); R.push([Q.str(x), Q.tex(x)]); re += m; W.push(r`$${pt(G, v)}=0\;\Rightarrow\;${v}=${Q.tex(x)}$${rep}`); } else { const [a, b, c] = G, T = roots(a, b, c); let t; if (!b) { const z = rt(Q.mk(-c, a)); R.push([z.str, z.tex], ['-' + z.str, '-' + z.tex]); t = r`${v}^2=${Q.tex(Q.mk(-c, a))}\;\Rightarrow\;${v}=\pm ${z.tex}`; } else { T.str.forEach((s, i) => R.push([s, T.tex[i]])); t = r`${v}=\frac{${-b}\pm\sqrt{${T.D}}}{${2 * a}}=${T.pm}`; } T.D < 0 ? (im += 2 * m) : (re += 2 * m); W.push(r`$${pt(G, v)}=0\;\Rightarrow\;${t}$${rep}`); } }
      const zr = o.zeros, n = A.length - 1, uniq = F.L.reduce((s, [G]) => s + G.length - 1, 0);
      return { q: o.q || (r`حل المعادلة، واذكر عدد جذورها وأنواعها: $${o.raw || pt(A, v) + '=0'}$`), steps: [...(o.pre || [['حلّل', `$$${facStr(F, 1, v)}=0$$`, 'fmeth']]), [zr ? 'ساوِ كل عامل بالصفر' : 'خاصية الضرب الصفري', W.join('\n'), 'zprod'], ['عُدّ الجذور', r`الدرجة ${n}، فعدد الجذور ${n} مع التكرار: ${re} حقيقية و${im} تخيلية.`, 'fta']], a: `$${v}=${R.map((x) => x[1]).join(',\\;')}$` + ' ، ' + (re ? `عدد الجذور الحقيقية ${re}${uniq < n ? ' (مع التكرار)' : ''}` : 'لا جذور حقيقية') + (im ? ` وعدد التخيلية ${im}.` : ' ولا جذور تخيلية.'), f: [{ type: 'set', label: uniq < n ? 'الجذور المختلفة' : 'الجذور كلها', a: R.map((x) => x[0]), form: 'rad' }, { label: 'عدد الجذور الحقيقية (مع التكرار)', a: re }, { label: 'عدد الجذور التخيلية', a: im }], eqn: ps(A, v) };
    },
    /** قانون ديكارت للإشارات */
    signs: (A, nm = 'f') => {
      const n = A.length - 1, B = A.map((c, i) => ((n - i) % 2 ? -c : c)), cnt = (Z) => { Z = Z.filter(Boolean); return Z.slice(1).reduce((s, c, i) => s + (c * Z[i] < 0 ? 1 : 0), 0); }, sg = (Z) => `$${Z.filter(Boolean).map((c) => (c < 0 ? '-' : '+')).join('\\;\\;')}$`, down = (k) => Array.from({ length: Math.floor(k / 2) + 1 }, (_, i) => k - 2 * i), p = cnt(A), m = cnt(B), Pp = down(p), M = down(m), rows = Pp.flatMap((a) => M.map((b) => [a, b, n - a - b])).filter((x) => x[2] >= 0), im = [...new Set(rows.map((x) => x[2]))].sort((a, b) => a - b), or = (L) => L.join(' أو '), chg = (k) => (k === 0 ? 'لا يوجد أي تغير' : k === 1 ? 'تغير واحد' : k === 2 ? 'تغيران' : k + ' تغيرات');
      return { q: r`اذكر العدد الممكن للأصفار الحقيقية الموجبة، والحقيقية السالبة، والتخيلية للدالة: $${nm}(x)=${pt(A)}$`, steps: [['الدرجة', `الدرجة ${n}، فللدالة ${n} أصفار بين حقيقية وتخيلية.`, 'fta'], [r`تغيرات إشارة $${nm}(x)$`, `الإشارات: ${sg(A)}\n${chg(p)}، فعدد الأصفار الموجبة: ${or(Pp)}.`, 'descartes'], [r`تغيرات إشارة $${nm}(-x)$`, r`$$${nm}(-x)=${pt(B)}$$ الإشارات: ${sg(B)}
${chg(m)}، فعدد الأصفار السالبة: ${or(M)}.`, 'descartes', { y: r`وضع $-x$ مكان $x$ يعكس المنحنى حول محور $y$ ، فتصير الأصفار السالبة موجبة ونعدّها بالقاعدة نفسها. عمليًا: تنقلب إشارة الحدود ذات الأس الفردي فقط.` }], ['كوّن الجدول', App.table(['موجبة', 'سالبة', `تخيلية = ${n} ناقص مجموعهما`], rows), 'fta']], a: `الموجبة: ${or(Pp)}. السالبة: ${or(M)}. التخيلية: ${or(im)}.`, f: [{ type: 'set', list: 1, label: 'كل الأعداد الممكنة للموجبة', a: Pp.map(String) }, { type: 'set', list: 1, label: 'كل الأعداد الممكنة للسالبة', a: M.map(String) }, { type: 'set', list: 1, label: 'كل الأعداد الممكنة للتخيلية', a: im.map(String) }], sg: A };
    },
    /** دالة من أصفارها: عدد صحيح أو [حقيقي، تخيلي] */
    fromZeros: (Z, v = 'x') => {
      const cx = Z.filter(Array.isArray), re = Z.filter((z) => !Array.isArray(z)), qd = cx.map(([a, b]) => [1, -2 * a, a * a + b * b]), all = [...re.map((z) => [1, -z]), ...qd], T = all.reduce((S, f) => mul(S, f), [1]), S = [], sh = (F) => (F.length === 2 && Q.zero(F[1]) ? v : `(${pt(F, v)})`);
      if (cx.length) S.push(['أضف المرافق', cx.map((z) => `بما أن $${ct(z)}$ صفر، فإن $${ct([z[0], -z[1]])}$ صفر أيضًا.`).join('\n'), 'cpair']);
      S.push(['حوّل كل صفر إلى عامل', `$$P(${v})=${re.map((z) => sh([1, -z])).join('')}${cx.map((z) => `[${v}-(${ct(z)})][${v}-(${ct([z[0], -z[1]])})]`).join('')}$$`, 'zfac']);
      cx.forEach((z, i) => S.push(['اضرب العاملين المترافقين', z[0] ? `$$(${pt([1, -z[0]], v)})^2-(${ct([0, Math.abs(z[1])])})^2=${pt([1, -2 * z[0], z[0] * z[0]], v)}+${z[1] * z[1]}=${pt(qd[i], v)}$$` : `$$${v}^2-(${ct([0, Math.abs(z[1])])})^2=${pt(qd[i], v)}$$`, 'conj', { y: 'العاملان المترافقان فرق بين مربعين، ومربع الجزء التخيلي سالب، فيختفي العدد التخيلي وتبقى معاملات حقيقية.' }]));
      let acc = all[0]; for (let i = 1; i < all.length; i++) { const N = mul(acc, all[i]); S.push([i === all.length - 1 ? 'اضرب واجمع المتشابه' : 'اضرب أول عاملين', `$$${sh(acc)}${sh(all[i])}=${pt(N, v)}$$`, 'pmul']); acc = N; }
      return { T, q: r`اكتب دالة كثيرة حدود درجتها أقل ما يمكن، ومعاملات حدودها أعداد صحيحة، إذا كانت الأعداد الآتية من أصفارها: $${Z.map((z) => (Array.isArray(z) ? ct(z) : z)).join(',\\;')}$`, steps: S, a: `$P(${v})=${pt(T, v)}$`, f: [{ type: 'expr', label: `$P(${v})=$`, a: ps(T, v), form: 'expanded' }], zs: Z, poly: num(T) };
    },
  });
  App.P3 = P3; App.C3 = C3;

  /**
   * سلسلة تبسيط: chain(n, ص, 'العبارة', 'الجواب', [[عنوان، '=عبارة' أو نص، قاعدة]], خيارات)
   * كل عبارة تبدأ بعلامة = تُعرض معادلةً، ويتأكد برنامج الفحص أنها تكافئ العبارة الأصلية.
   */
  App.chain = (n, src, e, ans, steps, o = {}) => {
    const show = (s) => App.tx(s), eqs = [], st = steps.map(([t, b, c, z]) => { if (b[0] !== '=') return [t, b, c, z]; const parts = b.slice(1).split('=>').map((x) => x.trim().split('||')); eqs.push(...parts.map((x) => x[0])); return [t, `$${parts.map((x) => x[1] || show(x[0])).join('=')}$`, c, z]; });
    return { n, src, q: (o.ask || 'بسّط العبارة:') + ` $${o.tex || show(e)}$`, steps: st, a: `$${o.atex || show(ans)}$`, f: [{ type: 'expr', label: o.lab || 'الناتج', a: ans, form: o.form || 'simple', pos: o.pos, keys: o.keys }], chk: e, eqs, title: o.title, extra: o.extra, note: o.note, g: o.g };
  };
  /** رسم تقريبي أملس يمر بنقاط، بسهمين في الطرفين */
  let sid = 0;
  App.sketch = (P, o = {}) => {
    const tk = o.tk, id = "sk" + ++sid, w = o.w || [-4, 4, -4, 4], S = o.s || 240, k = (S - 16) / (w[1] - w[0]), X0 = (x) => 8 + (x - w[0]) * k, Y0 = (y) => S - 8 - (y - w[2]) * ((S - 16) / (w[3] - w[2]));
    // ميل صفري عند القمم والقيعان، فلا يتجاوز المنحنى نقاطه
    const m = P.map((p, i) => { const a = P[i - 1], b = P[i + 1]; if (!a || !b) return null; const s1 = (p[1] - a[1]) / (p[0] - a[0]), s2 = (b[1] - p[1]) / (b[0] - p[0]); return s1 * s2 <= 0 ? 0 : (2 * s1 * s2) / (s1 + s2); }); m[0] = (P[1][1] - P[0][1]) / (P[1][0] - P[0][0]) * 1.4; const L = P.length - 1; m[L] = (P[L][1] - P[L - 1][1]) / (P[L][0] - P[L - 1][0]) * 1.4;
    const f = (n) => n.toFixed(1); let d = `M${f(X0(P[0][0]))} ${f(Y0(P[0][1]))}`; for (let i = 0; i < L; i++) { const [a, b] = P[i], [c, e] = P[i + 1], h = (c - a) / 3; d += `C${f(X0(a + h))} ${f(Y0(b + m[i] * h))} ${f(X0(c - h))} ${f(Y0(e - m[i + 1] * h))} ${f(X0(c))} ${f(Y0(e))}`; }
    return `<figure class="plot sk" dir="ltr" style="max-width:${S}px"><svg viewBox="0 0 ${S} ${S}" role="img" aria-label="${o.al || 'منحنى دالة كثيرة حدود'}"><defs><marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--l1)"/></marker></defs><g class="axes"><path d="M6 ${f(Y0(0))}H${S - 6}M${f(X0(0))} ${S - 6}V6"/></g><path d="${d}" fill="none" stroke="var(--l1)" stroke-width="2.8" marker-start="url(#${id})" marker-end="url(#${id})"/><g class="ticks">${tk ? [-1, 1].map((q) => `<text x="${f(X0(q * tk))}" y="${f(Y0(0) + 14)}" text-anchor="middle">${q * tk}</text>`).join("") : ""}<text class="ax" x="${S - 14}" y="${f(Y0(0) - 6)}">x</text><text class="ax" x="${f(X0(0) + 6)}" y="14">f(x)</text></g></svg></figure>`;
  };
})(typeof window !== 'undefined' ? window : globalThis);
