/* قراءة إجابة الطالب كما يكتبها الناس، ثم تصحيحها.
   يفهم: {1, 2, 3} أو 1،2،3 أو 1 2 3 أو 1 و 2 و 3، و x=5، و ±3، والأرقام العربية، والأسس ²، و |x|. */
(function (g) {
  const App = g.App, X = App.X;
  const AR = 'ء-ي', SUPS = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9 };
  /** توحيد الرموز دون تغيير المعنى */
  const neat = (s) => String(s).replace(/[\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, '').replace(/[\u00a0\u2000-\u200a\t\r\n]/g, ' ')
    .replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[−–—‒]/g, '-').replace(/[×·⋅∙•∗]/g, '*').replace(/÷/g, '/').replace(/٫/g, '.').replace(/[،٬]/g, ',').replace(/[؛;]/g, ';')
    .replace(/\\([{}])/g, '$1').replace(/>=|=>|⩾/g, '≥').replace(/<=|=<|⩽/g, '≤').replace(/!=/g, '≠').replace(/\+\s*[/\\]?\s*-/g, '±')
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) => `^(${[...m].map((c) => SUPS[c]).join('')})`).replace(/½/g, 'frac(1,2)').replace(/¼/g, 'frac(1,4)').replace(/¾/g, 'frac(3,4)')
    .replace(/√\s*(\d+\.?\d*|[a-z])/g, 'sqrt($1)').replace(/√\s*\(/g, 'sqrt(').replace(/\|([^|]+)\|/g, 'abs($1)')
    .replace(new RegExp(`(^|[^${AR}])([سصع])(?![${AR}])`, 'g'), (_, a, c) => a + { س: 'x', ص: 'y', ع: 'z' }[c]).trim();
  App.neat = neat;

  /** تقسيم عند الفواصل خارج الأقواس () فقط، حتى لا ينكسر frac(1,2) */
  const top = (s, seps) => { const out = ['']; let d = 0; for (const c of s) { if (c === '(') d++; if (c === ')') d--; if (!d && seps.includes(c)) out.push(''); else out[out.length - 1] += c; } return out; };
  const NAME = /^\s*(?:[a-zA-Z]|[a-zA-Z](?:_?\d+|\^\(-1\))?\s*\([^()=]*\)|[([][^=]*[)\]]\s*\([^()=]*\)|[a-zA-Z]_?\d+)?\s*$/;
  const words = (s) => s.replace(new RegExp(`[${AR}\\u064b-\\u0652]+`, 'g'), ' ');
  /** قائمة عناصر من نص حر */
  const items = (s) => {
    let t = neat(s).replace(new RegExp(`(^|[^${AR}])(?:و|أو|او)(?=[^${AR}]|$)`, 'g'), '$1,'); t = words(t);
    const e = t.lastIndexOf('='); if (e >= 0 && !/[=]/.test(t.slice(0, e)) && NAME.test(t.slice(0, e).replace(/[:,]/g, ''))) t = t.slice(e + 1); else if (e >= 0) t = t.replace(/[a-zA-Z]\s*=/g, ',');
    t = t.replace(/^\s*[a-zA-Z]?\s*:/, '');
    return top(t, ',;{}[]:').flatMap((p) => p.replace(/\s+([-+*/±])\s+/g, '$1').replace(/^\s*([-±])\s+/, '$1').replace(/([+*/(^])\s+/g, '$1').replace(/\s+([*/)^])/g, '$1').trim().split(/\s+(?![^()]*\))/)).filter(Boolean)
      .flatMap((p) => (p.includes('±') ? (p.trim()[0] === '±' ? [p.replace('±', ''), p.replace('±', '-')] : [p.replace('±', '+'), p.replace('±', '-')]) : [p]));
  };
  App.items = items;

  /** يحذف ما كتبه الطالب زيادة: اسم المتغير، الأقواس، الوحدة. يعيد نصًا أو undefined (غير مفهوم) أو false (اتجاه خاطئ) */
  const single = (v, f) => {
    let s = neat(v); const lab = String(f.label || ''), num = !f.type;
    const m = s.match(/^([^=≥≤≠<>]*)([=≥≤≠<>])([^=≥≤≠<>]*)$/);
    if (m) {
      const L = words(m[1]), R = m[3], rel = /\\ge/.test(lab) ? '≥' : /\\le/.test(lab) ? '≤' : /\\ne/.test(lab) ? '≠' : '=';
      if (m[2] === '=' && R.trim() === '0' && /صفر/.test(lab)) s = L;
      else if (NAME.test(L)) { if (m[2] !== rel) { if (rel === '=' || m[2] === '=') return undefined; return false; } s = R; } else return undefined;
    } else if (/[=≥≤≠<>]/.test(s)) return undefined;
    s = words(s).trim().replace(/[[{]/g, num ? ' ' : '(').replace(/[\]}]/g, num ? ' ' : ')').trim().replace(/[.,;:]+$/, '');
    if (/^[-+]?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, '');
    if (top(s, ',;').length > 1 || /[\d.]\s+[\d.]/.test(s)) { App.note = 'هذه الخانة تحتاج جوابًا واحدًا فقط، وليس قائمة.'; return undefined; }
    return s;
  };

  /** true صحيح، false خطأ، null فارغ، undefined غير مفهوم، 'form' القيمة صحيحة لكن الصورة غير مبسطة */
  const one = (v, a, form, pos) => {
    if (v == null || String(v).trim() === '') return null;
    let S; try { S = X.parse(String(v)); } catch { return undefined; }
    const A = X.parse(String(a)), num = !X.vars(A).size, sv = [...X.vars(S)], av = X.vars(A);
    if (sv.some((c) => !av.has(c)) && num) return undefined;
    if (!X.same(A, S, pos)) { if (num && !/sqrt|root|i/.test(String(a))) { const p = X.ev(S, {}), q = X.ev(A, {}); if (Math.abs(p[1]) < 1e-9 && Math.abs(p[0] - q[0]) < 1.001e-3 && !Number.isInteger(q[0]) && X.plain(S)) return true; } return false; }
    if (num && X.plain(A)) return X.plain(S) ? true : 'form';
    return X.tidy(S, A, form) ? true : 'form';
  };
  const worst = (R) => (R.some((r) => r === null) ? null : R.some((r) => r === undefined) ? undefined : R.some((r) => r === false) ? false : R.some((r) => r === 'form') ? 'form' : true);
  const eq = (a, b) => { try { return X.same(a, b); } catch { return a === b; } };
  /** مقارنة مجموعتين دون اعتبار للترتيب أو التكرار */
  const setOf = (L, A, form) => {
    const left = A.slice(), U = []; L.forEach((x) => { if (!U.some((y) => eq(x, y))) U.push(x); });
    const R = U.map((x) => { const s = one(x, left[0] ?? A[0], form); if (s == null) return s; for (let k = 0; k < left.length; k++) { const r = one(x, left[k], form); if (r === true || r === 'form') { left.splice(k, 1); return r; } } return false; });
    return { U, R, left };
  };

  App.typed = (f) => f.type !== 'choice' && f.type !== 'multi';
  App.grade = (f, v) => {
    App.lastCells = null; App.note = '';
    if (f.type === 'choice') return v == null ? null : v === f.a;
    if (f.type === 'multi') return !v || !v.length ? null : v.slice().sort().join() === f.a.slice().sort().join();
    if (f.type === 'set') {
      const B = [].concat(v).map((x) => items(x ?? '')), L = B.flat(), A = f.a.map(String); if (!L.length) return null;
      const { U, R, left } = setOf(L, A, f.form);
      if (R.includes(undefined)) { App.lastCells = B.map((b) => (b.some((x) => one(x, A[0], f.form) === undefined) ? undefined : null)); return undefined; }
      const good = R.filter((r) => r === true || r === 'form').length, bad = U.length - good;
      if (!f.list) {
        if (U.length < A.length && L.length < A.length) return null;
        if (B.every((b) => b.length === 1) && U.length === B.length) App.lastCells = R;
      }
      if (left.length || bad) { App.note = good ? `أصبت في ${good === 1 ? 'عنصر واحد' : good === 2 ? 'عنصرين' : good + ' عناصر'}${bad ? '، وفيها ما لا ينتمي إليها' : '، وبقي ما لم تذكره'}.` : ''; return false; }
      return worst(R);
    }
    if (f.type === 'matrix') { const A = f.a.flat(), R = [].concat(v).flat().map((x, k) => { if (!String(x ?? '').trim()) return null; const s = single(x, {}); return s === undefined ? undefined : one(s, A[k], f.form); }); App.lastCells = R; return worst(R); }
    if (v == null || !String(v).trim()) return null;
    const s = single(v, f); if (s === undefined || s === false) return s;
    const z = one(s, f.a, f.form, f.pos);
    // مسائل التقريب: يُقبل كل عدد ضمن هامش التقريب
    if (z === false && f.tol) { try { const S = X.parse(s), p = X.ev(S, {}); if (X.plain(S) && Math.abs(p[0] - App.Q.num(f.a)) <= f.tol) return true; } catch { return undefined; } }
    return z;
  };
})(typeof window !== 'undefined' ? window : globalThis);
