/* عرض المسائل: نص غني مع معادلات، خطوات متدرجة، حقول إجابة، وتصحيح دون كشف الجواب. */
(function (g) {
  const App = g.App, M = App.M;
  const KX = { throwOnError: false, strict: false, macros: { '\\h': '\\textcolor{magenta}{#1}', '\\R': '\\mathbb{R}' } };
  App.katexOptions = KX;
  // لون التعويض يُستبدل بمتغير CSS ليتبع الوضع الليلي
  const tex = (s, block) => g.katex.renderToString(block ? s : s.replace(/\),\(/g, '),\\allowbreak('), { ...KX, displayMode: !!block }).replace(/color:magenta/g, 'color:var(--hl)');
  /** $..$ معادلة ضمن السطر، $$..$$ معادلة مستقلة، **..** بارز، سطر جديد = <br> */
  const rich = (s) => String(s ?? '').trim().split(/(\$\$[\s\S]+?\$\$|\$[^$]+?\$)/).map((p) =>
    p.startsWith('$$') ? `<span class="eq" dir="ltr">${tex(p.slice(2, -2), true)}</span>`
      : p.startsWith('$') ? `<span class="m" dir="ltr">${tex(p.slice(1, -1))}</span>`
        : p.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n\s*/g, '<br>')).join('');
  App.rich = rich; App.tex = tex;

  const store = new Map(); let n = 0;
  App.problem = (id) => store.get(id);
  const step = (s) => (Array.isArray(s) ? { t: s[0], b: s[1], r: s[2], ...(s[3] || {}) } : s);
  App.stepOf = step;

  /* أنواع الحقول: عدد {a:5 أو '3/4'}، عبارة {type:'expr',a:'(x+2)(x-3)',form}، مجموعة حلول {type:'set',a:[..]}، مصفوفة {type:'matrix',a:[[..]]}، choice، multi */
  const typed = (f) => f.type !== 'choice' && f.type !== 'multi';
  const flat = (f) => (Array.isArray(f.a) ? f.a.flat() : [f.a]).map(String);
  const keysOf = (F) => {
    const t = F.filter(typed).flatMap((f) => flat(f).concat(f.keys || [])).join(' '), k = ['frac'], bare = t.replace(/sqrt|root|abs|frac/g, '');
    if (/\^/.test(t) || F.some((f) => f.type === 'expr' && /[a-z]/i.test(bare))) k.push('sup'); if (/sqrt/.test(t)) k.push('sqrt'); if (/root/.test(t)) k.push('root'); if (/abs/.test(t)) k.push('abs');
    [...new Set(bare.match(/[a-zA-Z]/g) || [])].sort().forEach((c) => k.push(c)); if (/\(/.test(bare)) k.push('(', ')'); k.push('+', '-'); return k;
  };
  /** عنوان ينتهي بعلامة مثل = أو ≥ : الخانة تأتي يمين العلامة كما تُكتب المعادلة */
  const REL = /\$[^$]*(?:=|\\ge|\\le|\\ne|\\pm|\\approx)\s*\$$/;
  const labeled = (f, box) => { const m = f.label && f.label.match(REL); if (!m) return `${f.label ? `<span class="fl">${rich(f.label)}</span>` : ''}${box}`; const t = f.label.slice(0, m.index).trim(); return `${t ? `<span class="fl">${rich(t)}</span>` : ''}<span class="rel" dir="ltr">${rich(m[0])}${box}</span>`; };
  const fieldHTML = (f, i) => {
    const lab = f.label ? `<span class="fl">${rich(f.label)}</span>` : '';
    if (!typed(f)) return `<fieldset class="field ${f.type}" data-f="${i}"><legend>${rich(f.label)}</legend><div class="opts">${f.o.map((o, k) => `<button type="button" class="opt" data-k="${k}" aria-pressed="false">${o.includes('<svg') ? rich0(o) : rich(o)}</button>`).join('')}</div></fieldset>`;
    if (f.type === 'matrix') return `<div class="field math" data-f="${i}">${labeled(f, `<span class="mgrid" dir="ltr" data-c="${f.a[0].length}" style="--c:${f.a[0].length}">${f.a.flat().map((_, k) => App.mathBox(`data-i="${k}"`)).join('')}</span>`)}</div>`;
    if (f.type === 'set') return `<div class="field math" data-f="${i}">${lab}<span class="mset">${f.a.map((_, k) => App.mathBox(`data-i="${k}"`)).join('<em>،</em>')}</span><small>الترتيب غير مهم</small></div>`;
    return `<div class="field math" data-f="${i}">${labeled(f, App.mathBox('data-i="0"'))}${f.unit ? `<span>${f.unit}</span>` : ''}</div>`;
  };
  App.fieldsHTML = (F) => `<form class="fields" novalidate>${F.map(fieldHTML).join('')}${F.some(typed) ? App.keypad(keysOf(F)) : ''}<div class="row"><button class="btn check" type="submit">تحقّق من إجابتي</button></div><div class="verdict" role="status" hidden></div></form>`;
  const rich0 = (o) => o.replace(/\$([^$]+)\$/g, (_, t) => tex(t));

  /**
   * p = { n:'1A', q, src, g, steps:[[عنوان، شرح، معرّف القاعدة، {x:توضيح إضافي, g:رسم}]], a, ag, f:[حقول], extra }
   */
  App.renderProblem = (p, o = {}) => {
    const id = 'p' + ++n;
    store.set(id, { p, o, shown: 0, done: false });
    return `<article class="problem" id="${id}" data-key="${o.key || ''}">
<header class="q"><div class="qmeta">${p.n ? `<b class="qn">${p.n}</b>` : ''}${p.title ? `<h3>${rich(p.title)}</h3>` : ''}<span class="src ${p.src ? 'book' : 'site'}">${p.src ? `من الكتاب، ص ${p.src}` : 'مسألة مولّدة'}</span></div><div class="qt">${rich(p.q)}</div>${p.note ? `<p class="flag"><b>ملاحظة على النص:</b> ${rich(p.note)}</p>` : ''}${p.g ? richGraph(p.g) : ''}</header>
${p.f ? App.fieldsHTML(p.f) : ''}
<ol class="steps"></ol><div class="ans-slot"></div><div class="row ctl"></div></article>`;
  };
  // الرسوم قد تحوي معادلات في مفتاح الألوان
  const richGraph = (h) => h.replace(/\$([^$]+)\$/g, (_, t) => tex(t));
  App.richGraph = richGraph;

  const ruleName = (id) => { const c = App.concept && App.concept(id); return c && c.t; };
  const whyOf = (s) => s.y || (s.r && App.whyOf && App.whyOf(s.r));
  const stepHTML = (s, i) => {
    s = step(s); const rn = s.r && ruleName(s.r);
    return `<li class="step c${i % 5}"><span class="sno">${i + 1}</span><div><h4>${rich(s.t)}${s.x ? '<span class="tag extra">توضيح إضافي</span>' : ''}</h4><div class="sb">${rich(s.b)}</div>${s.g ? richGraph(s.g) : ''}${rn || whyOf(s) ? `<div class="sfoot">${rn ? `<button type="button" class="rule-chip" data-rule="${s.r}">القاعدة: ${rich(rn)}</button>` : ''}${whyOf(s) ? '<button type="button" class="why-chip" aria-expanded="false">ليش؟</button>' : ''}</div>` : ''}${whyOf(s) ? `<div class="why" hidden>${rich(whyOf(s))}</div>` : ''}</div></li>`;
  };
  App.paintControls = (id) => {
    const el = document.getElementById(id), st = store.get(id); if (!el || !st) return;
    const T = st.p.steps.length, c = el.querySelector('.ctl');
    if (st.done) c.innerHTML = `<button class="btn ghost" data-act="reset">إخفاء الحل والمحاولة من جديد</button>`;
    else if (st.shown >= T) c.innerHTML = `<button class="btn result" data-act="answer">إظهار الجواب النهائي</button>`;
    else c.innerHTML = `<button class="btn next" data-act="next">إظهار الخطوة التالية <span class="cnt">${st.shown + 1} من ${T}</span></button><button class="btn ghost" data-act="all">إظهار الحل كاملًا</button>`;
  };
  const act = (id, a) => {
    const el = document.getElementById(id), st = store.get(id), ol = el.querySelector('.steps');
    const add = () => { ol.insertAdjacentHTML('beforeend', stepHTML(st.p.steps[st.shown], st.shown)); st.shown++; };
    const ans = () => {
      st.done = true;
      el.querySelector('.ans-slot').innerHTML = `<div class="answer"><b>الجواب النهائي</b><div>${rich(st.p.a)}</div>${st.p.ag ? richGraph(st.p.ag) : ''}</div>${st.p.extra ? `<div class="extra-box"><b>توضيح إضافي</b> ${rich(st.p.extra)}</div>` : ''}`;
      if (st.o.onDone) st.o.onDone(el.dataset.key);
    };
    if (a === 'next') add();
    if (a === 'all') { while (st.shown < st.p.steps.length) add(); ans(); }
    if (a === 'answer') ans();
    if (a === 'reset') { st.shown = 0; st.done = false; ol.innerHTML = ''; el.querySelector('.ans-slot').innerHTML = ''; }
    App.paintControls(id);
    if (a === 'next' || a === 'answer') (a === 'next' ? ol.lastElementChild : el.querySelector('.answer')).scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  };

  /** true صحيح، false خطأ، null فارغ، undefined غير مفهوم، 'form' القيمة صحيحة لكن الصورة غير مبسطة */
  const X = App.X;
  const one = (v, a, form, pos) => {
    if (v == null || String(v).trim() === '') return null;
    let S; try { S = X.parse(String(v)); } catch { return undefined; }
    const A = X.parse(String(a)), num = !X.vars(A).size, sv = [...X.vars(S)], av = X.vars(A);
    if (sv.some((c) => !av.has(c)) && num) return undefined;
    if (!X.same(A, S, pos)) { if (num && !/sqrt|root|i/.test(String(a))) { const p = X.ev(S, {}), q = X.ev(A, {}); if (Math.abs(p[1]) < 1e-9 && Math.abs(p[0] - q[0]) < 1.001e-3 && !Number.isInteger(q[0]) && X.plain(S)) return true; } return false; }
    if (num && X.plain(A)) return X.plain(S) ? true : 'form';
    return X.tidy(S, A, form) ? true : 'form';
  };
  App.grade = (f, v) => {
    if (f.type === 'choice') return v == null ? null : v === f.a;
    if (f.type === 'multi') return !v || !v.length ? null : v.slice().sort().join() === f.a.slice().sort().join();
    if (f.type === 'matrix' || f.type === 'set') {
      const vs = [].concat(v).flat(); let A = f.a.flat(), res;
      if (f.type === 'set') { const left = A.slice(); res = vs.map((x) => { let st = one(x, left[0] ?? A[0], f.form); if (st == null) return st; for (let k = 0; k < left.length; k++) { const r = one(x, left[k], f.form); if (r === true || r === 'form') { left.splice(k, 1); return r; } } return false; }); } else res = vs.map((x, k) => one(x, A[k], f.form));
      const all = res.some((r) => r === null) ? null : res.some((r) => r === undefined) ? undefined : res.some((r) => r === false) ? false : res.some((r) => r === 'form') ? 'form' : true;
      App.lastCells = res; return all;
    }
    App.lastCells = null; const z = one(v, f.a, f.form, f.pos);
    // مسائل التقريب: يُقبل كل عدد ضمن هامش التقريب
    if (z === false && f.tol) { try { const S = X.parse(String(v)), p = X.ev(S, {}); if (X.plain(S) && Math.abs(p[0] - App.Q.num(f.a)) <= f.tol) return true; } catch { return undefined; } }
    return z;
  };
  /** يصحح نموذجًا كاملًا ويلوّن الخانات ويكتب الحكم. يعيد: ok | no | wait */
  App.gradeForm = (form, F) => {
    const S = F.map((f, i) => {
      const fe = form.querySelector(`[data-f="${i}"]`); let r;
      if (!typed(f)) { const v = [...fe.querySelectorAll('.opt[aria-pressed=true]')].map((b) => +b.dataset.k); r = App.grade(f, f.type === 'choice' ? v[0] : v); } else {
        const B = [...fe.querySelectorAll('.mbox')], v = B.map(App.mathValue); r = App.grade(f, f.type ? (f.type === 'expr' ? v[0] : v) : v[0]);
        const cells = App.lastCells || [r]; B.forEach((b, k) => { b.classList.toggle('right', cells[k] === true); b.classList.toggle('wrong', cells[k] === false || cells[k] === undefined); b.classList.toggle('almost', cells[k] === 'form'); });
      }
      fe.classList.toggle('right', r === true); fe.classList.toggle('wrong', r === false); return r;
    });
    const out = form.querySelector('.verdict'), say = (k, t, d) => { out.hidden = false; out.className = 'verdict ' + k; out.innerHTML = `<b>${t}</b><span>${d}</span>`; };
    if (S.includes(null)) { say('v-wait', 'بقيت خانة فارغة', 'أكمل كل الخانات ثم اضغط تحقّق.'); return 'wait'; }
    if (S.includes(undefined)) { say('v-wait', 'لم أفهم ما في الخانة الحمراء', 'اكتب عددًا أو كسرًا أو عبارة بالرموز الظاهرة في اللوحة.'); return 'wait'; }
    if (S.includes(false)) { const k = S.filter((x) => x === false).length; say('v-no', 'الإجابة غير صحيحة بعد', S.length > 1 ? `راجع ${k === 1 ? 'الخانة المعلّمة' : 'الخانات المعلّمة'} بالأحمر.` : 'راجع حسابك، أو أظهر الخطوة التالية.'); return 'no'; }
    if (S.includes('form')) { say('v-wait', 'القيمة صحيحة، لكنها ليست في أبسط صورة', F.some((f) => f.form === 'factored') ? 'المطلوب أن تكتبها حاصل ضرب عوامل.' : 'أكمل الحساب والتبسيط ثم تحقّق مرة أخرى.'); return 'wait'; }
    say('v-ok', 'إجابة صحيحة', 'قارن طريقتك بالخطوات.'); return 'ok';
  };
  const check = (id) => {
    const el = document.getElementById(id), st = store.get(id), r = App.gradeForm(el.querySelector('.fields'), st.p.f);
    if (r === 'ok' && !st.scored) { st.scored = true; if (st.o.onRight) st.o.onRight(st.shown === 0 && !st.done, el.dataset.key); }
    if (r === 'no' && st.o.onWrong) st.o.onWrong(el.dataset.key);
  };

  document.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const pr = b.closest('.problem');
    if (b.classList.contains('why-chip')) { const w = b.closest('.step').querySelector('.why'); w.hidden = !w.hidden; b.setAttribute('aria-expanded', String(!w.hidden)); return; }
    if (pr && b.dataset.act) act(pr.id, b.dataset.act);
    if (b.classList.contains('opt') && b.closest('.fields')) {
      const f = b.closest('.field'), on = b.getAttribute('aria-pressed') === 'true';
      if (f.classList.contains('choice')) f.querySelectorAll('.opt').forEach((x) => x.setAttribute('aria-pressed', 'false'));
      b.setAttribute('aria-pressed', String(!on)); f.classList.remove('right', 'wrong'); const vd = b.closest('.fields').querySelector('.verdict'); if (vd) vd.hidden = true;
    }
  });
  document.addEventListener('mathchange', (e) => { e.target.classList.remove('right', 'wrong', 'almost'); e.target.closest('.field').classList.remove('right', 'wrong'); const v = e.target.closest('.fields').querySelector('.verdict'); if (v) v.hidden = true; });
  document.addEventListener('submit', (e) => { if (e.target.matches('.fields')) e.preventDefault(); const p = e.target.closest('.problem'); if (p) check(p.id); });

  // اختبار نقطة على الرسم
  document.addEventListener('click', (e) => {
    const svg = e.target.closest('svg.probe'); if (!svg || svg.closest('button')) return;
    const d = App.graphs[svg.id], r = svg.getBoundingClientRect(), k = d.S / r.width, W = d.w, I = d.S - 2 * d.P;
    const sn = (v, s) => M.round(Math.round(v / (s / 2)) * (s / 2), 4) + 0;
    const cl = (v, a, b) => Math.min(b, Math.max(a, v));
    const x = sn(cl(W[0] + (((e.clientX - r.left) * k - d.P) / I) * (W[1] - W[0]), W[0], W[1]), d.sx), y = sn(cl(W[3] - (((e.clientY - r.top) * k - d.P) / I) * (W[3] - W[2]), W[2], W[3]), d.sy);
    const res = d.cons.map((q) => M.sat(q, x, y)), all = res.every(Boolean);
    const cx = d.P + ((x - W[0]) / (W[1] - W[0])) * I, cy = d.P + ((W[3] - y) / (W[3] - W[2])) * I;
    svg.querySelector('.probe-pt').innerHTML = `<circle cx="${cx}" cy="${cy}" r="7" class="${all ? 'in' : 'out'}"/>`;
    const msg = svg.closest('.plot').querySelector('.probe-msg');
    msg.className = 'probe-msg ' + (all ? 'in' : 'out');
    msg.innerHTML = `<span dir="ltr">(${x}, ${y})</span> ${all ? 'تقع في منطقة الحل.' : 'ليست في منطقة الحل.'} ` + d.cons.map((q, i) => `<span class="chk ${res[i] ? 'y' : 'n'}">${res[i] ? '✓' : '✗'} ${tex((typeof q === 'string' ? M.ineq(q) : q).tex)}</span>`).join(' ');
  });
})(typeof window !== 'undefined' ? window : globalThis);
