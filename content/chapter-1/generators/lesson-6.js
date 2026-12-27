(() => {
  const r = String.raw, { M, B, plot } = App, { lin } = M;
  const texs = (l) => l.map((s) => `$$${M.tx(s)}$$`).join('');
  App.generators('1-6', [
    { t: 'منطقة محدودة', ex: 'بنمط المثال 1', make(R) {
      const a = R.int(-5, 0), b = a + R.int(4, 8), c = R.int(-5, 1), d = c + R.int(4, 8), p = R.nz(-6, 6), q = R.nz(-6, 6), up = R.bool(), T = R.int(a + c + 2, b + d - 2);
      const L = [`x>=${a}`, `x<=${b}`, `y>=${c}`, `y<=${d}`, up ? `x+y>=${T}` : `x+y<=${T}`], s = B.lp(L, [p, q], { plot: { w: [a - 3, b + 3, c - 3, d + 3] } });
      return { q: r`أوجد القيمة العظمى والقيمة الصغرى للدالة $f(x,y)=${lin([p, 'x'], [q, 'y'])}$ في منطقة حل النظام: $$${a}\le x\le${b}$$ $$${c}\le y\le${d}$$ $$${M.tx(L[4])}$$`, f: [{ label: 'القيمة العظمى', a: s.R.max }, { label: 'القيمة الصغرى', a: s.R.min }], steps: s.steps, a: s.a, v: { k: 'lp', L, f: [p, q] } };
    } },
    { t: 'منطقة غير محدودة', ex: 'بنمط المثال 2', make(R) {
      let L, f, o; do { const a = R.int(-4, 3), c = R.int(-4, 3), m = R.int(1, 3); f = [R.nz(-6, 6), R.nz(-6, 6)]; L = [`x>=${a}`, `y>=${c}`, `${lin([m, 'x'], [1, 'y'])}>=${m * a + c + m * R.int(2, 4)}`]; o = B.optimize(L, f); } while (o.max === null && o.min === null);
      const hasMax = o.max !== null, s = B.lp(L, f, { plot: { w: [-6, 14, -6, 18] } });
      return { q: r`منطقة حل النظام الآتي غير محدودة. أي قيمة توجد للدالة $f(x,y)=${lin([f[0], 'x'], [f[1], 'y'])}$ ؟ وكم تساوي؟${texs(L)}`, f: [{ type: 'choice', label: 'القيمة الموجودة:', o: ['عظمى فقط', 'صغرى فقط'], a: hasMax ? 0 : 1 }, { label: 'تساوي', a: hasMax ? o.max : o.min }], steps: s.steps, a: s.a, v: { k: 'lp', L, f } };
    } },
    { t: 'أكبر ربح', ex: 'بنمط المثال 3', make(R) {
      const [A, C, W] = R.pick([['طاولة', 'مقعد', 'تصنع ورشة نجارة'], ['حقيبة', 'محفظة', 'يصنع مشغل جلود'], ['عقد', 'سوار', 'يصنع مشغل حلي']]);
      let a1, b1, a2, b2, X, Y, T1, T2, p, q, L, s; do { [a1, b1, a2, b2] = [R.int(1, 5), R.int(1, 5), R.int(1, 5), R.int(1, 5)]; X = R.int(3, 15); Y = R.int(3, 15); T1 = a1 * X + b1 * Y; T2 = a2 * X + b2 * Y; p = R.int(2, 12) * 5; q = R.int(2, 12) * 5; L = [`${lin([a1, 'x'], [b1, 'y'])}<=${T1}`, `${lin([a2, 'x'], [b2, 'y'])}<=${T2}`, 'x>=0', 'y>=0']; if (a1 * b2 === a2 * b1) continue; s = B.lp(L, [p, q]); if (s.R.V.length === 4 && s.R.V.every((v) => Number.isInteger(v.x) && Number.isInteger(v.y)) && s.R.at(s.R.max).length === 1) break; } while (true);
      const mx = Math.max(...s.R.V.map((v) => v.x)), my = Math.max(...s.R.V.map((v) => v.y)), z = s.R.at(s.R.max)[0];
      const S = B.lp(L, [p, q], { pre: [['حدّد المتغيرات', r`$x$ عدد القطع من الصنف الأول، و $y$ عدد القطع من الصنف الثاني.`, 'lp7'], ['اكتب القيود', texs(L), 'lpdef'], ['اكتب دالة الربح', r`$f(x,y)=${p}x+${q}y$ ونريد القيمة العظمى.`, 'opt']], plot: { w: [0, mx * 1.35, 0, my * 1.35] }, a: r`${z[0]} من الصنف الأول و ${z[1]} من الصنف الثاني، وأكبر ربح ${M.sar(s.R.max)}.` });
      return { q: r`${W} صنفين، ويبين الجدول زمن كل قطعة بالساعات وربحها بالريال. كم قطعة من كل صنف تحقق أكبر ربح؟${App.table(['الربح', 'التشطيب', 'الصناعة', 'الصنف'], [[p, a2, a1, 'الأول: ' + A], [q, b2, b1, 'الثاني: ' + C], ['', T2, T1, 'المتاح على الأكثر']])}`, f: [{ label: r`الصنف الأول $x$`, a: z[0] }, { label: r`الصنف الثاني $y$`, a: z[1] }, { label: 'أكبر ربح بالريال', a: s.R.max }], steps: S.steps, a: S.a, v: { k: 'lp', L, f: [p, q] } };
    } },
  ]);
})();
