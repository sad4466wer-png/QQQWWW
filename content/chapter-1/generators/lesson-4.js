(() => {
  const r = String.raw, { M, B, plot } = App, { lin } = M, OPS = ['<', '<=', '>', '>='];
  const bare = (h) => h.replace(/<div class="legend">.*?<\/div>/, '').replace(/<p class="probe-msg".*?<\/p>/, '').replace('class="probe"', '');
  const F = (strict, ok, t) => [{ type: 'choice', label: 'الحد:', o: ['متقطع', 'متصل'], a: strict ? 0 : 1 }, { type: 'choice', label: r`هل تحقق النقطة $(${t})$ المتباينة؟`, o: ['نعم', 'لا'], a: ok ? 0 : 1 }];
  App.generators('1-4', [
    { t: 'اختيار التمثيل الصحيح', ex: 'بنمط المثال 1', make(R) {
      let a, b, x0, y0; do { a = R.nz(-4, 4); b = R.nz(-4, 4); x0 = R.nz(-3, 3); y0 = R.nz(-3, 3); } while (!(a * x0 + b * y0) || M.gcd(a, b) !== 1);
      const c = a * x0 + b * y0, L = lin([a, 'x'], [b, 'y']), op = R.pick(OPS), src = L + op + c, flip = { '<': '>', '>': '<', '<=': '>=', '>=': '<=' }, tog = { '<': '<=', '<=': '<', '>': '>=', '>=': '>' };
      const alt = R.shuffle([op, flip[op], tog[op], flip[tog[op]]]), s = B.single(src, null, { plot: { w: [-6, 6, -6, 6] } });
      return { q: r`أي رسم يمثل المتباينة $${M.tx(src)}$ ؟`, f: [{ type: 'choice', label: 'اختر الرسم:', o: alt.map((o) => bare(plot({ w: [-6, 6, -6, 6], in: [L + o + c] }))), a: alt.indexOf(op) }], steps: s.steps, a: 'التمثيل الصحيح:', ag: s.ag, v: { k: 'pick', src, alts: alt.map((o) => L + o + c), i: alt.indexOf(op) } };
    } },
    { t: 'نوع الحد واختبار النقطة', ex: 'بنمط المثال 1', make(R) {
      const a = R.nz(-5, 5), b = R.nz(-5, 5), c = R.nz(-12, 12), op = R.pick(OPS), src = lin([a, 'x'], [b, 'y']) + op + c, s = B.single(src), ok = M.sat(src, 0, 0);
      return { q: r`أردت تمثيل $${M.tx(src)}$ بيانيًا. أجب:`, f: [...F(op.length === 1, ok, [0, 0]), { type: 'choice', label: 'أي منطقة تظلّل؟', o: ['التي تحوي نقطة الأصل', 'التي لا تحوي نقطة الأصل'], a: ok ? 0 : 1 }], steps: s.steps, a: r`الحد ${op.length === 1 ? 'متقطع' : 'متصل'}، ونظلّل المنطقة التي ${ok ? 'تحوي' : 'لا تحوي'} نقطة الأصل.`, ag: s.ag, v: { k: 'side', p: [a, b, c, op] } };
    } },
    { t: 'ميزانية في موقف حياتي', ex: 'بنمط المثال 2', make(R) {
      const [n1, n2] = R.pick([['دفتر', 'قلم'], ['فطيرة', 'كوب عصير'], ['تذكرة لعبة', 'وجبة']]), [p, q] = R.shuffle([3, 4, 5, 6, 8, 10, 12, 15]), x = R.int(2, 9), y = R.int(2, 9), C = p * x + q * y, T = Math.ceil((C + R.pick([-30, -20, -10, 0, 10, 20, 30])) / 10) * 10, ok = C <= T, m = Math.max(T / p, T / q) * 1.1;
      return { q: r`مع نورة ${M.sar(T)}. الصنف الأول: ${n1} بسعر ${M.sar(p)}. الصنف الثاني: ${n2} بسعر ${M.sar(q)}. إذا كان $x$ عدد ما تشتريه من الصنف الأول و $y$ عدد ما تشتريه من الثاني، فهل تستطيع شراء ${x} من الأول و ${y} من الثاني؟`, f: [{ type: 'choice', label: 'المتباينة التي تمثل الموقف:', o: [r`$${p}x+${q}y\le${T}$`, r`$${p}x+${q}y\ge${T}$`, r`$${q}x+${p}y\le${T}$`], a: 0 }, { label: 'تكلفة الشراء بالريال', a: C }, { type: 'choice', label: 'هل تستطيع؟', o: ['نعم', 'لا'], a: ok ? 0 : 1 }],
        steps: [['اكتب المتباينة', r`المبلغ المنفق لا يزيد على ${T}: $$${p}x+${q}y\le${T}$$`, 'dash'], [r`عوّض بالنقطة $(${x},${y})$`, r`$$${p}(\h{${x}})+${q}(\h{${y}})=${C}$$`, 'testpt', { g: plot({ w: [0, Math.ceil(Math.max(m, x + 1)), 0, Math.ceil(Math.max(m, y + 1))], in: [`${p}x+${q}y<=${T}`], pts: [[x, y, 'c', `(${x}, ${y})`]], xl: 'الصنف الأول', yl: 'الصنف الثاني' }) }], ['قارن', r`$${C}\le${T}$ ${ok ? 'صحيحة' : 'خاطئة'}، فالنقطة ${ok ? 'داخل' : 'خارج'} منطقة الحل.`, 'quad1']], a: ok ? `نعم، التكلفة ${M.sar(C)} ضمن الميزانية.` : `لا، التكلفة ${M.sar(C)}، أي أكبر من ${T}.`, v: { k: 'budget', p: [p, q, T, x, y] } };
    } },
    { t: 'متباينة القيمة المطلقة', ex: 'بنمط المثال 3', make(R) {
      let k, h, v; do { k = R.pick([-2, -1, 1, 2, 3]); h = R.int(-4, 4); v = R.nz(-5, 5); } while (Math.abs(k * Math.abs(h) + v) < 1e-9);
      const op = R.pick(OPS), src = `y${op}${Math.abs(k) === 1 ? (k < 0 ? '-' : '') : k}|x${h ? M.sgn(-h) : ''}|${M.sgn(v)}`, q = B.abs(src, op, k, h, v), ok = M.sat(q, 0, 0), up = k > 0, s = B.single(src, q, { plot: { w: [h - 7, h + 7, up ? v - 4 : v - 10, up ? v + 10 : v + 4] } });
      return { q: r`أردت تمثيل $${M.tx(src)}$ بيانيًا. أجب:`, f: [{ label: r`إحداثي $x$ لرأس الحد`, a: h }, { label: r`إحداثي $y$ لرأس الحد`, a: v }, ...F(op.length === 1, ok, [0, 0])], steps: s.steps, a: r`رأس الحد $(${h},${v})$ ، والحد ${op.length === 1 ? 'متقطع' : 'متصل'}، ونظلّل ${B.above(q)}.`, ag: s.ag, v: { k: 'absq', p: [k, h, v, op] } };
    } },
  ]);
})();
