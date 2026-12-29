/* الاختبار الشامل: فصل أو أكثر، أسئلته من مولّدات المسائل. الأسئلة ثابتة ببذورها، والتصحيح بعد التسليم فقط. */
(function (g) {
  const App = g.App, M = App.M, X = (App.Exam = {});
  const ORD = ['', 'الأول', 'الثاني', 'الثالث', 'الرابع'], SIZES = [10, 20, 30, 40];

  /* ---------- سحب الأسئلة ---------- */
  /** n سؤالًا موزعة بالتساوي على الفصول، ثم على دروس كل فصل، دون تكرار نمط قبل نفاد غيره */
  X.draw = (C, n, seed) => {
    const R = M.rng(seed), out = [], order = R.shuffle(C.slice()), seen = new Set();
    order.forEach((c, k) => {
      const L = R.shuffle(App.lessonsOf(c).map((l) => l.id)), bag = {}; let q = Math.floor(n / C.length) + (k < n % C.length ? 1 : 0);
      for (let i = 0; q > 0; i++, q--) {
        const l = L[i % L.length]; if (!bag[l] || !bag[l].length) bag[l] = R.shuffle(App.gens[l].map((_, j) => j));
        const it = { l, g: bag[l].pop(), s: 0 }; let t = 0;
        do it.s = R.int(1, 2 ** 30); while (seen.has(X.make(it).q + X.make(it).g) && ++t < 25);
        seen.add(X.make(it).q + X.make(it).g); out.push(it);
      }
    });
    const pos = Object.fromEntries(App.lessons.map((l, i) => [l.id, i])); return out.map((x, i) => [x, i]).sort((a, b) => pos[a[0].l] - pos[b[0].l] || a[1] - b[1]).map((x) => x[0]);
  };

  /* مسائل قد تكون «غير ممكنة»: في الاختبار تظهر خانات الناتج بعد اختيار «ممكنة»، حتى لا يكشف شكل السؤال جوابه */
  const POSS = ['ممكنة', 'غير ممكنة'], YN = ['نعم', 'لا'], GRID = { type: 'matrix', label: 'الناتج', a: [[1, 2], [3, 4]] };
  const GATE = {
    '2-2|0': ['هل العملية ممكنة؟', POSS, [GRID]], '2-3|0': ['هل العملية ممكنة؟', POSS, [{ label: 'عدد صفوف الناتج', a: 1 }, { label: 'عدد أعمدة الناتج', a: 1 }]],
    '2-5|0': ['هل للمصفوفة نظير ضربي؟', YN, [{ ...GRID, label: 'النظير الضربي' }]], '3-7|1': ['', YN, [{ type: 'expr', label: 'التحليل التام', a: '(x+1)(x-2)', form: 'factored' }]],
  };
  const cache = new Map();
  X.make = (it) => {
    const key = `${it.l}|${it.g}|${it.s}`; if (cache.has(key)) return cache.get(key);
    const G = App.gens[it.l][it.g], p = { ...G.make(M.rng(it.s)) }, gt = GATE[`${it.l}|${it.g}`]; p.t = G.t;
    if (gt) { const has = p.f[0].type === 'choice', head = has ? p.f[0] : { type: 'choice', label: gt[0], o: gt[1], a: 0 }, rest = has ? p.f.slice(1) : p.f; p.f = [head, ...(rest.length ? rest : gt[2]).map((f) => ({ ...f, when: 0 }))]; }
    cache.set(key, p); return p;
  };
  const live = (p, v) => p.f.map((f, i) => f.when == null || (v && v[0] === f.when) ? i : -1).filter((i) => i >= 0);
  const filled = (v) => (Array.isArray(v) ? v.some((x) => (typeof x === 'number' ? true : String(x ?? '').trim())) : v != null);
  /** حالة السؤال: ok صحيح، no خطأ، blank بلا جواب. وfull: none / some / full. وodd: خانات لم تُفهم */
  X.grade = (p, v) => {
    const I = live(p, v), S = I.map((i) => App.gradeValue(p.f[i], v ? v[i] : null)), any = I.some((i) => v && filled(v[i]));
    return { r: S.every((s) => s === true) ? 'ok' : any ? 'no' : 'blank', full: !any ? 'none' : S.includes(null) ? 'some' : 'full', odd: S.includes(undefined), form: S.includes('form') && !S.includes(false) && !S.includes(null) && !S.includes(undefined), S };
  };
  X.title = (C) => { const o = C.map((c) => ORD[c]); return C.length === 1 ? `اختبار الفصل ${o[0]}` : C.length === App.chapters.length ? 'اختبار الفصول الأربعة' : `اختبار ${C.length === 2 ? 'الفصلين' : 'الفصول'} ${o.join(' و')}`; };

  /* ---------- الواجهة ---------- */
  let cx, sel, size, at;
  const $ = (s, r = document) => r.querySelector(s), ex = () => cx.db().exam, log = () => cx.db().examLog || [], chOf = (l) => App.lessons.find((x) => x.id === l).chapter;
  const running = () => { const e = ex(); return !!(e && !e.done && valid(e)); };
  const valid = (e) => Array.isArray(e.q) && e.q.every((x) => App.gens[x.l] && App.gens[x.l][x.g]);
  X.mount = (c) => { cx = c; };
  X.running = running;
  X.left = () => { const e = ex(); return e.q.length - e.q.filter((it, i) => X.grade(X.make(it), e.v[i]).full === 'full').length; };
  X.best = (C) => { const k = C.join('+'), L = log().filter((x) => x.c === k); return L.length ? Math.max(...L.map((x) => x.p)) : null; };
  /** #/exam   #/exam/2-3 فصول مختارة   #/exam/result */
  X.view = (s = '') => {
    if (running()) return run(); if (s === 'result' && ex() && valid(ex())) return result();
    const C = s.split('-').map(Number).filter((c) => App.chapters.some((x) => +x.id === c)); if (C.length) sel = C; sel = sel || []; size = size || 20; setup();
  };

  /* ---------- اختيار الفصول ---------- */
  const share = () => { const k = sel.length, a = Math.floor(size / k), b = size % k; return k === 1 ? `${App.qn(size)} من دروس الفصل ${ORD[sel[0]]}.` : `${App.qn(size)}، ${b ? `من ${a} إلى ${a + 1}` : a} من كل فصل.`; };
  const setup = () => {
    const e = ex(), L = log().slice(-5).reverse();
    cx.main.innerHTML = `<header class="lh flat"><div><h1>اختبار شامل</h1><p>اختر فصلًا واحدًا، أو اجمع أكثر من فصل في اختبار واحد.</p></div>${e && e.done && valid(e) ? '<a class="btn ghost" href="#/exam/result">راجع آخر اختبار وخطواته</a>' : ''}</header>
<div class="expick" role="group" aria-label="فصول الاختبار">${App.chapters.map((c) => `<button type="button" class="exch" style="--c:var(--ch${c.id});--ct:var(--ch${c.id}t)" data-exch="${c.id}" aria-pressed="${sel.includes(+c.id)}"><span class="tick" aria-hidden="true"></span><span class="cn">الفصل ${ORD[c.id]}</span><b>${c.title}</b><small>${App.lessonsOf(c.id).length} دروس</small></button>`).join('')}</div>
<div class="exgo"><div><h2>عدد الأسئلة</h2><div class="opts" role="group" aria-label="عدد الأسئلة">${SIZES.map((n) => `<button type="button" class="opt" data-exn="${n}" aria-pressed="${n === size}">${n}</button>`).join('')}</div></div>
<div class="exstart"><p id="exsum" role="status"></p><button type="button" class="btn next big" id="exstart">ابدأ الاختبار</button></div></div>
<section class="two exrules"><div><h2>قبل أن تبدأ</h2><ul class="notes"><li>الأسئلة ثابتة: لا يمكنك تبديل أي سؤال بعد البدء.</li><li>لا يظهر التصحيح ولا الخطوات إلا بعد التسليم.</li><li>تنقّل بين الأسئلة وعدّل إجاباتك كما تريد قبل التسليم.</li><li>إجاباتك تُحفظ أولًا بأول. إذا أغلقت الصفحة تكمل من مكانك.</li><li>اكتب الجواب في أبسط صورة، فالجواب غير المبسّط لا يُحسب.</li></ul></div>
${L.length ? `<div><h2>نتائجك الأخيرة</h2><ul class="exlog">${L.map((x) => `<li><span>${X.title(x.c.split('+').map(Number))}</span><b class="${x.p >= cx.PASS ? 'ok' : ''}"><bdi dir="ltr">${x.k} / ${x.n}</bdi></b></li>`).join('')}</ul></div>` : ''}</section>`;
    pick();
  };
  const pick = () => {
    document.querySelectorAll('[data-exch]').forEach((b) => b.setAttribute('aria-pressed', String(sel.includes(+b.dataset.exch)))); document.querySelectorAll('[data-exn]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.exn === size)));
    const b = sel.length && X.best(sel); $('#exsum').innerHTML = sel.length ? `<b>${X.title(sel)}</b> ${share()}${b != null && sel.length && b !== 0 ? ` أفضل نتيجة لك: ${b}%.` : ''}` : 'اختر فصلًا واحدًا على الأقل.'; $('#exstart').disabled = !sel.length;
  };
  const start = () => { const db = cx.db(); db.exam = { c: sel.slice(), q: X.draw(sel, size, Math.floor(Math.random() * 2 ** 31)), v: [], i: 0 }; cx.save(); cx.go('#/exam'); };

  /* ---------- أثناء الاختبار ---------- */
  const run = () => {
    const e = ex(); at = Math.min(e.i || 0, e.q.length - 1); let last = 0;
    cx.main.innerHTML = `<header class="lh flat exh"><div><h1>${X.title(e.c)}</h1><p>التصحيح والخطوات بعد التسليم.</p></div></header>
<div class="exwrap"><section id="exq"></section><aside class="exnav" aria-label="ورقة الإجابة"><h2>ورقة الإجابة</h2><p id="excount" role="status"></p><div class="exns">${e.q.map((it, i) => { const c = chOf(it.l), h = c !== last && e.c.length > 1 ? `<span class="exc">الفصل ${ORD[c]}</span>` : ''; last = c; return `${h}<button type="button" data-exq="${i}" style="--c:var(--ch${c});--ct:var(--ch${c}t)">${i + 1}</button>`; }).join('')}</div><button type="button" class="btn result" id="exdone">تسليم الاختبار</button></aside></div>
<dialog id="exdlg" aria-labelledby="exdt"><h2 id="exdt">تسليم الاختبار؟</h2><div id="exdb"></div><div class="row"><button type="button" class="btn result" id="exyes">سلّم واعرض النتيجة</button><button type="button" class="btn ghost" id="exno">أكمل الحل</button></div></dialog>`;
    show(at);
  };
  const gate = (form, p, v) => p.f.forEach((f, i) => { if (f.when != null) form.querySelector(`[data-f="${i}"]`).hidden = !(v && v[0] === f.when); });
  const padOf = (form, p, v) => { const k = form.querySelector('.pad'); if (k) k.hidden = !live(p, v).some((i) => App.typed(p.f[i])); };
  const show = (i, focus) => {
    const e = ex(), it = e.q[i], p = X.make(it), N = e.q.length; at = e.i = i; cx.save();
    const c = chOf(it.l); $('#exq').innerHTML = `<article class="examq" style="--hue:var(--ch${c}t)"><div class="qmeta"><h3 tabindex="-1">السؤال ${i + 1} من ${N}</h3>${e.c.length > 1 ? `<span class="exctag">الفصل ${ORD[c]}</span>` : ''}</div><div class="qt">${App.rich(p.q)}</div>${p.g ? App.richGraph(p.g) : ''}${App.fieldsHTML(p.f, true)}<p class="exodd" role="status" hidden></p><div class="row exmove"><button type="button" class="btn ghost" data-exgo="-1" ${i ? '' : 'disabled'}>السابق</button>${i + 1 < N ? '<button type="button" class="btn next" data-exgo="1">التالي</button>' : '<button type="button" class="btn result" data-exgo="end">تسليم الاختبار</button>'}</div></article>`;
    const form = $('.examq .fields'); App.fillForm(form, p.f, e.v[i]); gate(form, p, e.v[i]); padOf(form, p, e.v[i]); nav(); odd();
    const box = $('.examq').getBoundingClientRect(); if (focus) { if (box.top < 0 || box.top > innerHeight * 0.6) $('.exwrap').scrollIntoView({ block: 'start' }); $('.examq h3').focus({ preventScroll: true }); }
  };
  const nav = () => {
    const e = ex(); let k = 0; document.querySelectorAll('[data-exq]').forEach((b, i) => { const f = X.grade(X.make(e.q[i]), e.v[i]).full; if (f === 'full') k++; b.className = f; if (i === at) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); b.setAttribute('aria-label', `السؤال ${i + 1}، ${{ full: 'أجبت عنه', some: 'ناقص', none: 'بلا جواب' }[f]}`); });
    $('#excount').textContent = `أجبت عن ${k} من ${e.q.length}`; const on = $('[data-exq][aria-current]'), w = $('.exns'); if (on && w.scrollWidth > w.clientWidth + 2) w.scrollLeft += on.getBoundingClientRect().left - w.getBoundingClientRect().left - w.clientWidth / 2 + 22;
  };
  // تنبيه على الكتابة فقط: لا يقول شيئًا عن صحة الجواب
  let timer; const odd = () => { const e = ex(), o = $('.exodd'); if (!e || e.done || !o) return; const z = X.grade(X.make(e.q[at]), e.v[at]); o.hidden = !z.odd; if (z.odd) { const p = X.make(e.q[at]); App.gradeValue(p.f[live(p, e.v[at])[z.S.indexOf(undefined)]], e.v[at][live(p, e.v[at])[z.S.indexOf(undefined)]]); o.textContent = 'لم أفهم هذه الكتابة. ' + (App.note || 'استعمل الأعداد والرموز الظاهرة في اللوحة.'); } };
  const keep = () => { const e = ex(), form = $('.examq .fields'); if (!e || e.done || !form) return; const p = X.make(e.q[at]); e.v[at] = App.readForm(form, p.f); gate(form, p, e.v[at]); padOf(form, p, e.v[at]); cx.save(); nav(); clearTimeout(timer); timer = setTimeout(odd, 900); };
  const ask = () => {
    const e = ex(), Z = e.q.map((it, i) => X.grade(X.make(it), e.v[i])), pickN = (fn) => Z.map((z, i) => (fn(z) ? i : -1)).filter((i) => i >= 0), miss = pickN((z) => z.full !== 'full'), bad = pickN((z) => z.full === 'full' && z.odd);
    const chips = (A) => `<span class="exjump">${A.map((i) => `<button type="button" data-exq2="${i}">${i + 1}</button>`).join('')}</span>`;
    $('#exdb').innerHTML = `${miss.length ? `<p>أسئلة لم تكملها:</p>${chips(miss)}` : '<p>أجبت عن كل الأسئلة.</p>'}${bad.length ? `<p>أسئلة فيها كتابة لم أفهمها:</p>${chips(bad)}` : ''}<p>بعد التسليم لا يمكنك تعديل إجاباتك.</p>`; $('#exdlg').showModal();
  };
  const finish = () => {
    const db = cx.db(), e = db.exam, R = e.q.map((it, i) => X.grade(X.make(it), e.v[i]).r), k = R.filter((r) => r === 'ok').length; e.done = 1; e.k = k;
    db.examLog = [...log(), { c: e.c.join('+'), n: e.q.length, k, p: Math.round((k / e.q.length) * 100) }].slice(-40);
    e.q.forEach((it, i) => { if (R[i] !== 'ok') cx.miss(`exam|${it.l}|${it.g}~${it.s}`); }); cx.save(); $('#exdlg').close(); cx.go('#/exam/result');
  };

  /* ---------- النتيجة ---------- */
  let G, only;
  const result = () => {
    const e = ex(), N = e.q.length; G = e.q.map((it, i) => X.grade(X.make(it), e.v[i])); const k = G.filter((z) => z.r === 'ok').length, p = Math.round((k / N) * 100), ok = p >= cx.PASS, blank = G.filter((z) => z.r === 'blank').length; only = k < N;
    const ls = App.lessons.filter((l) => e.q.some((it) => it.l === l.id)), cells = (id) => e.q.map((it, i) => (it.l === id ? `<i class="${G[i].r}"></i>` : '')).join(''), cnt = (id) => { const I = e.q.map((it, i) => i).filter((i) => e.q[i].l === id); return [I.filter((i) => G[i].r === 'ok').length, I.length]; };
    cx.main.innerHTML = `<header class="exres ${ok ? 'pass' : 'fail'}"><div class="exsc"><b dir="ltr">${k} / ${N}</b><span>${p}%</span></div><div><h1>${X.title(e.c)}</h1><p>${k === N ? 'كل إجاباتك صحيحة.' : ok ? 'نجحت في الاختبار. راجع ما أخطأت فيه حتى تكتمل.' : 'النجاح من 70%. راجع الدروس الناقصة، ثم اختبر نفسك من جديد.'}</p><p class="exmeta">صحيحة ${k}، خاطئة ${N - k - blank}، بلا جواب ${blank}.${k < N ? ' ما أخطأت فيه محفوظ في دفتر الأخطاء.' : ''}</p><div class="row"><a class="btn next" href="#/exam/${e.c.join('-')}">اختبار جديد</a><a class="btn ghost" href="#/mistakes">دفتر الأخطاء</a></div></div></header>
<section><h2>نتيجتك في كل درس</h2>${e.c.map((c) => `<div class="exbd" style="--c:var(--ch${c}t)">${e.c.length > 1 ? `<h3>الفصل ${ORD[c]}</h3>` : ''}<ul>${ls.filter((l) => +l.chapter === +c).map((l) => { const [a, b] = cnt(l.id); return `<li><a href="#/${l.id}/concepts"><bdi dir="ltr">${l.id}</bdi> ${l.short}</a><span class="cells" aria-hidden="true">${cells(l.id)}</span><b dir="ltr">${a} / ${b}</b></li>`; }).join('')}</ul></div>`).join('')}</section>
<section><div class="exfil"><h2>الأسئلة وخطوات الحل</h2>${k < N ? `<div class="opts" role="group" aria-label="الأسئلة المعروضة"><button type="button" class="opt" data-exf="1">ما أخطأت فيه (${N - k})</button><button type="button" class="opt" data-exf="0">كل الأسئلة (${N})</button></div>` : ''}</div><div id="exlist"></div></section>`;
    list();
  };
  const SAY = { ok: 'إجابة صحيحة', no: 'إجابة خاطئة', blank: 'بلا جواب' };
  const list = () => {
    const e = ex(), I = e.q.map((_, i) => i).filter((i) => !only || G[i].r !== 'ok'); document.querySelectorAll('[data-exf]').forEach((b) => b.setAttribute('aria-pressed', String(!!+b.dataset.exf === only)));
    $('#exlist').innerHTML = I.map((i) => { const it = e.q[i], p = X.make(it), z = G[i]; return App.renderProblem({ ...p, f: null, n: String(i + 1), title: p.t }, { view: 1, tag: `<span class="exv ${z.r}">${SAY[z.r]}</span>`, form: `<div class="exmine"><h4>${z.r === 'blank' ? 'لم تكتب جوابًا' : 'إجابتك'}</h4>${z.r === 'blank' ? '' : App.fieldsHTML(p.f, true)}<p class="exwhy" hidden></p></div>` }); }).join('');
    document.querySelectorAll('#exlist .problem').forEach((el, n) => {
      const i = I[n], p = X.make(e.q[i]), v = e.v[i], z = G[i], form = el.querySelector('.fields'); el.style.setProperty('--hue', `var(--ch${chOf(e.q[i].l)}t)`);
      if (form) {
        App.fillForm(form, p.f, v); App.markForm(form, p.f, v); const L = live(p, v); p.f.forEach((f, k) => { const fe = form.querySelector(`[data-f="${k}"]`); if (!L.includes(k)) fe.hidden = true; if (f.o && z.r !== 'ok') fe.querySelectorAll('.opt').forEach((b) => b.classList.toggle('right', [].concat(f.a).includes(+b.dataset.k))); });
        form.querySelectorAll('input,button').forEach((b) => (b.disabled = true)); form.classList.add('locked');
        const w = z.odd ? 'لم أفهم كتابة الخانة الحمراء، فلم تُحسب.' : z.form ? 'القيمة صحيحة، لكنها ليست في أبسط صورة، فلم تُحسب.' : z.full === 'some' ? 'بقيت خانة فارغة، فلم يُحسب السؤال.' : ''; const o = el.querySelector('.exwhy'); o.hidden = !w; o.textContent = w;
      }
      if (z.r === 'ok') App.paintControls(el.id); else App.act(el.id, 'all');
    });
  };

  if (typeof document === 'undefined' || !document.body) return;
  document.addEventListener('mathchange', (e) => { if (e.target.closest('.examq')) keep(); });
  document.addEventListener('submit', (e) => { if (e.target.closest('.examq')) { if (at + 1 < ex().q.length) show(at + 1, true); else ask(); } });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.exch) { const c = +d.exch; sel = sel.includes(c) ? sel.filter((x) => x !== c) : [...sel, c].sort(); pick(); }
    else if (d.exn) { size = +d.exn; pick(); } else if (b.id === 'exstart') start();
    else if (d.exq) show(+d.exq, true); else if (d.exq2) { $('#exdlg').close(); show(+d.exq2, true); }
    else if (d.exgo) { if (d.exgo === 'end') ask(); else show(at + +d.exgo, true); }
    else if (b.id === 'exdone') ask(); else if (b.id === 'exno') $('#exdlg').close(); else if (b.id === 'exyes') finish();
    else if (d.exf) { only = !!+d.exf; list(); } else if (b.classList.contains('opt') && b.closest('.examq')) keep();
  });
})(typeof window !== 'undefined' ? window : globalThis);
