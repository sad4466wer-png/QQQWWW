/* بُناة الفصل الرابع: العمليات على الدوال، والتركيب، والدوال العكسية، والجذور والأسس النسبية والمعادلات الجذرية. */
(function (g) {
  const App = g.App, Q = App.Q, X = App.X, P3 = App.P3, r = String.raw, { pt, ps } = P3;
  const fr = (A, B, s) => (s ? `(${ps(A)})/(${ps(B)})` : r`\frac{${pt(A)}}{${pt(B)}}`), ex = (label, a, form) => ({ type: 'expr', label, a, form }), YN = ['نعم', 'لا'];
  /** f(B) بعد وضع B مكان x دون تبسيط */
  const put = (A, b) => P3.terms(A, 'x').filter(([c]) => !Q.zero(c)).map(([c, t], i) => { const a = Q.num(c) < 0 ? Q.neg(c) : Q.of(c); return (Q.num(c) < 0 ? '-' : i ? '+' : '') + (t && Q.eq(a, 1) ? '' : Q.tex(a)) + t.replace('x', `\\left(${b}\\right)`); }).join('').replace(/\\left\((-?\d*x)\\right\)/g, '($1)');
  const pair = ([a, b]) => `(${a},${b})`, setT = (S) => (S.length ? `\\{${S.map(pair).join(',\\,')}\\}` : r`\varnothing`);
  /** اختيار أزواج مرتبة: الصحيح مع مشتتات */
  const pick = (label, R, W) => { const s = new Set(R.map(pair)), D = [...new Set(W.map(pair))].filter((x) => !s.has(x)), O = [...s, ...D].sort((a, b) => a.length - b.length || (a < b ? -1 : 1)).map((x) => `$${x}$`).concat('لا يوجد أي زوج'), A = R.length ? [...s].map((x) => O.indexOf(`$${x}$`)) : [O.length - 1]; return { type: 'multi', label, o: O, a: A.sort((a, b) => a - b) }; };
  const F4 = {
    put, setT, pick,
    ops: (A, B, only) => {
      const S = P3.add(A, B), D = P3.add(A, B, -1), M = P3.mul(A, B), R = P3.factor(B.map(Q.num)), z = R.L.flatMap(([G]) => (G.length === 2 ? [Q.mk(-G[1], G[0])] : [])), all = {
        '+': [['الجمع', r`$$(f+g)(x)=(${pt(A)})+(${pt(B)})=${pt(S)}$$`, 'fops'], `$(f+g)(x)=${pt(S)}$`, [ex('$(f+g)(x)=$', ps(S), 'expanded')]],
        '-': [['الطرح', r`وزّع السالب على كل حدود $g$: $$(f-g)(x)=(${pt(A)})-(${pt(B)})=${pt(D)}$$`, 'fops'], `$(f-g)(x)=${pt(D)}$`, [ex('$(f-g)(x)=$', ps(D), 'expanded')]],
        '*': [['الضرب', r`$$(f\cdot g)(x)=(${pt(A)})(${pt(B)})=${pt(M)}$$`, 'fops'], r`$(f\cdot g)(x)=${pt(M)}$`, [ex(r`$(f\cdot g)(x)=$`, ps(M), 'expanded')]],
        '/': [['القسمة', r`$$\left(\frac fg\right)(x)=${fr(A, B)}$$ المقام صفر عندما $x=${z.map(Q.tex).join(r`\text{ , }x=`)}$ ، فتستثنى من المجال.`, 'fops'], r`$\left(\frac fg\right)(x)=${fr(A, B)}\;,\;x\ne${z.map(Q.tex).join(',')}$`, [ex(r`$\left(\frac fg\right)(x)=$`, fr(A, B, 1), 'any'), z.length > 1 ? { type: 'set', list: 1, label: 'القيم المستثناة', a: z.map(Q.str) } : { label: r`$x\ne$`, a: Q.str(z[0]) }]],
      }, K = only ? [].concat(only) : ['+', '-', '*', '/'];
      const nm = { '+': '(f+g)(x)', '-': '(f-g)(x)', '*': r`(f\cdot g)(x)`, '/': r`\left(\frac fg\right)(x)` };
      return { q: r`إذا كان $f(x)=${pt(A)}$ و $g(x)=${pt(B)}$ ، فأوجد ${K.map((k) => `$${nm[k]}$`).join(' و ')}.`, steps: K.map((k) => all[k][0]), a: K.map((k) => all[k][1]).join('\n'), f: K.flatMap((k) => all[k][2]), fg: [ps(A), ps(B)], ks: K };
    },
    /** تركيب كثيرتي حدود: which = 'fg' أو 'gf' أو كلاهما */
    comp: (A, B, w = ['fg', 'gf']) => {
      const T = { fg: P3.comp(A, B), gf: P3.comp(B, A) }, U = { fg: ['f', 'g', A, B], gf: ['g', 'f', B, A] };
      return { q: r`إذا كان $f(x)=${pt(A)}$ و $g(x)=${pt(B)}$ ، فأوجد ${w.map((k) => r`$[${U[k][0]}\circ ${U[k][1]}](x)$`).join(' و ')}.`, steps: w.flatMap((k) => { const [m, n, M, N] = U[k]; return [[r`$[${m}\circ ${n}](x)$: ابدأ بالداخلية`, r`$$[${m}\circ ${n}](x)=${m}[${n}(x)]=${m}(\h{${pt(N)}})$$`, 'fcomp'], [r`عوّض في $${m}$ وبسّط`, r`$$${put(M, pt(N))}=${pt(T[k])}$$`, 'fcomp']]; }), a: w.map((k) => r`$[${U[k][0]}\circ ${U[k][1]}](x)=${pt(T[k])}$`).join('\n'), f: w.map((k) => ex(r`$[${U[k][0]}\circ ${U[k][1]}](x)=$`, ps(T[k]), 'expanded')), cp: [ps(A), ps(B), w], T };
    },
    /** تركيب دالتين معطاتين أزواجًا مرتبة */
    sets: (f, h) => {
      const go = (m, n, M, N) => { const R = [], L = N.map(([x, y]) => { const e = M.find((p) => p[0] === y); if (e) R.push([x, e[1]]); return r`${n}(${x})=${y}\;,\;${m}(${y})${e ? '=' + e[1] : r`\;?`}`; }); return { R, st: [[r`$${m}\circ ${n}$: ابدأ بقيم $${n}$ ثم ابحث عنها في مجال $${m}$`, r`$$\begin{array}{l}${L.join(r`\\`)}\end{array}$$ علامة الاستفهام تعني أن العدد ليس في مجال $${m}$ ، فالتركيب غير معرّف هناك.`.replace(L.some((s) => s.endsWith('?')) ? /^$/ : / علامة[^]*$/, ''), 'fcomp'], ['اكتب الأزواج', r`$$${m}\circ ${n}=${setT(R)}$$${R.length ? '' : ' أي أن التركيب غير معرّف.'}`, 'fcomp']] }; };
      const a = go('f', 'g', f, h), b = go('g', 'f', h, f), W = (R, N, M) => [...N, ...N.map(([x], i) => [x, M[i % M.length][1]]), ...R.map(([x, y]) => [y, x])].slice(0, 6);
      return { q: r`أوجد $f\circ g$ و $g\circ f$ إن أمكن: $$f=${setT(f)}$$ $$g=${setT(h)}$$`, steps: [...a.st, ...b.st], a: r`$f\circ g=${setT(a.R)}$
$g\circ f=${setT(b.R)}$`, f: [pick(r`اختر كل أزواج $f\circ g$`, a.R, W(a.R, h, f)), pick(r`اختر كل أزواج $g\circ f$`, b.R, W(b.R, f, h))], st: [f, h] };
    },
    rel: (S) => { const R = S.map(([a, b]) => [b, a]); return { q: r`أوجد العلاقة العكسية للعلاقة: $$${setT(S)}$$`, steps: [['بدّل الإحداثيين في كل زوج', S.map((p) => r`$$${pair(p)}\;\to\;${pair([p[1], p[0]])}$$`).join(''), 'relinv'], ['اكتب العلاقة العكسية', `$$${setT(R)}$$`, 'relinv']], a: `$${setT(R)}$`, f: [pick('اختر أزواج العلاقة العكسية', R, [...S, ...S.map(([a, b]) => [-a, -b])].slice(0, 5))], rs: S }; },
    /** معكوس f(x) = (a x + b)/c */
    lin: (a, b, c = 1, o = {}) => {
      const nm = o.nm || 'f', k = Q.div(a, c), t = Q.div(b, c), N = [Q.of(c), Q.neg(b)], s = Q.num(a) < 0 ? -1 : 1, M = P3.scale(s, N), d = Q.mul(a, s), Z = Q.eq(d, 1), at = Z ? pt(M) : r`\frac{${pt(M)}}{${Q.tex(d)}}`, as = Z ? ps(M) : `(${ps(M)})/(${Q.str(d)})`, src = o.tex || (Q.eq(c, 1) ? pt([a, b]) : r`\frac{${pt([a, b])}}{${Q.tex(c)}}`);
      const g2 = App.plot({ w: [-8, 8, -8, 8], sx: 2, sy: 2, fn: [[(x) => Q.num(k) * x + Q.num(t), -8, 8, `${nm}(x)`], [(x) => (x - Q.num(t)) / Q.num(k), -8, 8, `${nm}^{-1}(x)`]], lines: ['y=x'] });
      return { q: r`أوجد معكوس الدالة: $${nm}(x)=${src}$`, steps: [['اكتبها معادلة', `$$y=${src}$$`, 'finv'], [r`بدّل بين $x$ و $y$`, `$$x=${src.replace(/x/g, 'y')}$$`, 'finv'], [r`حل بالنسبة إلى $y$`, [...(Q.eq(c, 1) ? [] : [`$$${pt([c, 0])}=${pt([a, b], 'y')}$$`]), ...(Q.zero(b) ? [] : [`$$${pt(N)}=${pt([a, 0], 'y')}$$`]), ...(Q.eq(a, 1) ? [] : [`$$y=${at}$$`])].join('') || `$$y=${at}$$`, 'finv'], ['اكتب الرمز وتأكد من الرسم', r`$$${nm}^{-1}(x)=${at}$$ الدالة خطية تحقق اختبار الخط الأفقي، فمعكوسها دالة. والرسمان متماثلان حول المستقيم $y=x$. ${g2}`, 'hline']], a: `$${nm}^{-1}(x)=${at}$`, f: [ex(`$${nm}^{-1}(x)=$`, as)], iv: [`(${ps([a, b])})/(${Q.str(c)})`, as] };
    },
    /** معكوس f(x)=a x²+c → ±√ : up, us نص الجواب */
    sq: (nm, src, st, up, us, dom) => ({ q: r`أوجد معكوس الدالة: $${nm}(x)=${src}$`, steps: [['اكتبها معادلة', `$$y=${src}$$`, 'finv'], [r`بدّل بين $x$ و $y$`, `$$x=${src.replace(/x/g, 'y')}$$`, 'finv'], [r`حل بالنسبة إلى $y$`, st.map((s) => `$$${s}$$`).join(''), 'finv', { y: r`للعدد الموجب جذران تربيعيان متعاكسان، لذلك نكتب $\pm$. وهذا يعني قيمتين لـ $y$ لكل $x$.` }], ['هل المعكوس دالة؟', r`لكل $x$ قيمتان لـ $y$ ، فلا يحقق اختبار الخط الرأسي. المعكوس علاقة وليس دالة، لذلك لا نكتب $${nm}^{-1}(x)$.`, 'hline']], a: `$y=${dom || ''}\\pm ${up}$ ، وليس دالة.`, f: [ex(dom ? r`الفرع الموجب $y=$` : r`$y=\pm$`, us, 'rad'), { type: 'choice', label: 'هل المعكوس دالة؟', o: YN, a: 1 }] }),
    /** هل f و g عكسيتان؟ خطّيتان */
    isInv: (A, B, ft, gt, [f, h] = ['f', 'g']) => { const T = P3.comp(A, B), U = P3.comp(B, A), id = pt(T) === 'x' && pt(U) === 'x'; return { q: r`هل تمثل كل من الدالتين دالة عكسية للأخرى؟ $$${f}(x)=${ft || pt(A)}\quad,\quad ${h}(x)=${gt || pt(B)}$$`, steps: [[r`جد $[${f}\circ ${h}](x)$`, r`$$${f}[${h}(x)]=${put(A, pt(B))}=${pt(T)}$$`, 'invchk'], [r`جد $[${h}\circ ${f}](x)$`, r`$$${h}[${f}(x)]=${put(B, pt(A))}=${pt(U)}$$`, 'invchk'], ['قارن بالدالة المحايدة', id ? 'كلاهما يساوي x، إذن كل منهما عكسية للأخرى.' : r`الناتج ليس $x$ ، إذن ليست أي منهما عكسية للأخرى.`, 'invchk']], a: id ? 'نعم، كل منهما دالة عكسية للأخرى.' : r`لا، لأن $[${f}\circ ${h}](x)=${pt(T)}\ne x$.`, f: [ex(r`$[${f}\circ ${h}](x)=$`, ps(T)), ex(r`$[${h}\circ ${f}](x)=$`, ps(U)), { type: 'choice', label: 'هل كل منهما عكسية للأخرى؟', o: YN, a: id ? 0 : 1 }], cp: [ps(A), ps(B), ['fg', 'gf']] }; },
  };
  /* ---------- دوال الجذر التربيعي: y = k√(ax+b)+c ---------- */
  const co = (k) => (Q.eq(k, 1) ? '' : Q.eq(k, -1) ? '-' : Q.tex(k)), sg = (c) => (Q.zero(c) ? '' : (Q.num(c) < 0 ? '-' : '+') + Q.tex(Q.num(c) < 0 ? Q.neg(c) : c)), body = (k, a, b, c) => r`${co(k)}\sqrt{${pt([a, b])}}${sg(c)}`;
  const win = (x0, c, up) => { const s = Math.max(6, Math.ceil(Math.abs(x0)) + 6, Math.ceil(Math.abs(c)) + 5); return [-s, s, -s, s]; };
  const fnOf = (k, a, b, c) => (x) => Q.num(k) * Math.sqrt(Math.max(0, Q.num(a) * x + Q.num(b))) + Q.num(c);
  Object.assign(F4, {
    root: (k, a, b, c, o = {}) => {
      const nm = o.nm || 'f(x)', s = Q.div(Q.neg(b), a), up = Q.num(k) > 0, f = fnOf(k, a, b, c), S = Q.num(s), w = win(S, Q.num(c)), xs = [0, 1, 4, 9].map((t) => Q.add(s, Q.div(t, a))), e = o.tex || body(k, a, b, c), op = up ? r`\ge` : r`\le`, v = nm === 'y' ? 'y' : nm;
      return { q: r`مثّل الدالة بيانيًّا، وحدّد مجالها ومداها: $${nm}=${e}$`, steps: [['المجال: ما تحت الجذر غير سالب', r`$$${pt([a, b])}\ge0\;\Rightarrow\;x\ge${Q.tex(s)}$$`, 'sqfn'], ['المدى: ابدأ من نقطة البداية', r`عند $x=${Q.tex(s)}$ يكون الجذر صفرًا، فقيمة الدالة $${Q.tex(c)}$. ${up ? 'الجذر مضروب في عدد موجب، فالقيم تزيد' : 'الجذر مضروب في عدد سالب، فالقيم تنقص'} كلما زادت $x$: $$${v}${op}${Q.tex(c)}$$`, 'sqfn'], ['اعمل جدولًا وارسم', r`اختر قيمًا تجعل ما تحت الجذر مربعًا كاملًا: ${App.table(['x', ...xs.map((x) => `$${Q.tex(x)}$`)], [['y', ...[0, 1, 2, 3].map((t) => `$${Q.tex(Q.add(c, Q.mul(k, t)))}$`)]])}${App.plot({ w, fn: [[f, S, w[1]]], pts: [[S, Q.num(c)]] })}`, 'sqfn']], a: r`المجال $\{x\mid x\ge${Q.tex(s)}\}$ والمدى $\{${v}\mid ${v}${op}${Q.tex(c)}\}$`, f: [{ label: r`المجال: $x\ge$`, a: Q.str(s) }, { type: 'choice', label: r`المدى، قيم $y$:`, o: ['أكبر من عدد أو تساويه', 'أصغر من عدد أو تساويه'], a: up ? 0 : 1 }, { label: 'العدد الذي يبدأ منه المدى', a: Q.str(c) }], rf: [k, a, b, c].map(Q.str) };
    },
    /** متباينة جذر تربيعي: op من < > <= >= */
    rootIn: (op, k, a, b, c, o = {}) => {
      const nm = o.nm || 'y', s = Q.div(Q.neg(b), a), S = Q.num(s), f = fnOf(k, a, b, c), strict = op.length === 1, up = op[0] === '>', T = { '<': '<', '>': '>', '<=': r`\le`, '>=': r`\ge` }[op], e = o.tex || body(k, a, b, c), w = win(S, Q.num(c));
      return { q: r`مثّل المتباينة بيانيًّا، ثم أجب عن الأسئلة: $${nm}${T}${e}$`, steps: [['ابدأ بالحد', r`مثّل $y=${e}$. المجال: $x\ge${Q.tex(s)}$ ، والبداية عند $(${Q.tex(s)},${Q.tex(c)})$.`, 'sqfn'], ['نوع المنحنى', strict ? 'المتباينة بلا يساوي، فالمنحنى متقطع ونقاطه ليست من الحل.' : 'المتباينة فيها يساوي، فالمنحنى متصل ونقاطه من الحل.', 'sqin'], ['ظلّل المنطقة', r`${up ? 'أكبر من تعني فوق المنحنى' : 'أصغر من تعني تحت المنحنى'}، وضمن المجال فقط. ${App.plot({ w, area: [f, S, up ? 1 : -1, strict], pts: [[S, Q.num(c), strict ? 'o' : 'c']] })}`, 'sqin']], a: r`المنطقة ${up ? 'فوق' : 'تحت'} المنحنى حيث $x\ge${Q.tex(s)}$ ، والمنحنى ${strict ? 'متقطع' : 'متصل'}.`, f: [{ label: r`الحل ضمن المجال $x\ge$`, a: Q.str(s) }, { type: 'choice', label: 'المنحنى:', o: ['متصل', 'متقطع'], a: strict ? 1 : 0 }, { type: 'choice', label: 'المنطقة المظللة:', o: ['فوق المنحنى', 'تحت المنحنى'], a: up ? 0 : 1 }], ri: [op, ...[k, a, b, c].map(Q.str)] };
    },
  });
  /* ---------- المعادلات والمتباينات الجذرية ---------- */
  const OK = ['نعم، فهي حل', 'لا، فهي حل دخيل'], pow = (t, n) => { let p = Q.of(1); for (let k = 0; k < n; k++) p = Q.mul(p, t); return p; };
  const base = (a, b, v) => pt([a, b], v), rad = (n, e, exp) => (exp ? r`{\left(${e}\right)}^{\frac1{${n}}}` : n === 2 ? r`\sqrt{${e}}` : r`\sqrt[${n}]{${e}}`);
  const cand = (v, x, ok) => [{ label: r`القيمة الناتجة $${v}=$`, a: Q.str(x) }, { type: 'choice', label: 'هل تحقق المعادلة الأصلية؟', o: OK, a: ok ? 0 : 1 }];
  Object.assign(F4, {
    /** k·ⁿ√(ax+b)+c = d */
    eq: ({ n = 2, k = 1, a = 1, b = 0, c = 0, d, v = 'x', exp, tex }) => {
      const R0 = rad(n, base(a, b, v), exp), t = Q.div(Q.sub(d, c), k), p = pow(t, n), x = Q.div(Q.sub(p, b), a), ok = n % 2 === 1 || Q.num(t) >= 0, src = tex || r`${co(k)}${R0}${sg(c)}=${Q.tex(d)}`, up = Q.num(t) < 0 || Q.of(t).d > 1 ? r`\left(${Q.tex(t)}\right)` : Q.tex(t), nn = { 2: 'ربّع الطرفين', 3: 'كعّب الطرفين' }[n] || `ارفع الطرفين للأس ${n}`;
      const iso = `${R0}=${Q.tex(t)}`, V = Q.of(x).d > 1 || Q.num(x) < 0 ? r`\left(${Q.tex(x)}\right)` : `(${Q.tex(x)})`;
      return { q: `حل المعادلة: $${src}$`, steps: [...(iso === src ? [] : [['اجعل الجذر وحده في طرف', `$$${iso}$$`, 'radeq']]), [nn, `$$${base(a, b, v)}=${up}^{${n}}=${Q.tex(p)}$$`, 'radeq'], ['حل المعادلة الناتجة', `$$${v}=${Q.tex(x)}$$`, 0], ['تحقق في المعادلة الأصلية', ok ? r`ما تحت الجذر عند $${v}=${Q.tex(x)}$ يساوي $${Q.tex(p)}$ ، وجذره $${Q.tex(t)}$ ، فالمعادلة صحيحة.` : r`ما تحت الجذر عند $${v}=${Q.tex(x)}$ يساوي $${Q.tex(p)}$ ، وجذره الرئيس $${Q.tex(Q.neg(t))}$ وليس $${Q.tex(t)}$. الجذر الرئيس لا يكون سالبًا، فالحل دخيل.`, 'extran']], a: ok ? `$${v}=${Q.tex(x)}$` : 'لا يوجد حل حقيقي.', f: n % 2 ? [{ label: `$${v}=$`, a: Q.str(x) }] : cand(v, x, ok), re: { n, k, a, b, c, d } };
    },
    /** √(x+p) = c + s√(x+q) */
    two: ({ p, c, s, q = 0, v = 'x', tex }) => {
      const A = `\\sqrt{${base(1, p, v)}}`, B = `\\sqrt{${base(1, q, v)}}`, S = s < 0 ? '-' : '+', main = `${A}=${c}${S}${B}`, u = Q.div(Q.of(p - q - c * c), 2 * c * s), x = Q.sub(Q.mul(u, u), q), L = Q.num(Q.add(x, p)), rt = c + s * Math.abs(Q.num(u)), ok = L >= 0 && Math.abs(Math.sqrt(L) - rt) < 1e-9, abs = (z) => (Q.num(z) < 0 ? Q.neg(z) : z), lv = Q.of(String(+Math.sqrt(L).toFixed(6)));
      return { q: `حل المعادلة: $${tex || main}$`, steps: [...(tex && tex !== main ? [['اجعل كل جذر في طرف', `$$${main}$$`, 'radeq']] : []), ['ربّع الطرفين', r`$$${base(1, p, v)}=${c * c}${S}${2 * c}${B}+${base(1, q, v)}$$`, 'radeq', { y: r`الطرف الأيمن مربع ثنائية حد: $(a\pm b)^2=a^2\pm2ab+b^2$ ، فلا تنس الحد الأوسط.` }], ['افصل الجذر المتبقي', `$$${Q.tex(p - q - c * c)}=${2 * c * s}${B}\\;\\Rightarrow\\;${B}=${Q.tex(u)}$$`, 'radeq'], ['ربّع مرة ثانية وحل', `$$${base(1, q, v)}=${Q.tex(Q.mul(u, u))}\\;\\Rightarrow\\;${v}=${Q.tex(x)}$$`, 'radeq'], ['تحقق في المعادلة الأصلية', r`الطرف الأيسر $\sqrt{${Q.tex(Q.add(x, p))}}=${Q.tex(lv)}$ ، والطرف الأيمن $${c}${S}${Q.tex(abs(u))}=${Q.tex(Q.add(c, Q.mul(s, abs(u))))}$. ${ok ? 'متساويان.' : 'غير متساويين، فالحل دخيل.'}`, 'extran']], a: ok ? `$${v}=${Q.tex(x)}$` : 'لا يوجد حل حقيقي.', f: cand(v, x, ok), r2: { p, c, s, q } };
    },
    /** √(ax+b) = √(cx+d) */
    both: ({ a, b, c, d, v = 'x' }) => {
      const x = Q.div(d - b, a - c), val = Q.add(Q.mul(a, x), b), ok = Q.num(val) >= 0;
      return { q: `حل المعادلة: $\\sqrt{${base(a, b, v)}}=\\sqrt{${base(c, d, v)}}$`, steps: [['ربّع الطرفين', `$$${base(a, b, v)}=${base(c, d, v)}$$`, 'radeq'], ['حل المعادلة', `$$${pt([a - c, 0], v)}=${d - b}\\;\\Rightarrow\\;${v}=${Q.tex(x)}$$`], ['تحقق في المعادلة الأصلية', ok ? r`ما تحت كل جذر يساوي $${Q.tex(val)}$ ، وهو غير سالب، فالطرفان متساويان.` : r`ما تحت كل جذر يساوي $${Q.tex(val)}$ وهو سالب، فالجذر ليس عددًا حقيقيًا والحل دخيل.`, 'extran']], a: ok ? `$${v}=${Q.tex(x)}$` : 'لا يوجد حل حقيقي.', f: cand(v, x, ok), rb: { a, b, c, d } };
    },
    /** c + k√(ax+b) op d ، حيث k = 1 أو -1 */
    ineq: ({ a, b, c = 0, k = 1, op, d, v = 'x', tex }) => {
      const TX = { '<': '<', '>': '>', '<=': r`\le`, '>=': r`\ge` }, fl = (o) => o.replace(/[<>]/, (m) => (m === '<' ? '>' : '<')), R0 = `\\sqrt{${base(a, b, v)}}`, o1 = k < 0 ? fl(op) : op, t = Q.div(Q.sub(d, c), k), T = Q.num(t), less = o1[0] === '<', x0 = Q.div(Q.neg(b), a), neg = a < 0, dom = neg ? '<=' : '>=', src = tex || `${co(k)}${R0}${sg(c)}${TX[op]}${Q.tex(d)}`, x1 = Q.div(Q.sub(Q.mul(t, t), b), a), o2 = neg ? fl(o1) : o1;
      const W = ['بين عددين', 'أكبر من عدد (أو يساويه)', 'أصغر من عدد (أو يساويه)', 'لا يوجد حل'], none = less && (T < 0 || (T === 0 && o1 === '<')), all = !less && T < 0;
      const st = [['حدّد متى يكون الجذر معرّفًا', `$$${base(a, b, v)}\\ge0\\;\\Rightarrow\\;${v}${TX[dom]}${Q.tex(x0)}$$`, 'radin'], ...(Q.zero(c) && k > 0 ? [] : [['افصل الجذر', `$$${R0}${TX[o1]}${Q.tex(t)}$$`, 'radin', k < 0 ? { y: 'قسمنا الطرفين على سالب 1، فانعكست إشارة المتباينة.' } : 0]])];
      const wrap = (A, f, sol) => ({ q: `حل المتباينة: $${src}$`, steps: st, a: A, f, ri2: { a, b, c, k, op, d }, sol });
      if (none) { st.push(['انظر إلى الإشارة', r`الجذر التربيعي الرئيس لا يكون سالبًا، فلا يمكن أن يكون $${R0}${TX[o1]}${Q.tex(t)}$.`, 'radin']); return wrap('لا يوجد حل.', [{ type: 'choice', label: `قيم $${v}$ في الحل:`, o: W, a: 3 }], []); }
      if (all) { st.push(['انظر إلى الإشارة', 'الجذر الرئيس غير سالب دائمًا، فهو أكبر من العدد السالب لكل القيم التي يكون عندها معرّفًا.', 'radin']); return wrap(`$${v}${TX[dom]}${Q.tex(x0)}$`, [{ type: 'choice', label: `قيم $${v}$ في الحل:`, o: W, a: neg ? 2 : 1 }, { label: 'العدد', a: Q.str(x0) }], neg ? [null, x0, 0, 1] : [x0, null, 1, 0]); }
      st.push(['ربّع الطرفين وحل', `$$${base(a, b, v)}${TX[o1]}${Q.tex(Q.mul(t, t))}\\;\\Rightarrow\\;${v}${TX[o2]}${Q.tex(x1)}$$`, 'radin', { y: 'الطرفان غير سالبين، فالتربيع يحافظ على ترتيبهما.' + (neg ? ' وانعكست الإشارة عند القسمة على عدد سالب.' : '') }]);
      const eqq = o1.length === 2, lt = eqq ? r`\le ` : '<';
      if (less) { const lo = neg ? x1 : x0, hi = neg ? x0 : x1, A = neg ? `${Q.tex(lo)}${lt}${v}\\le${Q.tex(hi)}` : `${Q.tex(lo)}\\le ${v}${lt}${Q.tex(hi)}`; st.push(['اجمع الشرطين وتأكد', r`الحل يحقق الشرطين معًا: $$${A}$$ جرّب قيمة من داخل الفترة وقيمة من خارجها.`, 'radin']); return wrap(`$${A}$`, [{ type: 'choice', label: `قيم $${v}$ في الحل:`, o: W, a: 0 }, { label: 'العدد الأصغر', a: Q.str(lo) }, { label: 'العدد الأكبر', a: Q.str(hi) }], neg ? [lo, hi, eqq, 1] : [lo, hi, 1, eqq]); }
      st.push(['اجمع الشرطين وتأكد', r`الشرط $${v}${TX[o2]}${Q.tex(x1)}$ يضمن أن الجذر معرّف، فهو الحل. جرّب قيمة تحققه وقيمة لا تحققه.`, 'radin']);
      return wrap(`$${v}${TX[o2]}${Q.tex(x1)}$`, [{ type: 'choice', label: `قيم $${v}$ في الحل:`, o: W, a: neg ? 2 : 1 }, { label: 'العدد', a: Q.str(x1) }], neg ? [null, x1, 0, eqq] : [x1, null, eqq, 0]);
    },
  });
  App.F4 = F4;
})(typeof window !== 'undefined' ? window : globalThis);
