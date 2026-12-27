/* بُناة الحلول: تُنشئ خطوات الدروس 1-4 و1-5 و1-6 حسابيًا من المتباينات نفسها، فلا يختلف الرسم عن الحل. */
(function (g) {
  const App = g.App, M = App.M, r = String.raw;
  const toFrac = (v) => { for (let q = 1; q <= 400; q++) { const p = Math.round(v * q); if (Math.abs(p / q - v) < 1e-8) return [p, q]; } return null; };
  const ft = (v) => { const f = toFrac(v); return f ? M.frac(f[0], f[1]) : String(M.round(v, 3)); };
  /** عبارة خطية بمعاملات كسرية */
  const fl = (...t) => { let o = ''; for (const [c, v = ''] of t) { if (Math.abs(c) < 1e-9) continue; const a = Math.abs(c), b = v && Math.abs(a - 1) < 1e-9 ? v : ft(a) + v; o += (c < 0 ? '-' : o ? '+' : '') + b; } return o || '0'; };
  const pt = ([x, y]) => `\\left(${ft(x)},${ft(y)}\\right)`, ptl = ([x, y]) => { const s = (v) => { const f = toFrac(v); return f ? (f[1] === 1 ? f[0] : f[0] + '/' + f[1]) : M.round(v, 2); }; return `(${s(x)}, ${s(y)})`; };
  const isStrict = (q) => (M.isAbs(q) ? q.op.length === 1 : M.ineq(q).strict);
  const texOf = (q) => (M.isAbs(q) ? q.tex : M.ineq(q).tex), eqOf = (q) => (M.isAbs(q) ? q.eq : M.ineq(q).eq);
  const above = (q) => { if (M.isAbs(q)) return q.op[0] === '>' ? 'فوق الحد' : 'تحت الحد'; const { a, b } = M.ineq(q); return b ? (b < 0 ? 'فوق الحد' : 'تحت الحد') : a < 0 ? 'يمين الحد' : 'يسار الحد'; };
  /** متباينة قيمة مطلقة من نصها: abs('y>=3|x+1|', '>=', 3, -1, 0) */
  const abs = (src, op, k, h, v) => ({ op, k, h, v, tex: M.tx(src), eq: M.tx(src.replace(/<=|>=|<|>/, '=')) });
  const lineKind = (q) => (isStrict(q) ? 'الرمز لا يتضمن المساواة، فالحد **متقطع** ونقاطه ليست من الحل.' : 'الرمز يتضمن المساواة، فالحد **متصل** ونقاطه من الحل.');

  /** نقطتان سهلتان على المستقيم */
  const easy = (q) => { const { a, b, c } = M.ineq(q); if (!a) return null; if (!b) return null; if (!c) { const p = Math.abs(b) >= 1 && Number.isInteger(a) && Number.isInteger(b) ? [b, -a] : [1, -a / b]; return [[0, 0], p[0] < 0 ? [-p[0], -p[1]] : p]; } return [[0, c / b], [c / a, 0]]; };
  const pickTest = (q) => [[0, 0], [1, 0], [0, 1], [1, 1]].find(([x, y]) => { if (M.isAbs(q)) return Math.abs(M.absAt(q, x) - y) > 1e-9; const { a, b, c } = M.ineq(q); return Math.abs(a * x + b * y - c) > 1e-9; });
  const subst = (src, x, y) => M.tx(src).replace(/x/g, `\\h{(${x})}`).replace(/y/g, `\\h{(${y})}`);

  /** حل متباينة واحدة بالتمثيل البياني. src نص المتباينة، q الكائن (للقيمة المطلقة) */
  const single = (src, q, o = {}) => {
    q = q || src; const t = pickTest(q), ok = M.sat(q, ...t), a = M.isAbs(q), e = a ? null : easy(q), s = [];
    if (o.pre) s.push(...o.pre);
    s.push([a ? 'مثّل معادلة القيمة المطلقة المرتبطة' : 'مثّل الحد', a ? r`$${q.eq}$ رأسها $(${ft(q.h)},${ft(q.v)})$ وشكلها حرف V ${q.k > 0 ? 'مفتوح إلى أعلى' : 'مفتوح إلى أسفل'}.` : r`الحد هو المستقيم $${M.ineq(q).eq}$. ${e ? r`يمر بالنقطتين $${pt(e[0])}$ و $${pt(e[1])}$.` : M.ineq(q).a ? 'وهو خط رأسي.' : 'وهو خط أفقي.'}`, a ? 'absineq' : 'boundary']);
    s.push(['متقطع أم متصل؟', lineKind(q), 'dash']);
    s.push([r`اختبر النقطة $(${t})$`, r`$$${subst(src, ...t)}$$ العبارة **${ok ? 'صحيحة' : 'خاطئة'}**.`, 'testpt']);
    s.push(['ظلّل', ok ? r`ظلّل المنطقة التي **تحوي** $(${t})$ ، أي ${above(q)}.` : r`ظلّل المنطقة التي **لا تحوي** $(${t})$ ، أي ${above(q)}.`, 'testpt']);
    if (o.post) s.push(...o.post);
    return { steps: s, ag: App.plot({ in: [q], ...(o.plot || {}) }) };
  };

  /** خطوات إيجاد تقاطع حدّين */
  const meet = (p, q) => {
    p = M.ineq(p); q = M.ineq(q); const d = p.a * q.b - q.a * p.b, x = (p.c * q.b - q.c * p.b) / d, y = (p.a * q.c - q.a * p.c) / d;
    const iso = (l) => fl([-l.a / l.b, 'x'], [l.c / l.b]);
    let body;
    if (!p.b || !q.b) { const o = p.b ? p : q; body = r`$$x=${ft(x)}$$ عوّض في $y=${iso(o)}$ فينتج $y=${ft(y)}$.`; if (!o.a) body = r`الحدان $x=${ft(x)}$ و $y=${ft(y)}$ يلتقيان مباشرة.`; }
    else if (!p.a || !q.a) { const o = p.a ? p : q; body = r`$y=${ft(y)}$ ، عوّض في $y=${iso(o)}$: $$${ft(y)}=${iso(o)}\;\Rightarrow\; x=${ft(x)}$$`; }
    else { const m1 = -p.a / p.b, m2 = -q.a / q.b, k1 = p.c / p.b, k2 = q.c / q.b; body = r`اكتب كل حد بدلالة $y$ ثم ساوِ بينهما: $$${iso(p)}=${iso(q)}$$ $$${fl([m1 - m2, 'x'])}=${fl([k2 - k1])}\;\Rightarrow\; x=${ft(x)}$$ عوّض في $y=${iso(p)}$ فينتج $y=${ft(y)}$.`; }
    return { x, y, body: body + r` الرأس: $${pt([x, y])}$` };
  };
  const shade = (list) => list.map((q) => [r`مثّل $${texOf(q)}$`, `${isStrict(q) ? 'الحد متقطع' : 'الحد متصل'}، والتظليل ${above(q)}.`, 'sys1']);

  /** نظام له منطقة مشتركة */
  const system = (list, o = {}) => {
    const t = o.test, s = shade(list);
    s.push(['حدّد المنطقة المشتركة', 'منطقة حل النظام هي الجزء الذي تتداخل فيه كل مناطق التظليل.', 'sys1']);
    if (t) s.push([r`تحقق بنقطة من المنطقة: $(${t})$`, list.map((q) => r`$${texOf(q).replace(/x/g, `\\h{(${t[0]})}`).replace(/y/g, `\\h{(${t[1]})}`)}$ صحيحة`).join('\n'), 'testpt']);
    return { steps: s, ag: App.plot({ in: list, ...(o.plot || {}) }) };
  };
  /** أزواج الحدود التي تصنع الرؤوس */
  const corners = (list) => {
    const qs = list.map(M.ineq), out = [];
    for (let i = 0; i < qs.length; i++) for (let j = i + 1; j < qs.length; j++) { if (Math.abs(qs[i].a * qs[j].b - qs[j].a * qs[i].b) < 1e-9) continue; const m = meet(qs[i], qs[j]); if (qs.every((c) => c.a * m.x + c.b * m.y <= c.c + 1e-7) && !out.some((v) => Math.hypot(v.x - m.x, v.y - m.y) < 1e-6)) out.push({ ...m, i, j, t: r`تقاطع $${qs[i].eq}$ و $${qs[j].eq}$` }); }
    const cx = out.reduce((s, v) => s + v.x, 0) / out.length, cy = out.reduce((s, v) => s + v.y, 0) / out.length;
    return out.sort((a, b) => Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx));
  };
  const vertexProblem = (list, o = {}) => { const v = corners(list), P = v.map((c) => [c.x, c.y]); return { V: P, steps: [['مثّل المتباينات وحدّد الشكل', 'رؤوس الشكل هي نقاط تقاطع حدوده.', 'verts', { g: App.plot({ in: list, pts: P.map((p) => [...p, 'c', ptl(p)]), ...(o.plot || {}) }) }], ...v.map((c) => [c.t, c.body, 'verts'])], a: r`الرؤوس: $${P.map(pt).join('\\ ,\\ ')}$` }; };

  /** البرمجة الخطية: القيمة العظمى والصغرى للدالة px+qy */
  const optimize = (list, [p, q]) => {
    const qs = list.map(M.ineq), V = corners(list), val = V.map((v) => M.round(p * v.x + q * v.y, 6) + 0);
    const dirs = qs.flatMap((c) => [[c.b, -c.a], [-c.b, c.a]]).filter((d) => qs.every((c) => c.a * d[0] + c.b * d[1] <= 1e-9));
    const up = dirs.find((d) => p * d[0] + q * d[1] > 1e-9), dn = dirs.find((d) => p * d[0] + q * d[1] < -1e-9);
    const mx = Math.max(...val), mn = Math.min(...val);
    return { V, val, bounded: !dirs.length, max: up ? null : mx, min: dn ? null : mn, up, dn, at: (z) => V.filter((_, i) => val[i] === z).map((v) => [v.x, v.y]), mx, mn };
  };
  const lp = (list, [p, q], o = {}) => {
    const R = optimize(list, [p, q]), F = fl([p, 'x'], [q, 'y']), n = (v) => ft(v), qs = list.map(M.ineq);
    const best = {}; R.val.forEach((v, i) => { if (v === R.max) best[i] = 'max'; else if (v === R.min) best[i] = 'min'; });
    const wit = (d, base) => { // نقطة داخل المنطقة تثبت عدم وجود القيمة
      const b = R.at(base)[0]; for (const k of [1, 2, 3, 4, 6, 8, 12]) { const s = Math.max(Math.abs(d[0]), Math.abs(d[1])), x = b[0] + (d[0] / s) * k, y = b[1] + (d[1] / s) * k; if (toFrac(x)[1] < 5 && toFrac(y)[1] < 5) return [x, y]; } return [b[0] + d[0], b[1] + d[1]]; };
    const s = [...(o.pre || []),
      [o.pre ? 'مثّل النظام وحدّد منطقة الحل' : 'مثّل المتباينات بيانيًا', R.bounded ? 'منطقة الحل مغلقة، أي **محدودة**.' : 'منطقة الحل مفتوحة وممتدة، أي **غير محدودة**.', 'region', { g: App.plot({ in: list, pts: R.V.map((v) => [v.x, v.y, 'c', ptl([v.x, v.y])]), ...(o.plot || {}) }) }],
      ['جد إحداثيات الرؤوس', R.V.map((v) => r`${v.t}: $${pt([v.x, v.y])}$`).join('\n'), 'region'],
      ['احسب قيمة الدالة عند كل رأس', App.table(['$(x,y)$', `$${F}$`, '$f(x,y)$'], R.V.map((v, i) => [`$${pt([v.x, v.y])}$`, `$${[p && `${p}(${ft(v.x)})`, q && `${q}(${ft(v.y)})`].filter(Boolean).join('+').replace(/\+-/g, '-')}$`, `$${n(R.val[i])}$`]), best), 'lp7']];
    if (!R.bounded) for (const [d, base, w, dirW] of [[R.up, R.mx, 'عظمى', 'أكبر'], [R.dn, R.mn, 'صغرى', 'أقل']]) if (d) { const z = wit(d, base), fz = p * z[0] + q * z[1]; s.push([`لا توجد قيمة ${w}`, r`النقطة $${pt(z)}$ في منطقة الحل وتعطي $${n(fz)}$ وهي ${dirW} من $${n(base)}$ ، ويستمر ذلك كلما امتدت المنطقة.`, 'unb']); }
    const one = (z, w) => (z === null ? `لا توجد قيمة ${w}.` : r`القيمة ال${w} $${n(z)}$ عند $${R.at(z).map(pt).join('$ و $')}$`);
    const a = o.a || one(R.max, 'عظمى') + '\n' + one(R.min, 'صغرى');
    if (o.post) s.push(...o.post);
    return { steps: s, a, R, qs };
  };
  App.B = { toFrac, ft, fl, pt, ptl, abs, single, system, corners, vertexProblem, optimize, lp, meet, above, isStrict, texOf, eqOf };
})(typeof window !== 'undefined' ? window : globalThis);
