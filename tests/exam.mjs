/* الاختبار الشامل: كل تجميعات الفصول، والتوزيع، والثبات، والتصحيح.  node tests/exam.mjs */
import { load } from './load.mjs';
const App = load(), X = App.Exam, ids = App.chapters.map((c) => +c.id); let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; if (bad < 25) console.log('✗', m); } };
const right = (f) => (!App.typed(f) ? f.a : [].concat(f.a).flat().map(String)); const used = new Set();
for (let mask = 1; mask < 1 << ids.length; mask++) { const C = ids.filter((_, i) => mask >> i & 1);
  for (const size of [10, 20, 30, 40]) for (let s = 1; s <= 3; s++) {
    const w = `${C.join('+')} × ${size} (${s})`, Q = X.draw(C, size, s * 7717 + mask), per = C.map((c) => Q.filter((q) => +q.l[0] === c).length), les = {}; Q.forEach((q) => { les[q.l] = (les[q.l] || 0) + 1; used.add(q.l + '|' + q.g); });
    ok(Q.length === size, w + ' العدد'); ok(Math.max(...per) - Math.min(...per) <= 1, w + ' توزيع الفصول'); ok(JSON.stringify(Q) === JSON.stringify(X.draw(C, size, s * 7717 + mask)), w + ' الثبات');
    ok(new Set(Q.map((q) => X.make(q).q + X.make(q).g)).size === size, w + ' سؤال مكرر');
    C.forEach((c, i) => { const L = App.lessonsOf(c).map((l) => les[l.id] || 0); ok(per[i] < L.length ? Math.max(...L) <= 1 : Math.max(...L) - Math.min(...L) <= 1, w + ' توزيع الدروس'); });
    Q.forEach((q) => { const p = X.make(q), v = p.f.map(right), m = `${w} ${q.l}/${q.g}`; const z = X.grade(p, v); ok(z.r === 'ok', m + ' رفض الجواب الصحيح ' + JSON.stringify(v) + JSON.stringify(z.S)); ok(X.grade(p, null).r === 'blank' && X.grade(p, null).full === 'none', m + ' الفارغ');
      const u = v.slice(); u[0] = !App.typed(p.f[0]) ? (p.f[0].type === 'multi' ? [...p.f[0].o.keys()].filter((k) => !p.f[0].a.includes(k)) : (p.f[0].a + 1) % p.f[0].o.length) : v[0].map(() => '987654'); const y = X.grade(p, u); ok(y.r === 'no' || (p.f[0].type === 'multi' && !u[0].length), m + ' قبل جوابًا خاطئًا'); });
  } }
const all = Object.values(App.gens).reduce((s, g) => s + g.length, 0); ok(used.size === all, `أنماط لم تُسحب: ${all - used.size}`);
console.log(bad ? `فشل ${bad} من ${n}` : `نجح الاختبار الشامل: ${n} فحصًا، والأنماط المستعملة ${used.size} من ${all}`); process.exit(bad ? 1 : 0);
