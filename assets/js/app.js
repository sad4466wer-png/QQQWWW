/* التطبيق: اختيار الفصل، التنقل، التقدم، الاختبارات، المولّد، دفتر الأخطاء، ملخص القوانين. */
(function () {
  const App = window.App, { rich, M } = App, $ = (s, r = document) => r.querySelector(s);
  const KEY = 'math-study.v1', PASS = 70, GEN_GOAL = 5, LET = 'ABCDEF';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  let db = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* التخزين معطّل: يعمل الموقع دون حفظ */ } paint(); };
  const rec = (id) => (db[id] = db[id] || { seen: {} }), tests = () => (db.tests = db.tests || {}), miss = () => (db.miss = db.miss || {});
  const cIndex = {}; App.lessons.forEach((l) => l.concepts.forEach((c) => (cIndex[c.id] = c)));
  App.concept = (id) => cIndex[id]; App.whyOf = (id) => (cIndex[id] && cIndex[id].w) || App.whys[id];
  const lessonOf = (id) => App.lessons.find((l) => l.id === id), chapterOf = (id) => App.chapters.find((c) => String(c.id) === String(id));

  const STAGES = [['concepts', 'المفاهيم والقواعد'], ['examples', 'أمثلة الكتاب'], ['check', 'تحقق من فهمك'], ['confirm', 'تأكد'], ['quiz', 'اختبار من الكتاب'], ['gen', 'مسائل جديدة']];
  const doneIn = (l, k) => (l[k].length ? l[k].filter((_, i) => rec(l.id).seen[k + i]).length / l[k].length : 1);
  const stage = (l) => { const r = rec(l.id); return { concepts: r.concepts ? 1 : 0, examples: doneIn(l, 'examples'), check: doneIn(l, 'check'), confirm: doneIn(l, 'confirm'), quiz: Math.min(1, (r.quiz || 0) / PASS), gen: Math.min(1, (r.gen || 0) / GEN_GOAL) }; };
  const avg = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
  const pct = (l) => Math.round(avg(Object.values(stage(l))) * 100), cpct = (c) => Math.round(avg(App.lessonsOf(c.id).map(pct)));

  const main = $('#main'), rail = $('#rail');
  let cur = {};
  /* ---------- الشريط العلوي ---------- */
  function paint() {
    const c = cur.c; rail.hidden = !c;
    if (c) rail.innerHTML = `<a class="stop home ${cur.view === 'chapter' ? 'on' : ''}" href="#/c${c.id}"><span class="dot"></span><span class="nm">الفصل ${c.id}</span></a>` + App.lessonsOf(c.id).map((l) => {
      const p = pct(l);
      return `<a class="stop ${cur.l === l ? 'on' : ''}" style="--hue:var(--${l.hue});--p:${p}" href="#/${l.id}/concepts" ${cur.l === l ? 'aria-current="page"' : ''}><span class="dot"></span><span class="nm"><bdi dir="ltr">${l.id}</bdi> ${l.short}</span><span class="pc">${p}%</span></a>`;
    }).join('');
    const n = Object.keys(miss()).length; $('#miss').textContent = n ? `دفتر الأخطاء (${n})` : 'دفتر الأخطاء';
    if (cur.l) document.querySelectorAll('.tabs a').forEach((a) => { const v = stage(cur.l)[a.dataset.s]; a.style.setProperty('--v', v * 100 + '%'); a.classList.toggle('done', v >= 1); });
  }

  /* ---------- الغلاف: اختيار الفصل ---------- */
  const NAMES = ['', 'الفصل الأول', 'الفصل الثاني', 'الفصل الثالث', 'الفصل الرابع'];
  const cover = () => {
    const l = db.last && lessonOf(db.last[0]), on = App.Exam.running();
    main.innerHTML = `<header class="cvh"><h1>أي فصل تذاكر اليوم؟</h1>${l ? `<a class="btn next" href="#/${db.last.join('/')}">أكمل من حيث توقفت: <bdi dir="ltr">${l.id}</bdi> ${l.short}</a>` : '<p>اختر الفصل، وستجد دروسه وأمثلته واختباراته كما في كتابك.</p>'}</header>
<a class="exband" href="#/exam"><b>${on ? App.Exam.title(db.exam.c) : 'اختبار شامل'}</b><span>${on ? `لم تسلّمه بعد. ${App.Exam.left() ? `بقي ${App.qn(App.Exam.left())}.` : 'أجبت عن كل الأسئلة.'}` : 'اختبر نفسك في فصل كامل، أو اجمع أكثر من فصل في اختبار واحد.'}</span><em>${on ? 'أكمل الاختبار' : 'اختر الفصول'}</em></a>
<div class="cover">${App.chapters.map((c) => { const p = cpct(c), L = App.lessonsOf(c.id); return `<a class="cpan" style="--c:var(--ch${c.id})" href="#/c${c.id}"><span class="art" aria-hidden="true">${App.art[c.id]()}</span><span class="cin"><span class="cn">${NAMES[c.id]}</span><b>${c.title}</b><span class="cl">${L.map((x) => `<span><bdi dir="ltr">${x.id}</bdi> ${x.short}</span>`).join('')}</span><span class="cb2"><i style="width:${p}%"></i></span><span class="cp">${p ? `أنجزت ${p}%` : `${L.length} دروس، لم تبدأ بعد`}</span></span></a>`; }).join('')}</div>`;
  };

  /* ---------- صفحة الفصل ---------- */
  const chapter = (c) => {
    const L = App.lessonsOf(c.id), T = App.testsOf(c.id);
    main.innerHTML = `<section class="hero" style="--c:var(--ch${c.id})"><div class="ht"><p class="cn">${NAMES[c.id]}</p><h1>${c.title}</h1><p>${c.intro}</p><div class="row"><a class="btn onc" href="#/${L[0].id}/concepts">ابدأ بالدرس الأول</a><a class="btn onc line" href="#/c${c.id}/sheet">ملخص قوانين الفصل</a></div></div><div class="hg" id="demo"></div></section>
<section><h2>دروس الفصل</h2><div class="lessons">${L.map((l) => `<a class="lcard" style="--hue:var(--${l.hue})" href="#/${l.id}/concepts"><b class="ln" dir="ltr">${l.id}</b><h3>${l.title}</h3><p>${l.goal}</p><span class="bar"><i style="width:${pct(l)}%"></i></span><span class="lp">${pct(l) ? 'أنجزت ' + pct(l) + '%' : 'لم تبدأ بعد'}</span></a>`).join('')}</div></section>
<section><h2>اختبار شامل للفصل</h2><a class="exband in" href="#/exam/${c.id}"><b>${App.Exam.title([c.id])}</b><span>أسئلة جديدة من كل دروس الفصل، والتصحيح والخطوات بعد التسليم.${App.Exam.best([c.id]) != null ? ` أفضل نتيجة لك: ${App.Exam.best([c.id])}%.` : ''}</span><em>ابدأ</em></a></section>
${T.length ? `<section><h2>اختبارات الفصل من الكتاب</h2><div class="tests">${T.map((t) => { const s = tests()[`${c.id}/${t.id}`]; return `<a class="tcard" href="#/c${c.id}/${t.id}"><b>${t.title}</b><span>${App.qn(t.items.length)}، ص ${t.pages}</span><em class="${s >= PASS ? 'ok' : ''}">${s == null ? 'لم تختبر بعد' : `أفضل نتيجة ${s}%`}</em></a>`; }).join('')}</div></section>` : ''}
<section class="two"><div><h2>طريقة المذاكرة في كل درس</h2><ol class="path">${['اقرأ القواعد وافهمها قبل أن تحل.', 'تابع أمثلة الكتاب خطوة خطوة، واضغط «ليش؟» إن لم تفهم سبب الخطوة.', 'حاول في «تحقق من فهمك» ثم أظهر الخطوات.', 'حل أسئلة «تأكد» كاملة.', 'خذ اختبار الدرس من أسئلة الكتاب، والنجاح من 70%.', 'تدرّب على مسائل جديدة بأرقام مختلفة.'].map((t) => `<li>${t}</li>`).join('')}</ol></div>
<div><h2>دلالة الألوان</h2><ul class="keys"><li class="k-rule">قاعدة أو مفهوم من الكتاب</li><li class="k-step">خطوة حل، ولكل خطوة لون</li><li class="k-why">ليش؟ سبب الخطوة أو أصل القاعدة</li><li class="k-extra">توضيح إضافي ليس من الكتاب</li><li class="k-warn">تنبيه أو خطأ شائع</li><li class="k-ans">الجواب النهائي</li></ul></div></section>
<section id="notes"><h2>كيف كُتب المحتوى؟</h2><ul class="notes">${c.notes.map((t) => `<li>${rich(t)}</li>`).join('')}</ul><button class="btn ghost" id="wipe">مسح تقدّمي المحفوظ</button></section>`;
    App.demo[c.id]($('#demo'));
  };

  /* ---------- ملخص القوانين ---------- */
  const sheet = (c) => {
    main.innerHTML = `<header class="lh flat"><div><h1>ملخص قوانين ${NAMES[c.id]}</h1><p>كل قواعد الفصل في صفحة واحدة. اضغط «ليش؟» لتعرف من أين جاءت القاعدة.</p></div><button class="btn ghost" id="print">طباعة</button></header>` + App.lessonsOf(c.id).map((l) => `<section class="sh" style="--hue:var(--${l.hue})"><h2><bdi dir="ltr">${l.id}</bdi> ${l.title}</h2><div class="concepts">${conceptsHTML(l.concepts)}</div></section>`).join('');
  };

  /** البطاقة الوحيدة قبل بطاقة عريضة تُعرض عريضة حتى لا يبقى فراغ بجانبها */
  const conceptsHTML = (L) => L.map((c, i) => { const w = (k) => !L[k] || L[k].wide; return conceptHTML(!c.wide && w(i - 1) && w(i + 1) ? { ...c, wide: 1 } : c); }).join('');

  /* ---------- الدرس ---------- */
  const conceptHTML = (c) => { const w = App.whyOf(c.id); return `<article class="concept ${c.warn ? 'warn' : ''} ${c.wide ? 'wide' : ''}" id="c-${c.id}"><h3>${rich(c.t)}</h3><div class="cb"><span class="src ${c.p ? 'book' : 'site'}">${c.p ? 'من الكتاب، ص ' + c.p : 'توضيح إضافي'}</span>${c.html ? App.richGraph(c.html) : ''}<div>${rich(c.b)}</div></div>${c.x ? `<div class="extra-box"><b>توضيح إضافي</b> ${rich(c.x)}</div>` : ''}${w ? `<details class="whyd"><summary>ليش؟</summary><div>${rich(w)}</div></details>` : ''}</article>`; };
  const seen = (l) => (key) => { rec(l.id).seen[key] = 1; save(); };
  const list = (l, k) => l[k].map((p, i) => App.renderProblem(p, { key: k + i, onDone: seen(l), onRight: (_, key) => seen(l)(key), onWrong: () => addMiss(`${k}|${l.id}|${i}`) })).join('');
  const views = {
    concepts: (l) => `<div class="mustread"><b>اقرأها وافهمها قبل الحل</b><span>الهدف أن تعرف لماذا تعمل القاعدة. اضغط «ليش؟» أسفل البطاقة لترى أصلها.</span></div>
<div class="concepts">${conceptsHTML(l.concepts)}</div>
<div class="row end"><button class="btn result" id="gotit">${rec(l.id).concepts ? 'فهمتها، انتقل إلى الأمثلة' : 'قرأتها وفهمتها'}</button></div>`,
    examples: (l) => `<p class="lead">أمثلة الكتاب مفككة خطوة خطوة. إن لم تفهم سبب خطوة فاضغط «ليش؟» تحتها.</p>${list(l, 'examples')}`,
    check: (l) => `<p class="lead">حاول على ورقة أولًا، ثم أظهر الخطوات واحدة واحدة. نص السؤال من الكتاب، والحل من إعداد الموقع.</p>${list(l, 'check')}`,
    confirm: (l) => `<p class="lead">أسئلة قسم «تأكد» في الكتاب مع حلولها الكاملة. نص السؤال من الكتاب، والحل من إعداد الموقع.</p>${list(l, 'confirm')}`,
    quiz: () => `<div id="quiz"></div>`,
    gen: (l) => `<p class="lead">مسائل بنمط الدرس نفسه وأرقام جديدة في كل مرة. اكتب إجابتك وتحقّق منها، أو أظهر الخطوات بالتدريج. أنجز ${GEN_GOAL} إجابات صحيحة دون كشف الخطوات لإكمال هذه المرحلة.</p>
<div class="gens" role="group" aria-label="نوع المسألة">${App.gens[l.id].map((x, i) => `<button class="opt" data-gen="${i}" aria-pressed="${!i}">${x.t}<small>${x.ex}</small></button>`).join('')}</div>
<div class="row"><button class="btn next" id="newq">مسألة جديدة</button><span id="gcount"></span></div><div id="gslot"></div>`,
  };
  const lesson = (l, s) => {
    db.last = [l.id, s];
    const i = STAGES.findIndex((x) => x[0] === s), nx = STAGES[i + 1], L = App.lessonsOf(l.chapter), nl = L[L.indexOf(l) + 1];
    main.innerHTML = `<header class="lh"><b class="ln" dir="ltr">${l.id}</b><div><h1>${l.title}</h1><p>${l.goal}</p></div></header>
<nav class="tabs" aria-label="مراحل الدرس">${STAGES.map(([k, t]) => `<a href="#/${l.id}/${k}" data-s="${k}" ${k === s ? 'aria-current="step"' : ''}>${t}</a>`).join('')}</nav>
<div class="view v-${s}">${views[s](l)}</div>
<footer class="nextup">${nx ? `<a class="btn ghost" href="#/${l.id}/${nx[0]}">التالي: ${nx[1]}</a>` : nl ? `<a class="btn ghost" href="#/${nl.id}/concepts">الدرس التالي: ${nl.title}</a>` : `<a class="btn ghost" href="#/c${l.chapter}">أنهيت دروس الفصل، جرّب اختباراته</a>`}</footer>`;
    main.querySelectorAll('.problem').forEach((e) => App.paintControls(e.id));
    if (s === 'quiz') startQuiz({ items: l.quiz, key: (k) => `quiz|${l.id}|${k}`, done: (sc) => { rec(l.id).quiz = Math.max(rec(l.id).quiz || 0, sc); }, next: (ok) => (ok ? [`#/${l.id}/gen`, 'إلى المسائل الجديدة'] : [`#/${l.id}/concepts`, 'إلى المفاهيم والقواعد']) });
    if (s === 'gen') { genI = 0; newGen(l); }
  };

  /* ---------- الاختبارات (درس، منتصف الفصل، الفصل) ---------- */
  let qz;
  const asFields = (q) => (q.o ? [{ type: 'choice', label: 'اختر الإجابة:', o: q.o, a: q.a }] : q.f);
  const ansText = (q) => (q.o ? `**${LET[q.a]}**: ${q.o[q.a].includes('<svg') ? 'الرسم ' + LET[q.a] : q.o[q.a]}` : q.a);
  const startQuiz = (o) => { qz = { ...o, i: 0, score: 0, wrong: [], done1: o.done, picked: -1 }; drawQuiz(); };
  const drawQuiz = () => {
    const { items: Q, i } = qz, box = $('#quiz');
    if (i >= Q.length) {
      const sc = Math.round((qz.score / Q.length) * 100), ok = sc >= PASS; qz.done1(sc); save(); const [h, t] = qz.next(ok), ls = [...new Set(qz.wrong.map((k) => Q[k].l).filter(Boolean))];
      box.innerHTML = `<div class="score ${ok ? 'pass' : 'fail'}"><b dir="ltr">${qz.score} / ${Q.length}</b><p>${ok ? 'نجحت في الاختبار.' : 'تحتاج 70% للنجاح. راجع القواعد وأمثلة الكتاب ثم أعد المحاولة.'}${qz.wrong.length ? ' الأسئلة التي أخطأت فيها محفوظة في دفتر الأخطاء.' : ''}</p>${ls.length ? `<p class="rev">راجع: ${ls.map((x) => `<a href="#/${x}/concepts"><bdi dir="ltr">${x}</bdi> ${lessonOf(x).short}</a>`).join(' ')}</p>` : ''}<div class="row"><button class="btn ghost" id="again">إعادة الاختبار</button><a class="btn next" href="${h}">${t}</a></div></div>`;
      return;
    }
    const q = Q[i];
    box.innerHTML = `<div class="qbar"><div>${Q.map((_, k) => `<i class="${k < i ? (qz.wrong.includes(k) ? 'miss' : 'past') : k === i ? 'now' : ''}"></i>`).join('')}</div><span>السؤال ${i + 1} من ${Q.length}</span></div>
<article class="quizq"><div class="qmeta">${q.n ? `<b class="qn">${q.n}</b>` : ''}<span class="src ${q.src ? 'book' : 'site'}">${q.src ? 'من الكتاب، ص ' + q.src : 'سؤال من إعداد الموقع'}</span></div><div class="qt">${rich(q.q)}</div>${q.note ? `<p class="flag"><b>ملاحظة على النص:</b> ${rich(q.note)}</p>` : ''}${q.g ? App.richGraph(q.g) : ''}${q.o ? `<div class="opts qopts">${q.o.map((o, k) => `<button class="opt" data-q="${k}"><b>${LET[k]}</b> <span>${o.includes('<svg') ? App.richGraph(o) : rich(o)}</span></button>`).join('')}</div><div class="verdict" role="status" hidden></div>` : App.fieldsHTML(q.f)}<div id="qsol"></div><div class="row end"><button class="btn next" id="qnext" hidden>${i + 1 < Q.length ? 'السؤال التالي' : 'عرض النتيجة'}</button></div></article>`;
  };
  const settle = (ok) => {
    const q = qz.items[qz.i], k = qz.key(qz.i); qz.picked = qz.i;
    if (ok) { qz.score++; if (miss()[k]) delete miss()[k]; } else { qz.wrong.push(qz.i); addMiss(k); }
    save();
    $('#qsol').innerHTML = App.renderProblem({ title: 'خطوات الحل', q: '', src: q.src, steps: q.steps, a: ansText(q), ag: q.ag, extra: q.extra });
    App.paintControls($('#qsol .problem').id); $('#qnext').hidden = false;
  };
  const pickQuiz = (b) => {
    if (qz.picked === qz.i) return; const q = qz.items[qz.i], k = +b.dataset.q, ok = k === q.a;
    document.querySelectorAll('.qopts .opt').forEach((x) => { x.disabled = true; if (+x.dataset.q === q.a) x.classList.add('right'); });
    if (!ok) b.classList.add('wrong');
    const v = $('#quiz .verdict'); v.hidden = false; v.className = 'verdict ' + (ok ? 'v-ok' : 'v-no'); v.innerHTML = ok ? '<b>إجابة صحيحة</b><span>تأكد من طريقتك بالخطوات.</span>' : '<b>إجابة غير صحيحة</b><span>الإجابة الصحيحة معلّمة بالأخضر. تتبّع الخطوات لتعرف أين اختلف حلك.</span>';
    settle(ok);
  };
  const submitQuiz = (form) => {
    if (qz.picked === qz.i) return; const q = qz.items[qz.i], r = App.gradeForm(form, q.f); if (r === 'wait') return;
    form.querySelectorAll('input,button').forEach((x) => (x.disabled = true)); form.classList.add('locked');
    if (r === 'no') form.querySelector('.verdict span').textContent = 'أظهر الخطوات والجواب النهائي أسفل السؤال، وقارن حلك بها.';
    settle(r === 'ok');
  };
  const testPage = (c, t) => {
    main.innerHTML = `<header class="lh flat"><div><h1>${t.title}</h1><p>${NAMES[c.id]}: ${c.title}. ${App.qn(t.items.length)} من ص ${t.pages} في الكتاب، والنجاح من 70%.</p></div></header><div id="quiz"></div>`;
    startQuiz({ items: t.items, key: (k) => `${t.id}|c${c.id}|${k}`, done: (sc) => { const k = `${c.id}/${t.id}`; tests()[k] = Math.max(tests()[k] || 0, sc); }, next: () => [`#/c${c.id}`, 'عودة إلى الفصل'] });
  };

  /* ---------- دفتر الأخطاء ---------- */
  const addMiss = (k) => { miss()[k] = 1; save(); };
  const find = (key) => { const [k, id, i] = key.split('|'); if (k === 'exam') { const [g, s] = i.split('~').map(Number), G = App.gens[id] && App.gens[id][g]; return G && [{ title: G.t, ...G.make(M.rng(s)) }, `من اختبار شامل، الدرس <bdi dir="ltr">${id}</bdi>`]; } if (id[0] === 'c') { const t = App.testsOf(id.slice(1)).find((x) => x.id === k); return t && [t.items[i], `${t.title}، ${NAMES[id.slice(1)]}`]; } const l = lessonOf(id); return l && l[k] && [l[k][i], `الدرس <bdi dir="ltr">${id}</bdi>`]; };
  const mistakes = () => {
    const A = Object.keys(miss()).map((k) => [k, find(k)]).filter(([k, f]) => (f && f[0]) || (delete miss()[k], false));
    main.innerHTML = `<header class="lh flat"><div><h1>دفتر الأخطاء</h1><p>كل سؤال أخطأت فيه يُحفظ هنا. حلّه مرة أخرى حلًا صحيحًا ليُحذف من الدفتر.</p></div></header>` + (A.length ? A.map(([k, [q, w]]) => `<p class="from">${w}</p>` + App.renderProblem({ ...q, title: q.title, a: ansText(q), f: asFields(q) }, { key: k, onRight: () => { delete miss()[k]; save(); } })).join('') : `<div class="none"><p>لا توجد أخطاء محفوظة. ابدأ باختبار أي درس، وما تخطئ فيه سيظهر هنا.</p><a class="btn next" href="#/">اختر فصلًا</a></div>`);
    main.querySelectorAll('.problem').forEach((e) => App.paintControls(e.id));
  };

  /* ---------- مولّد المسائل ---------- */
  let genI = 0;
  const newGen = (l) => {
    const p = App.gens[l.id][genI].make(M.rng(Math.floor(Math.random() * 2 ** 31)));
    $('#gslot').innerHTML = App.renderProblem({ title: App.gens[l.id][genI].t, ...p }, { onRight: (clean) => { if (clean) { rec(l.id).gen = (rec(l.id).gen || 0) + 1; save(); count(l); } } });
    App.paintControls($('#gslot .problem').id); count(l);
  };
  const count = (l) => ($('#gcount').textContent = `إجاباتك الصحيحة دون كشف الخطوات: ${rec(l.id).gen || 0}`);

  document.addEventListener('submit', (e) => { const f = e.target.closest('.quizq > .fields'); if (f) submitQuiz(f); });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return; const l = cur.l;
    if (b.id === 'theme') { const d = document.documentElement, n = d.dataset.theme === 'dark' ? 'light' : 'dark'; d.dataset.theme = n; try { localStorage.setItem('math-study.theme', n); } catch { /* لا شيء */ } paintTheme(); }
    if (b.id === 'gotit') { rec(l.id).concepts = 1; save(); location.hash = `#/${l.id}/examples`; }
    if (b.dataset.rule) { $('#ruleBody').innerHTML = conceptHTML(cIndex[b.dataset.rule]).replace(/ id="c-[^"]+"/, ''); $('#rule').showModal(); }
    if (b.id === 'ruleClose') $('#rule').close();
    if (b.id === 'print') window.print();
    if (b.dataset.q) pickQuiz(b);
    if (b.id === 'qnext') { qz.i++; drawQuiz(); $('#quiz').scrollIntoView({ block: 'start' }); }
    if (b.id === 'again') startQuiz(qz);
    if (b.dataset.gen) { genI = +b.dataset.gen; document.querySelectorAll('[data-gen]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); newGen(l); }
    if (b.id === 'newq') newGen(l);
    if (b.id === 'wipe' && confirm('سيُمسح تقدّمك في كل الفصول. هل تريد المتابعة؟')) { db = {}; save(); route(); }
  });
  $('#rule').addEventListener('click', (e) => { if (e.target.id === 'rule') e.target.close(); });
  const paintTheme = () => ($('#theme').textContent = document.documentElement.dataset.theme === 'dark' ? 'الوضع النهاري' : 'الوضع الليلي');

  /* ---------- التوجيه ----------
     #/ الغلاف   #/c2 الفصل   #/c2/mid اختبار   #/c2/sheet ملخص   #/2-1/quiz درس   #/mistakes   #/exam/2-3 اختبار شامل */
  const route = () => {
    const [, id = '', s] = location.hash.split('/'), l = lessonOf(id), c = l ? chapterOf(l.chapter) : id[0] === 'c' ? chapterOf(id.slice(1)) : null, t = c && !l && App.testsOf(c.id).find((x) => x.id === s);
    const hue = l ? `var(--${l.hue})` : c ? `var(--ch${c.id}t)` : ''; if (hue) document.documentElement.style.setProperty('--hue', hue); else document.documentElement.style.removeProperty('--hue');
    App.graphs = {}; let title = 'مذاكرة رياضيات 2-1';
    if (l) { const v = views[s] ? s : 'concepts'; cur = { c, l, view: 'lesson' }; lesson(l, v); title = l.title; }
    else if (t) { cur = { c, view: 'test' }; testPage(c, t); title = `${t.title}، ${NAMES[c.id]}`; } else if (c && s === 'sheet') { cur = { c, view: 'sheet' }; sheet(c); title = 'ملخص القوانين'; }
    else if (c) { cur = { c, view: 'chapter' }; chapter(c); title = c.title; } else if (id === 'exam') { cur = { view: 'exam' }; App.Exam.view(s); title = 'اختبار شامل'; } else if (id === 'mistakes') { cur = { view: 'miss' }; mistakes(); title = 'دفتر الأخطاء'; } else { cur = { view: 'cover' }; cover(); }
    document.body.dataset.view = cur.view; document.title = title; save(); scrollTo(0, 0);
    const on = $('.stop.on'); if (on) rail.scrollLeft += on.getBoundingClientRect().left - rail.getBoundingClientRect().left - rail.clientWidth / 2 + on.clientWidth / 2;
  };
  App.Exam.mount({ main, PASS, db: () => db, save, miss: (k) => { miss()[k] = 1; }, go: (h) => { if (location.hash === h) route(); else location.hash = h; } });
  addEventListener('hashchange', route); paintTheme(); route();
})();
