/* تحقق مستقل: node tests/verify.mjs [فصل] [عدد البذور]
   دون رقم فصل تعمل الفصول الأربعة في الوقت نفسه.
   1) كل معادلة تُعرض دون خطأ  2) كل قاعدة وكل «ليش؟» موجودة  3) أجوبة الكتاب محسوبة من جديد بحاسبة أخرى (evaluate.mjs)
   4) كل مساواة عددية مكتوبة في الشرح صحيحة  5) مئات المسائل من كل مولّد تُحل بطريقة مختلفة وتُقارن */
import { spawn } from 'child_process'; import { fileURLToPath } from 'url';
if (!process.argv[2]) { const all = await Promise.all([1, 2, 3, 4].map((c) => new Promise((done) => { let t = ''; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), c]); p.stdout.on('data', (d) => (t += d)); p.stderr.on('data', (d) => (t += d)); p.on('close', (k) => { console.log(t.trim() + '\n'); done(k); }); }))); process.exit(all.some(Boolean) ? 1 : 0); }
import { calc, equal, eqz, residual, zeros, numeric, names } from './evaluate.mjs';
import { load } from './load.mjs';
const CH = +process.argv[2], App = load(), K = globalThis.katex; let bad = 0, n = 0;
const fail = (w, m) => { if (bad++ < 40) console.log('✗', w, m); }, ok = (c, w, m = '') => { n++; if (!c) fail(w, m); };
const near = (a, b) => Math.abs(a - b) < 1e-6;
const macros = App.katexOptions.macros;
/* مساواة عددية متتالية: كل طرفين عدديين بينهما = يجب أن يتساويا */
let numbers = 0; const chainCheck = (t, w) => { for (const part of t.split(/\\Rightarrow|\\to|\\quad|\\qquad|\\;|\\text\{[^}]*\}|\\\\|&|\\begin\{[^}]*\}|\\end\{[^}]*\}/)) { const L = part.split('='); for (let i = 1; i < L.length; i++) { const a = numeric(L[i - 1]), b = numeric(L[i]); if (a === null || b === null) continue; let x, y; try { x = calc(a); y = calc(b); } catch { continue; } numbers++; if (!eqz(x, y, 6e-4)) fail(w, 'مساواة خاطئة: ' + part); } } };
const scan = (s, w) => { // النص الغني والرسوم
  if (s == null) return; if (/undefined|NaN|Infinity|\[object/.test(s)) fail(w, 'قيمة غير صالحة: ' + s.match(/.{0,40}(undefined|NaN|Infinity|\[object).{0,20}/)[0]);
  const parts = String(s).split(/(\$\$[\s\S]+?\$\$|\$[^$]+?\$)/); parts.forEach((p, i) => { if (i % 2) { try { n++; K.renderToString(p.replace(/^\$+|\$+$/g, ''), { throwOnError: true, strict: false, macros: { ...macros } }); if (/[\u0600-\u06ff]/.test(p)) fail(w, 'عربية داخل معادلة ' + p); if (/\+-|--|\+\+/.test(p)) fail(w, 'إشارتان متتاليتان ' + p); chainCheck(p.replace(/^\$+|\$+$/g, ''), w); } catch (e) { fail(w, e.message); } } else if (p.replace(/<[^>]+>/g, '').includes('$')) fail(w, 'علامة $ زائدة: ' + p.slice(0, 80)); });
};
const ids = App.lessons.flatMap((l) => l.concepts.map((c) => c.id)), concepts = new Set(ids); ok(ids.length === concepts.size, 'القواعد', 'معرّف مكرر');
const val = (f) => (f.type === 'set' || f.type === 'matrix' ? f.a.flat().map(String) : String(f.a));
/* بيانات التحقق المرفقة بالمسائل */
const S = (f) => f.a.map((z) => calc(z)), distinct = (L) => L.every((z, i) => L.every((q, j) => i === j || !eqz(z, q)));
const F0 = (p) => p.f[0], inv = (o) => ({ '<': '>', '>': '<', '<=': '>=', '>=': '<=' }[o]);
const cmpOp = (x, op, y) => (op === '<' ? x < y - 1e-12 : op === '>' ? x > y + 1e-12 : op === '<=' ? x <= y + 1e-9 : x >= y - 1e-9);
const book = (p, w) => {
  const f = p.f || [], q = (s) => calc(s)[0]; let t;
  if (p.lp) checkLP(p.lp.list, p.lp.f, App.B.optimize(p.lp.list, p.lp.f), w);
  if (p.chk) { const pos = f.some((x) => x.pos) || /\/\d|\^\(|root|sqrt/.test(p.chk) && names(p.chk).length && !/abs/.test([p.chk, F0(p) && F0(p).a, ...(p.eqs || [])].join()); (p.eqs || []).forEach((e) => ok(equal(p.chk, e, pos), w, 'خطوة لا تكافئ العبارة: ' + e)); const e = f.find((x) => x.type === 'expr'); if (e) ok(equal(p.chk, e.a, pos), w, `${p.chk} مقابل ${e.a}`); }
  if (p.eqn) { const v = names(p.eqn)[0], X = f[0].type === 'set' ? S(f[0]) : [calc(f[0].a)]; X.forEach((z) => ok(residual(p.eqn, { [v]: z }) < 1e-6, w, 'لا يحقق المعادلة ' + z)); ok(distinct(X), w, 'حلول مكررة'); if (!/[()=]/.test(p.eqn) && f.length < 2 && f[0].type === 'set') { const d = Math.max(...[...p.eqn.matchAll(/[a-z](?:\^(\d+))?/g)].map((m) => +(m[1] || 1))); ok(X.length === d, w, 'عدد الحلول ' + X.length); } }
  if (p.dv) { const v = names(p.dv.join('+'))[0], rem = f.find((x) => x.label === 'الباقي'), quo = f.find((x) => x.type === 'expr'); if (quo) for (const x of [0.7, 2.3, -1.9]) { const V = { [v]: x }, a = calc(p.dv[0], V)[0], b = calc(p.dv[1], V)[0]; ok(near(a / 100, (b * calc(quo.a, V)[0] + (rem ? calc(rem.a, V)[0] : 0)) / 100), w, 'القسمة'); } }
  if (p.cmp) { const v = names(p.cmp.map((c) => c[2]).join('+'))[0] || 'x'; for (const x of [0.7, -1.3, 2.1]) { const T = p.cmp.reduce((s, [k, A, B]) => s + k * calc(A, { x: calc(B, { [v]: x })[0] })[0], 0); ok(Math.abs(T - calc(f[0].a, { [v]: x })[0]) < 1e-6 * (1 + Math.abs(T)), w, 'تركيب'); } }
  if (p.root && f[0].type === 'expr') p.root.forEach((z) => ok(residual(f[0].a, { x: calc(typeof z === 'object' ? `${z.n}/${z.d}` : z) }) < 1e-9, w, 'الجذر'));
  if (p.ev && f.length === 1) ok(near(calc(p.ev[0], { x: q(p.ev[1]) })[0], q(f[0].a)), w, 'قيمة الدالة');
  if (p.sg) { const Z = zeros(p.sg), R = Z.filter((z) => Math.abs(z[1]) < 1e-4), P = R.filter((z) => z[0] > 1e-6).length, N = R.filter((z) => z[0] < -1e-6).length, I = Z.length - R.length, L = f.map((x) => x.a.map(Number)); ok(L[0].includes(P) && L[1].includes(N) && L[2].includes(I), w, `ديكارت ${P} ${N} ${I}`); }
  if (p.zs) { const Z = p.zs.map((z) => [].concat(z, 0).slice(0, 2)); Z.forEach((z) => { ok(residual(f[0].a, { x: z }) < 1e-9, w, 'ليس صفرًا ' + z); }); ok(p.poly.length - 1 === p.zs.reduce((s, z) => s + (Array.isArray(z) ? 2 : 1), 0), w, 'الدرجة'); }
  if (p.fg) p.ks.forEach((k) => { const lab = { '+': '(f+g)', '-': '(f-g)', '*': 'cdot', '/': 'frac fg' }[k], e = f.find((x) => x.type === 'expr' && x.label.includes(lab)); ok(e && equal(`(${p.fg[0]})${k}(${p.fg[1]})`, e.a), w, 'عملية ' + k); if (k === '/') { const x = f.find((z) => /ne|المستثناة/.test(z.label)); [].concat(x.a).forEach((z) => ok(Math.abs(calc(p.fg[1], { x: q(z) })[0]) < 1e-9, w, 'مستثناة')); } });
  if (p.cp) p.cp[2].forEach((k, i) => { const [A, B] = k === 'fg' ? p.cp : [p.cp[1], p.cp[0]]; for (const x of [0.7, -1.3, 2.1]) ok(near(calc(A, { x: calc(B, { x })[0] })[0] / 50, calc(f[i].a, { x })[0] / 50), w, 'تركيب ' + k); });
  const pairs = (fd) => fd.a.map((i) => fd.o[i].replace(/\$/g, '')).filter((s) => s[0] === '(').sort().join();
  if (p.st) { const go = (M, N) => N.filter(([, y]) => M.some((m) => m[0] === y)).map(([x, y]) => `(${x},${M.find((m) => m[0] === y)[1]})`).sort().join(); ok(pairs(f[0]) === [...new Set(go(p.st[0], p.st[1]).split(/,(?=\()/))].join(), w, 'f∘g'); ok(pairs(f[1]) === [...new Set(go(p.st[1], p.st[0]).split(/,(?=\()/))].join(), w, 'g∘f'); }
  if (p.rs) ok(pairs(f[0]) === p.rs.map(([a, b]) => `(${b},${a})`).sort().join(), w, 'العلاقة العكسية');
  if (p.iv) { const v = names(p.iv[0])[0]; for (const x of [0.7, -1.3, 5]) ok(near(calc(p.iv[1], { [names(p.iv[1])[0]]: calc(p.iv[0], { [v]: x })[0] })[0], x), w, 'المعكوس'); }
  if (p.rf || p.ri) { const [k, a, b, c] = (p.rf || p.ri.slice(1)).map(q), F = (x) => k * Math.sqrt(a * x + b) + c, x0 = q(f[0].a); ok(near(F(x0), c) && Number.isNaN(F(x0 - 0.01)) && F(x0 + 3) !== c, w, 'المجال'); if (p.rf) ok(near(q(f[2].a), c) && (f[1].a === 0) === F(x0 + 3) > c, w, 'المدى'); else ok((f[1].a === 1) === (p.ri[0].length === 1) && (f[2].a === 0) === (p.ri[0][0] === '>'), w, 'المتباينة'); }
  if (p.re) { const { n, k, a, b, c, d } = Object.fromEntries(Object.entries(p.re).map(([m, z]) => [m, typeof z === 'object' ? z.n / z.d : q(z)])), x = q(f[0].a), R = calc(`root(${n},${a * x + b})`); t = eqz([k * R[0] + c, k * R[1]], [d, 0]); ok(f[1] ? t === (f[1].a === 0) : t, w, 'معادلة جذرية'); if (!t) for (let z = -300; z < 300; z += 0.25) if (a * z + b >= 0) ok(Math.abs(k * (a * z + b) ** (1 / n) + c - d) > 1e-9, w, 'يوجد حل ' + z); }
  if (p.r2) { const { p: A, c, s, q: B } = p.r2, x = q(f[0].a); t = x + A >= 0 && x + B >= 0 && near(Math.sqrt(x + A), c + s * Math.sqrt(x + B)); ok(t === (f[1].a === 0), w, 'جذران'); }
  if (p.rb) { const { a, b, c, d } = p.rb, x = q(f[0].a); t = a * x + b >= -1e-9; ok(near(a * x + b, c * x + d) && t === (f[1].a === 0), w, 'جذران متساويان'); }
  if (p.ri2) { const g = Object.fromEntries(Object.entries(p.ri2).map(([m, z]) => [m, m === 'op' ? z : typeof z === 'object' ? z.n / z.d : q(z)])), [lo, hi, li, hi2] = p.sol, n1 = (z) => (z == null ? z : z.n / z.d); let good = true; for (let j = -400; j <= 400; j++) for (const x of [j / 4, j / 7]) { const u = g.a * x + g.b, truth = u >= -1e-12 && cmpOp(g.c + g.k * Math.sqrt(Math.max(0, u)), g.op, g.d), L = n1(lo), H = n1(hi), said = p.sol.length > 0 && (L == null || (li ? x >= L - 1e-12 : x > L + 1e-12)) && (H == null || (hi2 ? x <= H + 1e-12 : x < H - 1e-12)); if (truth !== said) good = false; } ok(good, w, 'متباينة جذرية'); const N = f.filter((x) => !x.type).map((x) => q(x.a)); ok([lo, hi].filter((z) => z != null).every((z, i) => near(n1(z), N[i])), w, 'حدود الفترة'); }
  if (p.pr) { const X = new Set(p.pr.map((z) => z[0])), Y = new Set(p.pr.map((z) => z[1])), P = new Set(p.pr.map(String)); ok(f[0].a.length === X.size && f[0].a.every((z) => X.has(+z)) && f[1].a.length === Y.size && f[1].a.every((z) => Y.has(+z)) && f[2].a === (X.size < P.size ? 0 : Y.size < P.size ? 1 : 2), w, 'علاقة'); }
  if (p.sy) p.sy[1].forEach(([x, y], i) => ok(p.sy[0].every((s) => { const [, l, o, r2] = s.match(/^(.+?)([<>]=?)(.+)$/); return cmpOp(calc(l, { x, y })[0], o, calc(r2, { x, y })[0]); }) === f[0].a.includes(i), w, 'نقطة النظام'));
  if (p.ln) { const [, l, o, r2] = String(p.ln[0]).replace(/\|([^|]+)\|/g, 'abs($1)').match(/^(.+?)([<>]=?)(.+)$/); ok((f[0].a === 1) === (o.length === 1) && (f[1].a === 0) === cmpOp(calc(l, { x: 0, y: 0 })[0], o, calc(r2, { x: 0, y: 0 })[0]), w, 'متباينة'); }
};
const problem = (p, w) => {
  [p.q, p.title, p.a, p.extra, p.note, p.g, p.ag].forEach((s) => scan(s, w)); ok(p.steps.length > 0, w, 'بلا خطوات'); ok(p.a, w, 'بلا جواب');
  p.steps.map(App.stepOf).forEach((s) => { scan(s.t, w); scan(s.b, w); scan(s.g, w); ok(s.b !== undefined, w, 'خطوة بلا شرح'); if (s.r) ok(concepts.has(s.r), w, 'قاعدة مفقودة ' + s.r); });
  (p.f || []).forEach((f) => { scan(f.label, w); (f.o || []).forEach((o) => scan(o, w)); if (f.type === 'choice' || f.type === 'multi') { ok([].concat(f.a).every((i) => i >= 0 && i < f.o.length) && new Set(f.o).size === f.o.length, w, 'خيارات'); return; } ok(App.grade(f, val(f)) === true, w, 'المصحح يرفض الجواب الصحيح ' + val(f)); if (!f.type) { ok(isFinite(calc(f.a)[0]), w, 'جواب غير عددي'); ok(App.grade(f, String(calc(f.a)[0] + 1 + (f.tol || 0))) === false, w, 'المصحح يقبل جوابًا خاطئًا'); } if (f.type === 'expr') ok(App.grade(f, '(' + f.a + ')+1') !== true, w, 'المصحح يقبل جوابًا خاطئًا'); });
  book(p, w);
};
/* محسّن مستقل: تعداد كثيف على المضلع المقصوص (لا يستعمل corners) */
const box = (L, [p, q], z) => { const P = App.M.region(L, [-z, z, -z, z]).flat(); const v = P.map(([x, y]) => p * x + q * y); return [Math.max(...v), Math.min(...v)]; };
const checkLP = (L, f, R, w) => { const s = box(L, f, 5000), b = box(L, f, 9000), mx = near(s[0], b[0]) ? s[0] : null, mn = near(s[1], b[1]) ? s[1] : null; ok(R.max === null ? mx === null : mx !== null && near(mx, R.max), w, `عظمى ${R.max} مقابل ${mx}`); ok(R.min === null ? mn === null : mn !== null && near(mn, R.min), w, `صغرى ${R.min} مقابل ${mn}`); };

const LS = App.lessons.filter((l) => l.chapter === CH), [P0, P1] = { 1: [12, 59], 2: [60, 107], 3: [108, 177], 4: [178, 232] }[CH];
const quizItem = (q, w) => { if (q.o) { problem({ ...q, a: q.o[q.a] }, w); q.o.forEach((o) => scan(o, w)); ok(q.o.length >= 2 && new Set(q.o).size === q.o.length && q.a in q.o, w, 'خيارات'); } else { problem(q, w); ok(q.f && q.f.length, w, 'بلا حقل إجابة'); } ok(q.src >= P0 && q.src <= P1 && q.n, w, 'سؤال بلا رقم أو صفحة من الكتاب'); };
for (const l of LS) {
  l.concepts.forEach((c) => { [c.t, c.b, c.x, c.html, App.whys[c.id], c.w].forEach((s) => scan(s, l.id + ' ' + c.id)); ok(App.whys[c.id] || c.w, l.id + ' ' + c.id, 'بلا «ليش؟»'); });
  for (const k of ['examples', 'check', 'confirm']) l[k].forEach((p) => { const w = `${l.id} ${k} ${p.n}`; problem(p, w); ok(p.src >= P0 && p.src <= P1, w, 'رقم صفحة'); });
  l.quiz.forEach((q) => quizItem(q, `${l.id} quiz ${q.n}`));
}
const TS = App.testsOf(CH); ok(TS.length === 3, 'اختبارات الفصل'); TS.forEach((t) => t.items.forEach((q, i) => { quizItem(q, `${t.id} ${q.n}`); ok(+q.n === i + 1 || CH > 1 && parseInt(q.n) === i + 1, `${t.id} ${q.n}`, 'ترتيب'); ok(q.l === undefined || App.lessons.some((l) => l.id === q.l), `${t.id} ${q.n}`, 'رابط الدرس ' + q.l); }));

const E = (t, vars) => Function(...Object.keys(vars), 'return ' + t)(...Object.values(vars));
if (CH === 1) {
/* أجوبة الكتاب المكتوبة يدويًا: تُعاد الحسابات هنا من نص السؤال */
const same = (w, a, b, names) => { for (let i = 0; i < 6; i++) { const v = Object.fromEntries(names.map((x, j) => [x, (i + 1) * 1.7 - j * 2.3 + i * j])); ok(near(E(a, v), E(b, v)), w); } };
[['ex5', '3*(2*q+r)+5*(4*q-7*r)', '26*q-32*r', 'qr'], ['5', '3*(4*x-2*y)-2*(3*x+y)', '6*x-8*y', 'xy'], ['14', '5*(3*x+6*y)+4*(2*x-9*y)', '23*x-6*y', 'xy'], ['15', '6*(6*a+5*b)-3*(4*a+7*b)', '24*a+9*b', 'ab'], ['16', '-4*(6*c-3*d)-5*(-2*c-4*d)', '-14*c+32*d', 'cd'], ['17', '-5*(8*x-2*y)-4*(-6*x-3*y)', '-16*x+22*y', 'xy'], ['q58', '2*(x-y)-3*(y-2*x)', '8*x-5*y', 'xy'], ['mid8', '2/3*(4*m-5*n)+1/5*(2*m+n)', '46/15*m-47/15*n', 'mn'], ['4B', '0.5*(4*a)**2-5*(4*a)+3.5', '8*a*a-20*a+3.5', 'a'], ['ex4b', '2*(2*y)**2-8', '8*y*y-8', 'y']].forEach(([w, a, b, v]) => same('1-1/1-2 ' + w, a, b, [...v]));
[['0.06*2550', 153], ['20*(4+3+2.5+3+4)', 330], ['0.08*(40+60+100+200)', 32], ['0.5*2.8**2-5*2.8+3.5', -6.58], ['2*36-8', 64], ['-4*-3-8', 4], ['-2*25-4*5+1', -69], ['0.35*250+49', 136.5], ['6+0.75*20', 21], ['1.37*20+17*4', 95.4], ['3.8*5/19', 1], ['1.25*0.8', 1], ['10*11/2+1', 56]].forEach(([a, b]) => ok(near(E(a, {}), b), a));
const verts = (L, V) => { const g = App.B.corners(L).map((c) => [c.x, c.y]); ok(g.length === V.length && V.every((v) => g.some((u) => near(u[0], v[0]) && near(u[1], v[1]))), 'رؤوس ' + L, JSON.stringify(g)); };
verts(['y>=2x-8', 'y<=-1/4x+6', '4y>=-15x-32'], [[-4, 7], [0, -8], [56 / 9, 40 / 9]]);
verts(['y>=-3x-6', '2y>=x-16', '11y+7x<=12'], [[4 / 7, -54 / 7], [-3, 3], [8, -4]]);
verts(['5y<=2x+9', 'y<=-x+6', '9y>=-2x+5'], [[3, 3], [-2, 1], [7, -1]]);
verts(['y>=2x+1', 'y<=8', '4x+3y>=8'], [[3.5, 8], [-4, 8], [0.5, 2]]);
verts(['y>=-2x-4', '6y<=x+28', 'y>=13x-34'], [[-4, 4], [2, -8], [232 / 77, 398 / 77]]);
verts(['y>=-3', 'y<=5', '4x+y<=5', '-2x+y<=5'], [[0, 5], [2, -3], [-4, -3]]);
const O = (id, k, i) => App.lessons.find((l) => l.id === id)[k][i].lp, opt = (q) => { const z = App.B.optimize(q.list, q.f); return [z.max, z.min]; };
const eq = (a, b, w) => ok(JSON.stringify(a) === JSON.stringify(b), w, JSON.stringify(a));
[[0, -20], [36, null], [201500, 122000]].forEach((v, i) => eq(opt(O('1-6', 'examples', i)), v, '1-6 مثال ' + (i + 1)));
[[12, -28], [24, -48], [88, null], [null, -46], [2450, 1100]].forEach((v, i) => eq(opt(O('1-6', 'check', i)), v, '1-6 تحقق ' + i));
[[28, -35], [20, -12], [null, -52], [36, -30], [null, -30], [39.5, null], [3200, 0]].forEach((v, i) => eq(opt(O('1-6', 'confirm', i)), v, '1-6 تأكد ' + (i + 1)));
}

/* المولّدات */
const N = +(process.argv[3] || 300), { M } = App;
const num2 = (A) => A.map((R) => R.map((z) => (typeof z === 'object' ? z.n / z.d : calc(String(z))[0])));
const lap = (A) => (A.length === 1 ? A[0][0] : A[0].reduce((s, x, j) => s + (j % 2 ? -1 : 1) * x * lap(A.slice(1).map((R) => R.filter((_, k) => k !== j))), 0)); // منشور لابلاس
const got = (f) => num2(f.a), sameM = (A, B) => A.length === B.length && A.every((R, i) => R.length === B[i].length && R.every((z, j) => near(z, B[i][j]))), mm = (A, B) => { const C = A.map(() => B[0].map(() => 0)); for (let k = 0; k < B.length; k++) for (let i = 0; i < A.length; i++) for (let j = 0; j < B[0].length; j++) C[i][j] += A[i][k] * B[k][j]; return C; };
const V = {
  order: (v, f) => near(calc(f[0].a)[0], v.A.length) && near(calc(f[1].a)[0], v.A[0].length), elem: (v, f) => near(calc(f[0].a)[0], v.A[v.i - 1][v.j - 1]), meq: (v, f) => { const [a, b, ax, d, dy] = v.p; return near(a * f[0].a + b, ax) && near(d * f[1].a, dy); },
  combo: (v, f) => { const A = v.T[0][1], ok2 = v.T.every(([, M2]) => M2.length === A.length && M2[0].length === A[0].length); return f[0].type === 'choice' ? !ok2 && f[0].a === 1 : ok2 && sameM(got(f[0]), A.map((R, i) => R.map((_, j) => v.T.reduce((s, [k, M2]) => s + k * M2[i][j], 0)))); },
  orders: (v, f) => (v.p[1] === v.p[2] ? f[0].a === v.p[0] && f[1].a === v.p[3] : f[0].type === 'choice' && f[0].a === 1), mul: (v, f) => sameM(got(f[0]), mm(v.A, v.B)), det: (v, f) => near(calc(f[0].a)[0], lap(v.A)),
  area: (v, f) => { let s = 0; v.P.forEach(([x, y], i) => { const [a, b] = v.P[(i + 1) % v.P.length]; s += x * b - a * y; }); return near(Math.abs(s) / 2, calc(f[0].a)[0]); },
  sys: (v, f) => { const n = v.S.length, C = v.S.map((R) => R.slice(0, n)); if (f[0].type === 'choice') return near(lap(C), 0); const X = f.map((z) => calc(z.a)[0]); return v.S.every((R) => near(R.slice(0, n).reduce((s, c, i) => s + c * X[i], 0), R[n])); },
  inv2: (v, f) => (f[0].type === 'choice' ? near(lap(v.A), 0) && f[0].a === 1 : sameM(mm(v.A, got(f[0])), [[1, 0], [0, 1]])), isinv: (v, f) => (f[0].a === 0) === sameM(mm(num2(v.A), num2(v.B)), [[1, 0], [0, 1]]),
  price: (v, f) => f.every((z, i) => z.type === 'matrix' ? sameM(got(z), v.A.map((R) => [R.reduce((s, x, k) => s + x * v.p[k], 0)])) : near(calc(z.a)[0], v.A[i].reduce((s, x, k) => s + x * v.p[k], 0))),
  disc: (v, f) => { const [a, b, c] = v.p, D = b * b - 4 * a * c, Z = zeros([a, b, c]); return f.some((z) => !z.type && near(calc(z.a)[0], D)) && f.filter((z) => z.type === 'choice' && z.o.length === 4).every((z) => z.a === (Math.abs(D) < 1e-9 ? 2 : Math.abs(Z[0][1]) > 1e-6 ? 3 : Number.isInteger(Math.sqrt(D)) ? 0 : 1)); },
  rem: (v, f) => { const [a, b, c, x, rm] = v.p, k = calc(f[0].a)[0]; return near(a * x ** 3 + b * x * x + c * x + k, rm); },
  lead: (v) => !!v.T, ends: (v) => !!v.T,
  classify: (v) => { const x = v.val, z = Number.isInteger(x), irr = !z && !Number.isInteger(M.round(x * 27720, 6)) && !Number.isInteger(M.round(x * 100, 9)); return v.a.join() === [z && x > 0 && 0, z && x >= 0 && 1, z && 2, !irr && 3, irr && 4, 5].filter((k) => k !== false).join(); },
  prop: (v) => { const js = v.eq.replace(/\\cdot /g, '*').replace(/\\cdot/g, '*').replace(/\\frac\{(\d+)\}\{(\d+)\}/g, '($1/$2)').replace(/(\d)([x(])/g, '$1*$2').split('='); return near(E(js[0], { x: 2.3 }), E(js[1], { x: 2.3 })); },
  inv: (v, f) => near(f[0].a + v.x, 0) && near(f[1].a * v.x, 1), pct: (v, f) => near(v.c.map((c) => (c * v.p) / 100).reduce((a, b) => a + b), f[0].a),
  simp: (v, f) => { const [k, a, b, l, c, d] = v.p, g = (x, y) => k * (a * x + b * y) + l * (c * x + d * y); return near(g(1, 0), f[0].a) && near(g(0, 1), f[1].a); },
  rel: (v, f) => { const X = new Set(v.P.map((p) => p[0])).size, Y = new Set(v.P.map((p) => p[1])).size; const eqS = (a, k) => a.length === new Set(v.P.map((p) => p[k])).size && a.every((z) => v.P.some((p) => p[k] === z)); return eqS(f[0].a, 0) && eqS(f[1].a, 1) && f[2].a === (X < v.P.length ? 0 : Y < v.P.length ? 1 : 2); },
  eval: (v, f) => { const [a, b, c, n] = v.p; return near((a * n + b) * n + c, f[0].a); }, evalx: (v, f) => { const [a, b, c, k] = v.p; return [1, 2, -3].every((y) => near(a * (k * y) ** 2 + b * k * y + c, f[0].a * y * y + f[1].a * y + f[2].a)); },
  eq: (v, f) => f[0].a === { vert: 0, par: 1, line: 2 }[v.kind] && f[1].a === (v.kind === 'par' ? ([-9, 0, 9].every((x) => v.a * x * x + v.c >= v.c) ? 1 : 2) : 0),
  piece: (v, f) => { const [h, a, b, c, d, le, n] = v.p, F = (x) => ((le ? x <= h : x < h) ? a * x + b : c * x + d); return [n, h, h + 2].every((x, i) => F(x) === f[i].a); },
  seg: (v, f) => { const [a, b, c, d] = v.p; return near(f[0].a * a + f[1].a, b) && near(f[0].a * c + f[1].a, d); },
  floor: (v, f) => { const [a, c, x] = v.p; let k = -20; while (k + 1 <= x) k++; return a * k + c === f[0].a; }, step: (v, f) => { const [A, D, t] = v.p; let s = A, r = t - 1; while (r > 0) { s += D; r--; } return s === f[0].a; },
  abs: (v, f) => { const [k, h, c] = v.p, F = (x) => k * Math.abs(x - h) + c, y = [-30, -7, 8, 30].map(F); return f[0].a === h && f[1].a === c && (f[2].a === 0 ? y.every((t) => t >= c) : y.every((t) => t <= c)); },
  pick: (v) => { const t = M.ineq(v.src); return v.alts.every((s, i) => { let eqv = true; for (let x = -6; x <= 6; x++) for (let y = -6; y <= 6; y++) if (M.sat(s, x, y) !== M.sat(v.src, x, y)) eqv = false; return i === v.i ? eqv : !eqv || M.ineq(s).strict !== t.strict; }); },
  side: (v, f) => { const [, , c, op] = v.p, s = E('0' + op + c, {}); return f[0].a === (op.length === 1 ? 0 : 1) && f[1].a === (s ? 0 : 1) && f[2].a === (s ? 0 : 1); },
  budget: (v, f) => { const [p, q, T, x, y] = v.p; return f[1].a === p * x + q * y && f[2].a === (p * x + q * y <= T ? 0 : 1); }, absq: (v, f) => { const [k, h, c, op] = v.p; return f[0].a === h && f[1].a === c && f[3].a === (E(`0${op}(${k * Math.abs(h) + c})`, {}) ? 0 : 1); },
  point: (v) => v.o.every((p, i) => v.L.every((q) => E(q.slice(1).replace(/(\d)x/, '$1*x').replace(/^/, 'y'), { x: p[0], y: p[1] })) === (i === v.i)),
  par: (v) => { const R = M.region(v.L, [-20, 20, -60, 60]); return (R.length === 0) === (v.i === 0); }, tri: (v) => { const g = App.B.corners(v.S); return g.length === 3 && v.P.every((p) => g.some((u) => near(u.x, p[0]) && near(u.y, p[1]))) && v.S.every((q) => v.P.filter((p) => { const t = M.ineq(q); return near(t.a * p[0] + t.b * p[1], t.c); }).length === 2); },
  word: (v, f) => { const [a, b, c, d, T, x, y] = v.p; return f[1].a === (x >= a && x <= b && y >= c && y <= d && x + y <= T ? 0 : 1); },
  lp: (v, f, w) => { const R = App.B.optimize(v.L, v.f); checkLP(v.L, v.f, R, w); return f.some((t) => !t.type && (near(t.a, R.max ?? 1e99) || near(t.a, R.min ?? 1e99))); },
};
let own = 0; for (const l of LS) App.gens[l.id].forEach((g, i) => { for (let s = 1; s <= N; s++) { const w = `${l.id} مولّد ${g.t} بذرة ${s}`; try { const p = g.make(M.rng(s * 7919 + i)); if (s <= 60) problem(p, w); else book(p, w); if (p.ap) { ok(near(Math.round(p.ap[1] / 1e-3) * 1e-3, p.ap[1]) || Math.abs(calc(p.f[0].a)[0] ** p.ap[0] - p.ap[1]) < 0.02 * Math.abs(p.ap[1]), w, 'تقريب'); own++; } if (p.v && V[p.v.k]) { ok(V[p.v.k](p.v, p.f, w), w, 'جواب خاطئ: ' + JSON.stringify(p.v)); own++; } else if (!p.ap && !['chk', 'eqn', 'dv', 'cmp', 'root', 'ev', 'sg', 'zs', 'fg', 'cp', 'st', 'rs', 'iv', 'rf', 'ri', 're', 'r2', 'rb', 'ri2'].some((k) => p[k])) fail(w, 'مولّد بلا تحقق مستقل'); } catch (e) { fail(w, e.stack.split('\n').slice(0, 3).join(' ')); } } });
const cnt = LS.map((l) => `${l.id}: ${l.examples.length} أمثلة، ${l.check.length} تحقق، ${l.confirm.length} تأكد، ${l.quiz.length} اختبار، ${App.gens[l.id].length} مولّدات`);
console.log(`— الفصل ${CH} —\n` + cnt.join('\n')); console.log('الاختبارات: ' + TS.map((t) => `${t.title} ${t.items.length}`).join('، ')); console.log(`مساواة عددية روجعت: ${numbers}`); console.log(bad ? `فشل ${bad} من ${n} فحصًا` : `نجحت كل الفحوص: ${n}`); process.exit(bad ? 1 : 0);
