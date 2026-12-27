/* بُناة الفصل الثاني: كل عملية على المصفوفات تُحسب بكسور دقيقة وتُكتب خطواتها. */
(function (g) {
  const App = g.App, Q = App.Q, r = String.raw;
  const raw = (v) => (typeof v === 'object' ? Q.tex(v) : typeof v === 'string' && /^-?\d+\/\d+$/.test(v) ? Q.tex(v) : String(v));
  const body = (A, hl) => A.map((R, i) => R.map((v, j) => (hl && hl(i, j) ? `\\h{${raw(v)}}` : raw(v))).join('&')).join(A.some((R) => R.some((v) => raw(v).includes('frac'))) ? '\\\\[5pt]' : '\\\\');
  const mt = (A, hl) => `\\begin{bmatrix}${body(A, hl)}\\end{bmatrix}`, vt = (A, hl) => `\\begin{vmatrix}${body(A, hl)}\\end{vmatrix}`;
  const ord = (A) => [A.length, A[0].length], ox = (m, n) => `${m}\\times ${n}`;
  const map2 = (A, f) => A.map((R, i) => R.map((v, j) => f(v, i, j)));
  const same = (A, B) => A.length === B.length && A[0].length === B[0].length;
  const par = (v) => `(${raw(v)})`, neg = (v) => /^-/.test(raw(v));
  const prod = (a, b, first) => { const s = `${neg(a) && !first ? par(a) : raw(a)}${par(b)}`; return first ? s : '+' + s; };
  const dot = (R, C) => R.map((a, k) => prod(a, C[k], !k)).join(''), dotv = (R, C) => R.reduce((s, a, k) => Q.add(s, Q.mul(a, C[k])), Q.of(0));
  const col = (B, j) => B.map((R) => R[j]);
  const mul = (A, B) => A.map((R) => B[0].map((_, j) => dotv(R, col(B, j))));
  const det2 = (A) => Q.sub(Q.mul(A[0][0], A[1][1]), Q.mul(A[1][0], A[0][1]));
  const diag = (A) => { const t = (a, b, c) => ({ p: [a, b, c], v: Q.mul(Q.mul(a, b), c) }), [[a, b, c], [d, e, f], [m, n, o]] = A; return { dn: [t(a, e, o), t(b, f, m), t(c, d, n)], up: [t(m, e, c), t(n, f, a), t(o, d, b)] }; };
  const sum = (L) => L.reduce((s, x) => Q.add(s, x.v), Q.of(0));
  const det3 = (A) => { const D = diag(A); return Q.sub(sum(D.dn), sum(D.up)); };
  const det = (A) => (A.length === 2 ? det2(A) : det3(A));
  const trip = ({ p, v }) => `${raw(p[0])}${par(p[1])}${par(p[2])}=${Q.tex(v)}`;
  const plus = (L) => L.map((x, i) => (i && neg(x.v) ? `+(${Q.tex(x.v)})` : (i ? '+' : '') + Q.tex(x.v))).join('');
  const minus = (a, b) => `${Q.tex(a)}-${neg(b) ? `(${Q.tex(b)})` : Q.tex(b)}`;
  const fA = (A) => map2(A, (v) => (typeof v === 'object' ? Q.str(v) : String(v)));
  const POSS = ['العملية ممكنة', 'العملية غير ممكنة'];
  const no = (why) => ({ f: [{ type: 'choice', label: 'هل العملية ممكنة؟', o: POSS, a: 1 }], a: why });

  const X2 = {
    mt, vt, mul, det, det2, det3, ord, ox, raw,
    order: (A) => { const [m, n] = ord(A); return { steps: [['عُدّ الصفوف', `الصفوف أفقية. عددها ${m}.`, 'order'], ['عُدّ الأعمدة', `الأعمدة رأسية. عددها ${n}.`, 'order'], ['اكتب الصفوف أولًا', r`الرتبة: عدد الصفوف $\times$ عدد الأعمدة.`, 'order']], a: r`$${ox(m, n)}$`, f: [{ label: 'عدد الصفوف', a: m }, { label: 'عدد الأعمدة', a: n }] }; },
    elem: (A, nm, i, j) => ({ steps: [['اقرأ الدليلين', r`في $${nm}_{${i}${j}}$ الرقم الأول ${i} للصف، والثاني ${j} للعمود.`, 'elem'], ['حدّد الموقع', r`$$${mt(A, (a, b) => a === i - 1 && b === j - 1)}$$`]], a: r`$${nm}_{${i}${j}}=${raw(A[i - 1][j - 1])}$`, f: [{ type: 'expr', label: r`$${nm}_{${i}${j}}=$`, a: String(A[i - 1][j - 1]), form: 'any' }] }),
    /** جمع أو طرح */
    add: (A, B, s = 1) => {
      const w = s > 0 ? 'اجمع' : 'اطرح', op = s > 0 ? '+' : '-';
      if (!same(A, B)) return { steps: [['قارن الرتبتين', r`رتبة الأولى $${ox(...ord(A))}$ ورتبة الثانية $${ox(...ord(B))}$ ، وهما مختلفتان.`, 'madd'], ['القرار', `بعض العناصر ليس له عنصر مناظر، فلا يمكن ${s > 0 ? 'الجمع' : 'الطرح'}.`, 'madd']], ...no(`لا يمكن إجراء العملية، لأن الرتبتين مختلفتان.`) };
      const C = map2(A, (v, i, j) => (s > 0 ? Q.add(v, B[i][j]) : Q.sub(v, B[i][j]))), show = Q.dec;
      const D = A.flat().concat(B.flat()).some((v) => /\./.test(v)) ? map2(C, show) : C;
      return { C, steps: [['تأكد من الرتبة', r`لكل منهما الرتبة $${ox(...ord(A))}$ ، فالعملية ممكنة.`, 'madd'], [`${w} العناصر المتناظرة`, r`$$${`\\begin{bmatrix}${A.map((R, i) => R.map((v, j) => `${raw(v)}${op}${neg(B[i][j]) ? par(B[i][j]) : raw(B[i][j])}`).join('&')).join('\\\\')}\\end{bmatrix}`}$$`, 'madd'], ['بسّط', r`$$${mt(D)}$$`]], a: r`$$${mt(D)}$$`, f: [{ type: 'matrix', label: 'الناتج', a: fA(C) }] };
    },
    scal: (k, A) => { const C = map2(A, (v) => Q.mul(k, v)); return { C, steps: [['وزّع العدد على كل العناصر', r`$$\begin{bmatrix}${A.map((R) => R.map((v) => `${raw(k)}${par(v)}`).join('&')).join('\\\\')}\end{bmatrix}$$`, 'scal'], ['احسب كل ضرب', r`$$${mt(C)}$$`]], a: r`$$${mt(C)}$$`, f: [{ type: 'matrix', label: 'الناتج', a: fA(C) }] }; },
    /** تركيبة: [[k,A],[l,B],...] */
    combo: (T) => {
      const P = T.map(([k, A]) => map2(A, (v) => Q.mul(k, v))), C = P.reduce((S, M) => map2(S, (v, i, j) => Q.add(v, M[i][j])));
      return { C, steps: [['اضرب كل مصفوفة في عددها أولًا', T.map(([k, A], i) => r`$$${raw(k)}${mt(A)}=${mt(P[i])}$$`).join('\n'), 'mops'], ['ثم اجمع العناصر المتناظرة', r`$$${P.map((M) => mt(M)).join('+')}$$`, 'madd'], ['بسّط', r`$$${mt(C)}$$`]], a: r`$$${mt(C)}$$`, f: [{ type: 'matrix', label: 'الناتج', a: fA(C) }] };
    },
    orders: (a, b, c, d) => (b === c ? { steps: [['اكتب الرتبتين متجاورتين', r`$$${a}\times\h{${b}}\qquad\h{${c}}\times ${d}$$`, 'mdef'], ['قارن العددين الداخليين', `${b} يساوي ${c}، فالضرب معرّف.`, 'mdef'], ['خذ العددين الخارجيين', r`رتبة الناتج $${ox(a, d)}$`, 'mdef']], a: r`الضرب معرّف، ورتبة الناتج $${ox(a, d)}$`, f: [{ label: 'عدد صفوف الناتج', a }, { label: 'عدد أعمدة الناتج', a: d }] } : { steps: [['اكتب الرتبتين متجاورتين', r`$$${a}\times\h{${b}}\qquad\h{${c}}\times ${d}$$`, 'mdef'], ['قارن العددين الداخليين', `${b} لا يساوي ${c}.`, 'mdef']], ...no('الضرب غير معرّف، لأن عدد أعمدة الأولى لا يساوي عدد صفوف الثانية.') }),
    times: (A, B) => {
      const [m, k] = ord(A), [k2, n] = ord(B); if (k !== k2) return X2.orders(m, k, k2, n); const C = mul(A, B);
      return { C, steps: [['هل الضرب معرّف؟', r`$${m}\times\h{${k}}$ في $\h{${k2}}\times ${n}$: العددان الداخليان متساويان، ورتبة الناتج $${ox(m, n)}$.`, 'mdef'], ...A.map((R, i) => [m === 1 ? 'اضرب الصف في كل عمود' : `الصف ${i + 1} في كل عمود`, C[0].map((_, j) => r`$$c_{${i + 1}${j + 1}}=${dot(R, col(B, j))}=${raw(C[i][j])}$$`).join(''), 'mmul']), ['رتّب النواتج', r`$$${mt(C)}$$`, 'mmul']], a: r`$$${mt(C)}$$`, f: [{ type: 'matrix', label: 'الناتج', a: fA(C) }] };
    },
    dtm: (A) => {
      const v = det(A), f = [{ label: 'قيمة المحددة', a: Q.str(v) }];
      if (A.length === 2) { const [[a, b], [c, d]] = A, x = Q.mul(a, d), y = Q.mul(c, b); return { v, steps: [['اضرب القطرين', r`القطر الرئيس: $${raw(a)}${par(d)}=${raw(x)}$
        القطر الآخر: $${raw(c)}${par(b)}=${raw(y)}$`, 'det2'], ['اطرح: الرئيس ناقص الآخر', r`$$${minus(x, y)}=${raw(v)}$$`, 'det2']], a: r`$${raw(v)}$`, f }; }
      const D = diag(A), s = sum(D.dn), t = sum(D.up);
      return { v, steps: [['أعد كتابة العمودين الأول والثاني', r`$$\left|\begin{array}{ccc}${body(A)}\end{array}\right|\begin{array}{cc}${body(A.map((R) => R.slice(0, 2)))}\end{array}$$`, 'det3'], ['الأقطار النازلة (من اليسار إلى اليمين)', D.dn.map((x) => `$$${trip(x)}$$`).join('') + r`المجموع: $${plus(D.dn)}=${raw(s)}$`, 'det3'], ['الأقطار الصاعدة', D.up.map((x) => `$$${trip(x)}$$`).join('') + r`المجموع: $${plus(D.up)}=${raw(t)}$`, 'det3'], ['اطرح: النازلة ناقص الصاعدة', r`$$${minus(s, t)}=${raw(v)}$$`, 'det3']], a: r`$${raw(v)}$`, f };
    },
    area: (P, o = {}) => { const A = P.map((p) => [...p, 1]), D = X2.dtm(A), v = D.v, h = Q.div(v, 2), abs = Q.num(h) < 0 ? Q.neg(h) : h; return { v: abs, steps: [['ضع الرؤوس في محددة', r`كل صف فيه إحداثيا رأس ثم العدد 1: $$A=\frac12${vt(A)}$$`, 'tri'], ...D.steps.slice(1), ['اضرب في النصف وخذ القيمة المطلقة', r`$$\frac12(${raw(v)})=${raw(h)}\;\Rightarrow\;|A|=${Q.dec(abs)}$$`, 'tri'], ...(o.post || [])], a: o.a || r`$${Q.dec(abs)}$ وحدة مربعة`, f: o.f || [{ label: 'المساحة', a: Q.str(abs) }] }; },
    eq: (R, V) => R.map((row) => { let s = ''; V.forEach((v, k) => { const c = row[k], n = Q.num(c); if (!n) return; const m = Math.abs(n); s += (n < 0 ? '-' : s ? '+' : '') + (m === 1 ? '' : raw(c).replace(/^-/, '')) + v; }); return `${s}=${raw(row[V.length])}`; }),
    sysTex: (R, V) => r`$$\begin{aligned}${X2.eq(R, V).map((e) => e.replace('=', '&=')).join('\\\\')}\end{aligned}$$`,
    cramer: (R, V) => { V = V || ['x', 'y', 'z'].slice(0, R.length);
      const n = R.length, C = R.map((x) => x.slice(0, n)), k = R.map((x) => x[n]), d = det(C), short = (A) => { if (n === 2) { const [[a, b], [c, e]] = A; return `${raw(a)}${par(e)}-${neg(c) ? par(c) : raw(c)}${par(b)}`; } const D = diag(A); return minus(sum(D.dn), sum(D.up)); };
      const s = [['محددة مصفوفة المعاملات', r`$$|C|=${vt(C)}=${short(C)}=${raw(d)}$$`, n === 2 ? 'cramer' : 'cramer3']];
      if (Q.zero(d)) return { d, steps: [...s, ['النتيجة', 'المحددة صفر، فلا يوجد حل وحيد للنظام.', 'cramer']], ...no('ليس للنظام حل وحيد.') };
      const S = V.map((v, j) => { const M = C.map((row, i) => row.map((x, t) => (t === j ? k[i] : x))), e = det(M), z = Q.div(e, d); s.push([r`جد $${v}$: ضع الثوابت مكان عمود $${v}$`, r`$$${v}=\frac{${vt(M, (_, t) => t === j)}}{${raw(d)}}=\frac{${short(M)}}{${raw(d)}}=\frac{${raw(e)}}{${raw(d)}}=${raw(z)}$$`, n === 2 ? 'cramer' : 'cramer3']); return z; });
      return { S, d, steps: s, a: r`$$\left(${S.map(raw).join(',')}\right)$$`, f: V.map((v, j) => ({ label: `$${v}=$`, a: Q.str(S[j]) })) };
    },
    inv: (A, nm = 'A') => {
      const [[a, b], [c, d]] = A, D = det2(A), s = [['احسب المحددة', r`$$|${nm}|=${raw(a)}${par(d)}-${neg(c) ? par(c) : raw(c)}${par(b)}=${raw(D)}$$`, 'inv2']];
      if (Q.zero(D)) return { steps: [...s, ['القرار', r`المحددة صفر، ولا تجوز القسمة على صفر في $\frac1{|${nm}|}$.`, 'inv2']], f: [{ type: 'choice', label: 'هل للمصفوفة نظير ضربي؟', o: ['نعم', 'لا'], a: 1 }], a: 'لا يوجد نظير ضربي.' };
      const J = [[d, Q.neg(b)], [Q.neg(c), a]], I = map2(J, (v) => Q.div(v, D));
      return { I, D, steps: [...s, ['بادل عنصري القطر الرئيس وغيّر إشارتي الآخر', r`$$${mt(J)}$$`, 'inv2'], [r`اضرب في $\frac1{|${nm}|}$`, r`$$${nm}^{-1}=${D.n === 1 && D.d === 1 ? '' : Q.tex(Q.div(1, D))}${mt(J)}=${mt(I)}$$`, 'inv2']], a: r`$$${nm}^{-1}=${mt(I)}$$`, f: [{ type: 'matrix', label: 'النظير الضربي', a: fA(I) }] };
    },
    isInv: (A, B, a = 'A', b = 'B') => { const P = mul(A, B), R = mul(B, A), id = (M) => M.every((x, i) => x.every((v, j) => Q.eq(v, i === j ? 1 : 0))), y = id(P); return { yes: y, steps: [[r`اضرب $${a}\cdot ${b}$`, r`$$${mt(A)}\cdot${mt(B)}=${mt(P)}$$`, 'mmul'], y ? [r`اضرب بالاتجاه الآخر $${b}\cdot ${a}$`, r`$$${mt(R)}$$`, 'invdef'] : ['قارن بمصفوفة الوحدة', 'الناتج ليس مصفوفة الوحدة، فلا حاجة للضرب في الاتجاه الآخر.', 'invdef'], ...(y ? [['قارن بمصفوفة الوحدة', r`الناتجان يساويان $I$.`, 'ident']] : [])], a: y ? 'نعم، كل منهما نظير ضربي للأخرى.' : 'لا، ليست أي منهما نظيرًا ضربيًا للأخرى.', f: [{ type: 'choice', label: 'هل كل منهما نظير ضربي للأخرى؟', o: ['نعم', 'لا'], a: y ? 0 : 1 }] }; },
    mateq: (R, V = ['x', 'y'], o = {}) => {
      const A = R.map((x) => x.slice(0, 2)), B = R.map((x) => [x[2]]), I = X2.inv(A), s = [...(o.pre || []), ['اكتب المعادلة المصفوفية', r`$$${mt(A)}\cdot${mt(V.map((v) => [v]))}=${mt(B)}$$`, 'mateq']];
      if (!I.I) return { steps: [...s, ...I.steps], ...no('لا يوجد حل وحيد، لأن مصفوفة المعاملات ليس لها نظير ضربي.') };
      const Z = mul(I.I, B); return { S: Z.map((z) => z[0]), steps: [...s, ['جد النظير الضربي لمصفوفة المعاملات', r`$|A|=${raw(I.D)}$ $$A^{-1}=${mt(I.I)}$$`, 'inv2'], [r`اضرب $A^{-1}$ في الثوابت`, r`$$${mt(V.map((v) => [v]))}=${mt(I.I)}\cdot${mt(B)}=${mt(Z)}$$`, 'mateq']], a: o.a ? o.a(Z) : r`$$(${V.join(',')})=\left(${Z.map((z) => raw(z[0])).join(',')}\right)$$`, f: V.map((v, j) => ({ label: o.lab ? o.lab[j] : `$${v}=$`, a: Q.str(Z[j][0]) })) };
    },
  };
  App.X2 = X2;
})(typeof window !== 'undefined' ? window : globalThis);
