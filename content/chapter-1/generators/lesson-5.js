(() => {
  const r = String.raw, { M, B, plot } = App, { lin } = M;
  const texs = (l) => l.map((s) => `$$${M.tx(s)}$$`).join('');
  App.generators('1-5', [
    { t: 'نقطة من منطقة الحل', ex: 'بنمط المثال 1', make(R) {
      let L, good, bad; do {
        const m1 = R.nz(-3, 3), m2 = R.nz(-3, 3), b1 = R.int(-5, 5), b2 = R.int(-5, 5);
        L = [`y${R.pick(['>', '>='])}${lin([m1, 'x'], [b1])}`, `y${R.pick(['<', '<='])}${lin([m2, 'x'], [b2])}`]; good = []; bad = [];
        if (m1 !== m2) for (let x = -5; x <= 5; x++) for (let y = -5; y <= 5; y++) { const n = L.filter((q) => M.sat(q, x, y)).length; (n === 2 ? good : bad).push([x, y]); }
      } while (good.length < 8 || bad.length < 8);
      const ans = R.pick(good), o = R.shuffle([ans, ...R.shuffle(bad).slice(0, 3)]), s = B.system(L, { plot: { w: [-8, 8, -8, 8], pts: o.map((p) => [...p, 'c', B.ptl(p)]) } });
      return { q: 'أي نقطة تقع في منطقة حل النظام؟' + texs(L), f: [{ type: 'choice', label: 'اختر النقطة:', o: o.map((p) => `$(${p})$`), a: o.indexOf(ans) }], steps: [...s.steps, ['اختبر النقاط', o.map((p) => r`$(${p})$ : ${L.map((q, i) => `${['الأولى', 'الثانية'][i]} ${M.sat(q, ...p) ? 'صحيحة' : 'خاطئة'}`).join('، و')}`).join('\n'), 'sys']], a: r`النقطة $(${ans})$ لأنها تحقق المتباينتين معًا.`, ag: s.ag, v: { k: 'point', L, o, i: o.indexOf(ans) } };
    } },
    { t: 'هل للنظام حل؟', ex: 'بنمط المثال 2', make(R) {
      const m = R.nz(-4, 4), lo = R.int(-6, 2), hi = lo + R.int(2, 6), k = R.int(0, 2), a = R.pick(['>', '>=']), b = R.pick(['<', '<=']), e = (c) => lin([m, 'x'], [c]);
      const L = [[`y${a}${e(hi)}`, `y${b}${e(lo)}`], [`y${a}${e(lo)}`, `y${b}${e(hi)}`], [`y${a}${e(hi)}`, `y${a}${e(lo)}`]][k];
      const O = ['لا يوجد حل', 'الشريط بين الحدّين', 'المنطقة فوق الحد الأعلى'];
      return { q: 'صف مجموعة حل النظام:' + texs(L), f: [{ type: 'choice', label: 'مجموعة الحل:', o: O, a: k }], steps: [['قارن الميلين', r`الميلان متساويان ($${m}$)، فالحدان متوازيان، والحد $y=${e(hi)}$ هو الأعلى.`, 'par'], ['حدّد جهتي التظليل', L.map((s) => r`$${M.tx(s)}$ : ${B.above(s)}`).join('\n'), 'sys1'], ['ابحث عن المشترك', ['فوق الأعلى وتحت الأدنى: لا يلتقيان.', 'فوق الأدنى وتحت الأعلى: يلتقيان بينهما.', 'ما فوق الأعلى يقع فوق الأدنى أيضًا.'][k], k ? 'par' : 'empty']], a: k ? O[k] + '.' : r`لا يوجد حل، ومجموعة الحل $\varnothing$`, ag: plot({ w: [-8, 8, -12, 12], in: L }), v: { k: 'par', L, i: k } };
    } },
    { t: 'رؤوس المثلث', ex: 'بنمط المثال 4', make(R) {
      let P, L; const line = (p, q, o) => { let a = q[1] - p[1], b = p[0] - q[0]; const d = M.gcd(a, b); a /= d; b /= d; let c = a * p[0] + b * p[1]; if (a * o[0] + b * o[1] > c) { a = -a; b = -b; c = -c; } return [a, b, c]; };
      for (;;) { P = [0, 1, 2].map(() => [R.int(-6, 6), R.int(-6, 6)]); const [A, B1, C] = P, ar = Math.abs((B1[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B1[1] - A[1])); if (ar < 14) continue; L = [line(A, B1, C), line(B1, C, A), line(C, A, B1)]; if (L.every(([a, b]) => Math.abs(a) <= 4 && Math.abs(b) <= 4)) break; }
      const S = L.map(([a, b, c]) => (a < 0 || (!a && b < 0) ? `${lin([-a, 'x'], [-b, 'y'])}>=${-c + 0}` : `${lin([a, 'x'], [b, 'y'])}<=${c}`));
      const pairs = [[2, 0], [0, 1], [1, 2]], nm = ['1 و 3', '1 و 2', '2 و 3'];
      return { q: r`أوجد إحداثيات رؤوس المثلث الناتج عن النظام: $$${M.tx(S[0])}\quad(1)$$ $$${M.tx(S[1])}\quad(2)$$ $$${M.tx(S[2])}\quad(3)$$`, f: P.flatMap((p, i) => ['x', 'y'].map((c, j) => ({ label: r`تقاطع الحدين ${nm[i]}: $${c}=$`, a: p[j] }))),
        steps: [['مثّل المتباينات', 'منطقة الحل مثلث، ورؤوسه تقاطعات الحدود.', 'verts', { g: plot({ w: [-9, 9, -9, 9], in: S }) }], ...pairs.map(([i, j], n) => { const m = B.meet(S[Math.min(i, j)], S[Math.max(i, j)]); return [`تقاطع الحدين ${nm[n]}`, m.body, 'verts']; })], a: r`$${P.map((p) => `(${p})`).join(r`\ ,\ `)}$`, v: { k: 'tri', S, P } };
    } },
    { t: 'كتابة نظام من موقف', ex: 'بنمط المثال 3', make(R) {
      const [A, C] = R.pick([['للمشي', 'للسباحة'], ['للقراءة', 'للرسم'], ['للعلوم', 'للغة الإنجليزية']]), a = R.int(2, 6), b = a + R.int(3, 6), c = R.int(2, 6), d = c + R.int(3, 6), T = R.int(a + c + 2, b + d - 1);
      const mk = (p, q, s) => r`$${a}${p}x${p}${b}\ ,\ ${c}${q}y${q}${d}\ ,\ x+y${s}${T}$`, le = r`\le `, lt = '<', ge = r`\ge `;
      const o = R.shuffle([[mk(le, le, le), 1], [mk(le, le, ge), 0], [mk(lt, lt, le), 0], [r`$x\le${a}\ ,\ y\le${c}\ ,\ x+y\le${T}$`, 0]]), x = b, y = Math.min(d, Math.max(c, T - b + R.pick([-1, 0, 1]))), ok = x + y <= T;
      return { q: r`يخصص طالب أسبوعيًا من ${a} إلى ${M.hrs(b)} ${A} ($x$)، ومن ${c} إلى ${M.hrs(d)} ${C} ($y$)، على ألا يزيد المجموع على ${M.hrs(T)}. أي نظام يمثل الموقف؟ وهل النقطة $(${x},${y})$ حل له؟`, f: [{ type: 'choice', label: 'النظام:', o: o.map((e) => e[0]), a: o.findIndex((e) => e[1]) }, { type: 'choice', label: r`هل $(${x},${y})$ حل؟`, o: ['نعم', 'لا'], a: ok ? 0 : 1 }],
        steps: [['ترجم «من ... إلى ...»', r`تشمل الطرفين: $${a}\le x\le${b}$ و $${c}\le y\le${d}$`, 'words'], ['ترجم «لا يزيد على»', r`$x+y\le${T}$`, 'words'], [r`اختبر $(${x},${y})$`, r`$${x}+${y}=${x + y}$ و $${x + y}\le${T}$ ${ok ? 'صحيحة' : 'خاطئة'}.`, 'sys']], a: r`$$${a}\le x\le${b}$$ $$${c}\le y\le${d}$$ $$x+y\le${T}$$ والنقطة $(${x},${y})$ ${ok ? 'حل' : 'ليست حلًا'}.`, ag: plot({ w: [0, b + 5, 0, d + 5], sx: 1, sy: 1, in: [`x>=${a}`, `x<=${b}`, `y>=${c}`, `y<=${d}`, `x+y<=${T}`], pts: [[x, y, 'c', `(${x}, ${y})`]] }), v: { k: 'word', p: [a, b, c, d, T, x, y] } };
    } },
  ]);
})();
