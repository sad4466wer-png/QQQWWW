/* مولّدات الفصل الثاني: أرقام جديدة بنمط أسئلة الكتاب، والحل من assets/js/matrix.js */
(() => {
  const r = String.raw, { X2, M } = App, { mt, vt } = X2;
  const rnd = (R, m, n, a = -9, b = 9) => Array.from({ length: m }, () => Array.from({ length: n }, () => R.int(a, b)));
  const V = (v) => ({ v });
  App.generators('2-1', [
    { t: 'رتبة المصفوفة', ex: 'بنمط المثال 1a', make(R) { const m = R.int(1, 4), n = m === 1 ? R.int(2, 5) : R.int(1, 5), A = rnd(R, m, n); return { q: r`حدّد رتبة المصفوفة $${mt(A)}$`, ...X2.order(A), ...V({ k: 'order', A }) }; } },
    { t: 'قيمة عنصر', ex: 'بنمط المثال 1b', make(R) { const m = R.int(2, 4), n = R.int(2, 4), A = rnd(R, m, n, -20, 30), i = R.int(1, m), j = R.int(1, n); return { q: r`إذا كانت $A=${mt(A)}$ ، فما قيمة العنصر $a_{${i}${j}}$ ؟`, ...X2.elem(A, 'a', i, j), ...V({ k: 'elem', A, i, j }) }; } },
    { t: 'تساوي مصفوفتين', ex: 'بنمط مفهوم التساوي', make(R) { const a = R.int(2, 6), x = R.nz(-6, 8), b = R.nz(-7, 7), c = R.nz(-9, 9), y = R.nz(-6, 6), d = R.int(2, 5), e = R.int(-9, 9); const ax = a * x + b, dy = d * y;
      return { q: r`أوجد قيمتي $x$ و $y$ إذا كان: $$${mt([[M.lin([a, 'x'], [b]), c], [e, `${d}y`]])}=${mt([[ax, c], [e, dy]])}$$`, steps: [['ساوِ العناصر المتناظرة', r`$${M.lin([a, 'x'], [b])}=${ax}$ و $${d}y=${dy}$`, 'meq'], ['حل المعادلة الأولى', r`$${a}x=${ax - b}\;\Rightarrow\;x=${x}$`], ['حل المعادلة الثانية', r`$y=${y}$`]], a: r`$x=${x}$ و $y=${y}$`, f: [{ label: '$x=$', a: x }, { label: '$y=$', a: y }], ...V({ k: 'meq', p: [a, b, ax, d, dy] }) }; } },
  ]);
  App.generators('2-2', [
    { t: 'جمع وطرح', ex: 'بنمط المثال 1', make(R) { const s = R.bool() ? 1 : -1, m = R.int(1, 3), n = R.int(2, 3), A = rnd(R, m, n), bad = R.int(0, 5) === 0, B = rnd(R, m, bad ? n + 1 : n); return { q: r`أوجد الناتج إذا كان ذلك ممكنًا: $$${mt(A)}${s > 0 ? '+' : '-'}${mt(B)}$$`, ...X2.add(A, B, s), ...V({ k: 'combo', T: [[1, A], [s, B]] }) }; } },
    { t: 'الضرب في عدد', ex: 'بنمط المثال 2', make(R) { let k; do k = R.nz(-7, 8); while (Math.abs(k) < 2); const A = rnd(R, R.int(2, 3), R.int(2, 3)); return { q: r`أوجد الناتج: $$${k}${mt(A)}$$`, ...X2.scal(k, A), ...V({ k: 'combo', T: [[k, A]] }) }; } },
    { t: 'عمليات متعددة', ex: 'بنمط المثال 3', make(R) { let k, l; do { k = R.nz(-6, 6); l = R.nz(-6, 6); } while (Math.abs(k) < 2 || Math.abs(l) < 2); const m = R.int(2, 3), A = rnd(R, m, 2, -8, 8), B = rnd(R, m, 2, -8, 8); return { q: r`إذا كانت $A=${mt(A)}$ و $B=${mt(B)}$ فأوجد $${M.lin([k, 'A'], [l, 'B'])}$.`, ...X2.combo([[k, A], [l, B]]), ...V({ k: 'combo', T: [[k, A], [l, B]] }) }; } },
  ]);
  App.generators('2-3', [
    { t: 'هل الضرب معرّف؟', ex: 'بنمط المثال 1', make(R) { const a = R.int(1, 8), b = R.int(1, 8), d = R.int(1, 8), c = R.int(0, 2) ? b : R.int(1, 8); return { q: r`حدّد إذا كانت عملية الضرب معرّفة، وأوجد رتبة الناتج: $$A_{${a}\times ${b}}\cdot B_{${c}\times ${d}}$$`, ...X2.orders(a, b, c, d), ...V({ k: 'orders', p: [a, b, c, d] }) }; } },
    { t: 'ضرب مربعتين', ex: 'بنمط المثال 2', make(R) { const A = rnd(R, 2, 2, -7, 7), B = rnd(R, 2, 2, -7, 7); return { q: r`أوجد الناتج: $$${mt(A)}\cdot${mt(B)}$$`, ...X2.times(A, B), ...V({ k: 'mul', A, B }) }; } },
    { t: 'ضرب غير مربعتين', ex: 'بنمط المثال 4', make(R) { const m = R.int(1, 2), k = R.int(2, 3), n = R.int(1, 3), A = rnd(R, m, k, -6, 6), B = rnd(R, k, n, -6, 6); return { q: r`أوجد الناتج: $$${mt(A)}\cdot${mt(B)}$$`, ...X2.times(A, B), ...V({ k: 'mul', A, B }) }; } },
    { t: 'مسألة أسعار', ex: 'بنمط المثال 3', make(R) { const it = R.pick([['قلم', 'دفتر', 'مسطرة'], ['عصير', 'شطيرة', 'ماء'], ['كرة', 'قميص', 'حذاء']]), p = it.map(() => R.int(2, 25)), A = [it.map(() => R.int(3, 30)), it.map(() => R.int(3, 30))], t = X2.times(A, p.map((x) => [x])); return { q: `باع متجر في يومين الأصناف المبينة في الجدول. استعمل ضرب المصفوفات لإيجاد مبيعات كل يوم بالريال.${App.table(['اليوم', ...it], [['الأول', ...A[0]], ['الثاني', ...A[1]], ['السعر', ...p]])}`, ...t, a: r`اليوم الأول ${App.Q.str(t.C[0][0])} ريال، واليوم الثاني ${App.Q.str(t.C[1][0])} ريال.`, f: [{ label: 'مبيعات اليوم الأول', a: App.Q.num(t.C[0][0]) }, { label: 'مبيعات اليوم الثاني', a: App.Q.num(t.C[1][0]) }], ...V({ k: 'price', A, p }) }; } },
  ]);
  const sys = (R, n) => { for (;;) { const C = rnd(R, n, n, -7, 8), s = Array.from({ length: n }, () => R.nz(-6, 6)); if (C.flat().includes(0) || Math.abs(App.Q.num(X2.det(C))) < 2) continue; return C.map((row) => [...row, row.reduce((t, c, i) => t + c * s[i], 0)]); } };
  App.generators('2-4', [
    { t: 'محددة الدرجة الثانية', ex: 'بنمط المثال 1', make(R) { const A = rnd(R, 2, 2, -12, 12); return { q: r`أوجد قيمة المحددة: $$${vt(A)}$$`, ...X2.dtm(A), ...V({ k: 'det', A }) }; } },
    { t: 'محددة الدرجة الثالثة', ex: 'بنمط المثال 2', make(R) { const A = rnd(R, 3, 3, -6, 8); return { q: r`أوجد قيمة المحددة: $$${vt(A)}$$`, ...X2.dtm(A), ...V({ k: 'det', A }) }; } },
    { t: 'مساحة مثلث', ex: 'بنمط المثال 3', make(R) { for (;;) { const P = rnd(R, 3, 2, -7, 9), a = X2.area(P); if (App.Q.zero(a.v)) continue; return { q: r`استعمل المحددات لإيجاد مساحة المثلث الذي رؤوسه $(${P[0]}),(${P[1]}),(${P[2]})$.`, ...a, ...V({ k: 'area', P }) }; } } },
    { t: 'كرامر: معادلتان', ex: 'بنمط المثال 4', make(R) { const S = sys(R, 2); return { q: r`استعمل قاعدة كرامر لحل النظام: ${X2.sysTex(S, ['x', 'y'])}`, ...X2.cramer(S), ...V({ k: 'sys', S }) }; } },
    { t: 'كرامر: ثلاث معادلات', ex: 'بنمط المثال 5', make(R) { const S = sys(R, 3); return { q: r`استعمل قاعدة كرامر لحل النظام: ${X2.sysTex(S, ['x', 'y', 'z'])}`, ...X2.cramer(S), ...V({ k: 'sys', S }) }; } },
  ]);
  App.generators('2-5', [
    { t: 'إيجاد النظير الضربي', ex: 'بنمط المثال 2', make(R) { let A = rnd(R, 2, 2, -8, 8); if (R.int(0, 4) === 0) { const k = R.pick([-3, -2, 2, 3]), a = R.nz(-5, 5), b = R.nz(-5, 5); A = [[a, b], [k * a, k * b]]; } return { q: r`أوجد النظير الضربي للمصفوفة $A=${mt(A)}$ إن وجد.`, ...X2.inv(A), ...V({ k: 'inv2', A }) }; } },
    { t: 'هل هما نظيران؟', ex: 'بنمط المثال 1', make(R) { let A, I; do { A = rnd(R, 2, 2, -5, 6); I = X2.inv(A); } while (!I.I || Math.abs(App.Q.num(I.D)) > 12); const B = I.I.map((x) => x.map((v) => App.Q.str(v))); if (R.bool()) { const i = R.int(0, 1), j = R.int(0, 1); B[i][j] = App.Q.str(App.Q.add(B[i][j], R.pick([1, -1]))); } return { q: r`حدّد ما إذا كانت كل من المصفوفتين نظيرًا ضربيًّا للأخرى: $$A=${mt(A)}\;,\;B=${mt(B)}$$`, ...X2.isInv(A, B), ...V({ k: 'isinv', A, B }) }; } },
    { t: 'حل نظام بمعادلة مصفوفية', ex: 'بنمط المثال 3', make(R) { const S = sys(R, 2); return { q: r`استعمل معادلة مصفوفية لحل النظام: ${X2.sysTex(S, ['x', 'y'])}`, ...X2.mateq(S), ...V({ k: 'sys', S }) }; } },
    { t: 'مسألة نقود', ex: 'بنمط تأكد 5', make(R) { const x = R.int(3, 25), y = R.int(3, 25), T = String((x * 0.25 + y * 0.5).toFixed(2)).replace(/\.?0+$/, ''), S = [[1, 1, x + y], ['0.25', '0.5', T]]; return { q: `مع طالب ${x + y} قطعة نقدية من فئة أرباع وأنصاف الريالات، وقيمة ما معه ${T} ريال. ما عدد كل نوع؟`, ...X2.mateq(S, ['x', 'y'], { pre: [['اكتب النظام', r`$x$ عدد الأرباع و $y$ عدد الأنصاف: ${X2.sysTex(S, ['x', 'y'])}`, 'mateq']], lab: ['عدد الأرباع', 'عدد الأنصاف'], a: () => `الأرباع ${x} والأنصاف ${y}.` }), ...V({ k: 'sys', S: S.map((z) => z.map(Number)) }) }; } },
  ]);
})();
