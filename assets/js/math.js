/* أدوات رياضية: كسور، تنسيق TeX، تحليل المتباينات الخطية، القصّ وإيجاد الرؤوس. لا تعتمد على المتصفح. */
(function (g) {
  const App = (g.App = g.App || {});
  const EPS = 1e-9;
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  /** كسر مبسّط بصيغة TeX */
  const frac = (p, q = 1) => {
    if (q < 0) { p = -p; q = -q; }
    const d = gcd(p, q); p /= d; q /= d;
    return q === 1 ? String(p) : (p < 0 ? '-' : '') + `\\frac{${Math.abs(p)}}{${q}}`;
  };
  const round = (n, d = 6) => +n.toFixed(d);
  /** عبارة خطية: lin([3,'x'],[-2,'y'],[5]) → 3x-2y+5 */
  const lin = (...terms) => {
    let out = '';
    for (const [c, v = ''] of terms) {
      if (!c) continue;
      const m = Math.abs(c), body = v && m === 1 ? v : round(m) + v;
      out += (c < 0 ? '-' : out ? '+' : '') + body;
    }
    return out || '0';
  };
  /** قوسان حول العدد السالب عند التعويض */
  const par = (n) => `(${n})`;
  const sgn = (n) => (n < 0 ? '-' : '+') + Math.abs(n);

  /** نص بسيط مثل "y>=-1/4x+6" إلى TeX */
  const tx = (s) => s.replace(/\s+/g, '')
    .replace(/<=/g, '\\le ').replace(/>=/g, '\\ge ')
    .replace(/(\d+)\/(\d+)/g, '\\frac{$1}{$2}')
    .replace(/\|([^|]+)\|/g, '\\left|$1\\right|');

  const parseSide = (s) => {
    const r = { x: 0, y: 0, c: 0 };
    const re = /([+-]?)(\d+(?:\.\d+)?(?:\/\d+)?)?([xy])?/g;
    let m, used = 0;
    while ((m = re.exec(s))) {
      if (!m[0]) { if (re.lastIndex >= s.length) break; re.lastIndex++; continue; }
      if (m[2] === undefined && !m[3]) throw new Error('bad term in ' + s);
      let k = 1;
      if (m[2]) { const [p, q = 1] = m[2].split('/').map(Number); k = p / q; }
      if (m[1] === '-') k = -k;
      r[m[3] || 'c'] += k; used += m[0].length;
    }
    if (used !== s.length) throw new Error('cannot parse ' + s);
    return r;
  };
  /** يحوّل المتباينة إلى الصورة ax+by ≤ c (أو < c) */
  const ineq = (src) => {
    if (typeof src !== 'string') return src;
    const s = src.replace(/\s+/g, '');
    const m = s.match(/^(.+?)(<=|>=|<|>)(.+)$/);
    if (!m) throw new Error('not an inequality: ' + src);
    const L = parseSide(m[1]), R = parseSide(m[3]);
    let a = L.x - R.x, b = L.y - R.y, c = R.c - L.c;
    if (m[2][0] === '>') { a = -a; b = -b; c = -c; }
    return { a, b, c, strict: m[2].length === 1, tex: tx(s), eq: tx(m[1] + '=' + m[3]) };
  };
  const satLin = (q, x, y) => { const v = q.a * x + q.b * y - q.c; return q.strict ? v < -EPS : v <= EPS; };
  const absAt = (q, x) => q.k * Math.abs(x - q.h) + q.v;
  const cmp = { '<': (a, b) => a < b - EPS, '<=': (a, b) => a <= b + EPS, '>': (a, b) => a > b + EPS, '>=': (a, b) => a >= b - EPS };
  const satAbs = (q, x, y) => cmp[q.op](y, absAt(q, x));
  const isAbs = (q) => typeof q === 'object' && 'k' in q;
  const sat = (q, x, y) => (isAbs(q) ? satAbs(q, x, y) : satLin(ineq(q), x, y));

  /** تفكيك متباينة قيمة مطلقة إلى جزأين خطيين يمين الرأس ويساره */
  const absParts = (q) => {
    const up = q.op[0] === '>', mk = (k) => {
      // y op k(x-h)+v  →  -k x + y op v - k h
      const o = { a: -k, b: 1, c: q.v - k * q.h };
      return up ? { a: k, b: -1, c: -o.c } : o;
    };
    return [[mk(q.k), { a: -1, b: 0, c: -q.h }], [mk(-q.k), { a: 1, b: 0, c: q.h }]];
  };
  /** مضلعات منطقة الحل داخل نافذة الرسم */
  const region = (list, w) => {
    let parts = [[]];
    for (const q of list) {
      if (isAbs(q)) parts = parts.flatMap((p) => absParts(q).map((e) => p.concat(e)));
      else parts = parts.map((p) => p.concat(ineq(q)));
    }
    const box = [[w[0], w[2]], [w[1], w[2]], [w[1], w[3]], [w[0], w[3]]];
    return parts.map((cs) => cs.reduce(clip, box)).filter((p) => p.length > 2);
  };
  const clip = (poly, q) => {
    const f = ([x, y]) => q.a * x + q.b * y - q.c, out = [];
    poly.forEach((p, i) => {
      const n = poly[(i + 1) % poly.length], a = f(p), b = f(n);
      if (a <= EPS) out.push(p);
      if ((a < -EPS && b > EPS) || (a > EPS && b < -EPS)) {
        const t = a / (a - b); out.push([p[0] + t * (n[0] - p[0]), p[1] + t * (n[1] - p[1])]);
      }
    });
    return out;
  };
  /** رؤوس منطقة الحل لنظام خطي (تقاطعات الحدود التي تحقق جميع القيود) */
  const vertices = (list) => {
    const qs = list.map(ineq), out = [];
    for (let i = 0; i < qs.length; i++) for (let j = i + 1; j < qs.length; j++) {
      const p = qs[i], q = qs[j], d = p.a * q.b - q.a * p.b;
      if (Math.abs(d) < EPS) continue;
      const x = (p.c * q.b - q.c * p.b) / d, y = (p.a * q.c - q.a * p.c) / d;
      if (qs.every((r) => r.a * x + r.b * y <= r.c + 1e-7) && !out.some((v) => Math.hypot(v[0] - x, v[1] - y) < 1e-6)) out.push([round(x, 9) + 0, round(y, 9) + 0]);
    }
    return out;
  };
  /** قراءة إجابة الطالب: يقبل 3/4 و 1 1/2 و 0.75 والأرقام العربية */
  const parseAnswer = (t) => {
    let s = String(t).trim().replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[−–]/g, '-').replace(/[٫،,]/g, '.').replace(/^\+/, '');
    let m;
    if ((m = s.match(/^(-?)(\d+)\s+(\d+)\s*\/\s*(\d+)$/))) return +m[4] ? (m[1] ? -1 : 1) * (+m[2] + m[3] / m[4]) : NaN;
    if ((m = s.match(/^(-?\d*\.?\d+)\s*\/\s*(-?\d+)$/))) return +m[2] ? m[1] / m[2] : NaN;
    return /^-?(\d+\.?\d*|\.\d+)$/.test(s) ? +s : NaN;
  };
  /** مولّد أعداد عشوائية ببذرة، حتى يمكن إعادة أي مسألة واختبارها */
  const rng = (seed) => {
    let a = seed >>> 0;
    const next = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const r = {
      int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
      nz: (lo, hi) => { let v; do v = r.int(lo, hi); while (!v); return v; },
      pick: (arr) => arr[Math.floor(next() * arr.length)],
      bool: () => next() < 0.5,
      shuffle: (arr) => { const c = arr.slice(); for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; } return c; },
    };
    return r;
  };
  /** تمييز العدد: 3 ريالات، 15 ريالًا، 200 ريال */
  const count = (n, [one, few, many]) => { const t = n % 100; return `${n} ${Number.isInteger(n) && t >= 3 && t <= 10 ? few : Number.isInteger(n) && t >= 11 ? many : one}`; };
  const sar = (n) => count(n, ['ريال', 'ريالات', 'ريالًا']), hrs = (n) => count(n, ['ساعة', 'ساعات', 'ساعة']);
  App.M = { sar, hrs, gcd, frac, round, lin, par, sgn, tx, ineq, sat, isAbs, absAt, region, vertices, parseAnswer, rng };

  /* سجلّ المحتوى: أضف فصلًا بنداء App.chapter ودروسه بنداء App.lesson */
  App.chapters = []; App.lessons = []; App.gens = {}; App.tests = []; App.whys = {};
  /** اختبار فصل: App.test(2, { id:'mid', title, pages, items }) */
  App.test = (chapter, t) => App.tests.push({ chapter, ...t });
  App.testsOf = (id) => App.tests.filter((t) => String(t.chapter) === String(id));
  /** أسباب القواعد (زر «ليش؟»): معرّف القاعدة ← الشرح */
  App.why = (o) => Object.assign(App.whys, o);
  App.qn = (n) => count(n, ['سؤال', 'أسئلة', 'سؤالًا']);
  App.chapter = (c) => App.chapters.push(c);
  App.lesson = (l) => App.lessons.push(l);
  App.generators = (lessonId, list) => (App.gens[lessonId] = list);
  App.lessonsOf = (chapterId) => App.lessons.filter((l) => l.chapter === chapterId);
})(typeof window !== 'undefined' ? window : globalThis);
/* أسئلة الدرس المأخوذة من صفحة معينة، لاستعمالها في اختبار الفصل دون تكرار كتابتها */
(function (g) {
  const App = g.App;
  App.fromQuiz = (chapter, ...pages) => App.lessonsOf(chapter).flatMap((l) => l.quiz.filter((q) => pages.includes(q.src)).map((q) => ({ ...q, l: l.id })));
  /** يرتب أسئلة الاختبار بأرقامها في الكتاب */
  App.byNumber = (L) => L.slice().sort((a, b) => a.src - b.src || parseFloat(a.n) - parseFloat(b.n) || String(a.n).localeCompare(String(b.n)));
})(typeof window !== 'undefined' ? window : globalThis);
