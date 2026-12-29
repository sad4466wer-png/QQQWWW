/* محرر رياضي مرئي: كسر ببسط ومقام، جذر، أس، قيمة مطلقة. كل صف = خانات كتابة تتخللها تراكيب.
   الاختصارات: / كسر، ^ أس. المسافة أو السهم للخروج من التركيب. */
(function () {
  const App = window.App, doc = document;
  const el = (h) => { const t = doc.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };
  const inp = (v = '') => { const i = el('<input class="mi" type="text" dir="ltr" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="خانة رياضية">'); i.value = v; fit(i); return i; };
  const row = (cls = '') => { const r = el(`<span class="mrow ${cls}"></span>`); r.append(inp()); return r; };
  const fit = (i) => { const n = [...i.value].reduce((s, c) => s + (/[mw]/.test(c) ? 1.5 : /[.,()|{};: ]/.test(c) ? 0.62 : /[+=<>-]/.test(c) ? 1.15 : 1), 0); i.style.width = n ? n * 0.62 + 0.18 + 'em' : ''; };
  const mark = (r) => { if (!r) return; const k = [...r.children]; r.classList.toggle('empty', k.length === 1 && !k[0].value); k.forEach((c, i) => c.matches('input') && c.classList.toggle('gap', !c.value && k.length > 1)); };
  const put = (i, at) => { i.focus(); const p = at === 'end' ? i.value.length : at || 0; i.setSelectionRange(p, p); };
  const MAKE = {
    frac: () => { const s = el('<span class="ms frac"></span>'); s.append(row('up'), row('dn')); return s; },
    sup: () => { const s = el('<span class="ms sup"></span>'); s.append(row()); return s; },
    sqrt: () => { const s = el('<span class="ms sqrt"><i class="rad" aria-hidden="true"><svg viewBox="0 0 10 20" preserveAspectRatio="none"><path d="M0 12L2.5 10.5L5.5 19L10 .6"/></svg></i></span>'); s.append(row('in')); return s; },
    root: () => { const s = MAKE.sqrt(); s.classList.add('nth'); s.prepend(row('ix')); return s; },
    abs: () => { const s = el('<span class="ms abs"></span>'); s.append(row()); return s; },
  };
  const inputs = (box) => [...box.querySelectorAll('.mi')];
  const refresh = (i) => { fit(i); mark(i.parentNode); };
  /** يُدخل تركيبًا عند المؤشر. إن كان كسرًا ينقل المقدار السابق إلى البسط */
  const insert = (i, kind) => {
    const a = i.selectionStart ?? i.value.length, b = i.selectionEnd ?? a; let L = i.value.slice(0, a); const sel = i.value.slice(a, b), R = i.value.slice(b), r = i.parentNode;
    const s = MAKE[kind](), tail = inp(R); i.value = L; i.after(s, tail);
    let first = s.querySelector('.mi');
    if (kind === 'frac') {
      const up = s.querySelector('.up'), m = L.match(/(\([^()]*\)|(?:\d+\.?\d*|\.\d+)?[a-zA-Z]*)$/);
      if (sel) { up.firstChild.value = sel; refresh(up.firstChild); first = s.querySelector('.dn .mi'); }
      else if (m && m[0]) { up.firstChild.value = m[0].replace(/^\((.*)\)$/, '$1'); i.value = L.slice(0, -m[0].length); refresh(up.firstChild); first = s.querySelector('.dn .mi'); }
      else if (!L && i.previousElementSibling) { const p = i.previousElementSibling, pi = p.previousElementSibling; let q = ''; if (p.matches('.sup')) { const k = pi.value.match(/(?:\d+\.?\d*)?[a-zA-Z]$|\d+$/); if (k) { q = k[0]; pi.value = pi.value.slice(0, -q.length); fit(pi); } } up.firstChild.value = q; fit(up.firstChild); up.append(p, inp()); i.remove(); first = s.querySelector('.dn .mi'); refresh(pi); }
    } else if (sel) { first.value = sel; refresh(first); }
    [...r.children].forEach((c) => c.matches('input') && fit(c)); mark(r); s.querySelectorAll('.mrow').forEach(mark);
    put(first, 0); touch(i.isConnected ? i : first);
  };
  const drop = (s) => { const L = s.previousElementSibling, R = s.nextElementSibling, n = L.value.length; L.value += R.value; s.remove(); R.remove(); refresh(L); put(L, n); touch(L); };
  const touch = (i) => { const f = i.closest('.mbox'); if (f) f.dispatchEvent(new CustomEvent('mathchange', { bubbles: true })); };

  const str = (r) => [...r.children].map((c) => {
    if (c.matches('input')) return c.value;
    const R = [...c.children].filter((x) => x.matches('.mrow')).map(str);
    return c.matches('.frac') ? `frac(${R[0]},${R[1]})` : c.matches('.sup') ? `^(${R[0]})` : c.matches('.nth') ? `root(${R[0]},${R[1]})` : c.matches('.sqrt') ? `sqrt(${R[0]})` : `abs(${R[0]})`;
  }).join('');

  App.mathBox = (attrs = '') => `<span class="mbox" dir="ltr" ${attrs}><span class="mrow empty"><input class="mi" type="text" dir="ltr" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="اكتب إجابتك"></span></span>`;
  App.mathValue = (box) => str(box.firstElementChild);
  App.mathInsert = insert;

  /* ---------- من نص إلى تراكيب: لاسترجاع إجابة محفوظة، وللّصق ---------- */
  const fill = (r, s) => {
    r.replaceChildren(); let t = '', i = 0;
    while (i < s.length) {
      const m = s.slice(i).match(/^(frac|sqrt|root|abs|\^)\(/); if (!m) { t += s[i++]; continue; }
      let d = 1, j = i + m[0].length, cut = -1; for (; j < s.length && d; j++) { if (s[j] === '(') d++; else if (s[j] === ')') d--; else if (s[j] === ',' && d === 1) cut = j; }
      const a = s.slice(i + m[0].length, d ? j : j - 1), k = m[1] === '^' ? 'sup' : m[1], P = k === 'frac' || k === 'root' ? [s.slice(i + m[0].length, cut), s.slice(cut + 1, d ? j : j - 1)] : [a];
      const e = MAKE[k](); [...e.children].filter((x) => x.matches('.mrow')).forEach((x, n) => fill(x, P[n] || '')); r.append(inp(t), e); t = ''; i = j;
    }
    r.append(inp(t)); mark(r);
  };
  App.mathSet = (box, s) => { const r = row(); fill(r, String(s)); box.replaceChildren(r); };
  /** نص منسوخ مثل 1/2 أو x^2 يصير كسرًا وأسًا */
  const shape = (s) => App.neat(s).replace(/\^\s*(-?[\w.]+)/g, '^($1)').replace(/(\([^()]*\)|[\w.]+)\s*\/\s*(\([^()]*\)|[\w.]+)/g, (_, a, b) => `frac(${a.replace(/^\((.*)\)$/, '$1')},${b.replace(/^\((.*)\)$/, '$1')})`);

  /* لوحة الأزرار تظهر أسفل الخانة النشطة */
  const KEYS = { frac: ['<span class="kf"><i></i><i></i></span>', 'كسر: بسط ومقام'], sup: ['<span>x<sup>n</sup></span>', 'أس'], sqrt: ['<span>√</span>', 'جذر تربيعي'], root: ['<span><sup>n</sup>√</span>', 'جذر نوني'], abs: ['<span>|x|</span>', 'قيمة مطلقة'] };
  App.keypad = (keys) => `<div class="pad" role="group" aria-label="رموز رياضية" dir="ltr">${keys.map((k) => (KEYS[k] ? `<button type="button" tabindex="-1" data-ins="${k}" title="${KEYS[k][1]}" aria-label="${KEYS[k][1]}">${KEYS[k][0]}</button>` : `<button type="button" tabindex="-1" data-chr="${k}">${k === '-' ? '−' : k}</button>`)).join('')}<button type="button" tabindex="-1" data-ins="clear" class="clr">مسح</button></div>`;
  let last = null;
  doc.addEventListener('focusin', (e) => { if (e.target.matches('.mi')) { last = e.target; doc.querySelectorAll('.mbox.on').forEach((b) => b.classList.remove('on')); e.target.closest('.mbox').classList.add('on'); } });
  doc.addEventListener('pointerdown', (e) => { if (e.target.closest('.pad')) e.preventDefault(); });
  doc.addEventListener('click', (e) => {
    const b = e.target.closest('.pad button');
    if (b) {
      const form = b.closest('.fields'); let i = last && form.contains(last) ? last : form.querySelector('.mi'); if (!i) return;
      if (doc.activeElement !== i) i.focus();
      if (b.dataset.ins === 'clear') { const box = i.closest('.mbox'), r = row(); box.replaceChildren(r); mark(r); put(r.firstChild); touch(r.firstChild); } else if (b.dataset.ins) insert(i, b.dataset.ins);
      else { const p = i.selectionStart, q = i.selectionEnd, c = b.dataset.chr; i.value = i.value.slice(0, p) + c + i.value.slice(q); refresh(i); put(i, p + c.length); touch(i); }
      return;
    }
    const x = e.target.closest('.mbox'); if (x && !e.target.matches('.mi')) { const a = inputs(x); let best = a[a.length - 1], d = 1e9; a.forEach((i) => { const r = i.getBoundingClientRect(), k = Math.hypot(e.clientX - (r.left + r.right) / 2, e.clientY - (r.top + r.bottom) / 2); if (k < d) { d = k; best = i; } }); put(best, 'end'); }
  });
  doc.addEventListener('paste', (e) => {
    const i = e.target; if (!i.matches || !i.matches('.mi')) return; e.preventDefault();
    const a = i.selectionStart, L = i.value.slice(0, a), R = i.value.slice(i.selectionEnd), r = row(); fill(r, shape(e.clipboardData.getData('text')));
    const N = [...r.children], end = N[N.length - 1]; if (N.length === 1) { const p = L.length + end.value.length; i.value = L + end.value + R; refresh(i); i.setSelectionRange(p, p); touch(i); return; }
    i.value = L + N[0].value; const p = end.value.length; end.value += R; i.after(...N.slice(1)); [i, end].forEach(fit); mark(i.parentNode); put(end, p); touch(end);
  });
  doc.addEventListener('input', (e) => {
    const i = e.target; if (!i.matches || !i.matches('.mi')) return;
    const p = i.selectionStart, v = i.value.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[−–]/g, '-').replace(/٫/g, '.').replace(/[÷\\]/g, '/').replace(/[×*]/g, '·').replace(/،/g, ',').replace(/؛/g, ';').replace(/(^|[^ء-ي])([سصع])$/, (_, a, c) => a + { س: 'x', ص: 'y', ع: 'z' }[c]);
    if (v !== i.value) { i.value = v; i.setSelectionRange(p, p); }
    const k = i.value.search(/[/^√]/);
    if (k >= 0) { const c = i.value[k], rest = i.value.slice(k + 1); i.value = i.value.slice(0, k) + rest; i.setSelectionRange(k, k); insert(i, c === '/' ? 'frac' : c === '^' ? 'sup' : 'sqrt'); return; }
    // المسافة تخرج من الكسر أو الأس، وفي خانة القائمة تفصل بين العناصر كما تفعل الفاصلة
    const s = i.closest('.ms'), list = i.closest('.mbox').dataset.list, q = s && i.value.search(list ? /[\s,;{}]/ : /\s/);
    if (s && q >= 0) { const c = i.value[q], rest = i.value.slice(q + 1); i.value = i.value.slice(0, q) + rest; refresh(i); let o = s; while (list && o.parentNode.closest('.ms')) o = o.parentNode.closest('.ms'); const n = o.nextElementSibling; if (list && !(c === ' ' && /^[\s,;]/.test(n.value))) { n.value = c + n.value; refresh(n); put(n, 1); } else put(n, 0); touch(n); return; }
    refresh(i); touch(i);
  });
  doc.addEventListener('keydown', (e) => {
    const i = e.target; if (!i.matches || !i.matches('.mi')) return; const box = i.closest('.mbox'), all = inputs(box), n = all.indexOf(i), at = i.selectionStart, sel = at !== i.selectionEnd;
    if (e.key === 'ArrowLeft' && !at && !sel && n > 0) { e.preventDefault(); put(all[n - 1], 'end'); }
    if (e.key === 'ArrowRight' && at === i.value.length && !sel && n < all.length - 1) { e.preventDefault(); put(all[n + 1], 0); }
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      const f = i.closest('.frac'), to = e.key === 'ArrowUp' ? '.up' : '.dn', cur = i.closest('.up,.dn');
      if (f && cur && !cur.matches(to)) { e.preventDefault(); put(f.querySelector(to + ' .mi'), 'end'); return; }
      const g = box.closest('.mgrid'); if (g) { const c = [...g.querySelectorAll('.mbox')], k = c.indexOf(box) + (e.key === 'ArrowUp' ? -1 : 1) * +g.dataset.c; if (c[k]) { e.preventDefault(); put(inputs(c[k])[0], 'end'); } }
    }
    if (e.key === 'Backspace' && !at && !sel) {
      const p = i.previousElementSibling;
      if (p) { e.preventDefault(); const q = inputs(p); if (q.every((x) => !x.value)) drop(p); else put(q[q.length - 1], 'end'); }
      else { const s = i.closest('.ms'); if (s) { e.preventDefault(); if (inputs(s).every((x) => !x.value)) drop(s); else if (n > 0) put(all[n - 1], 'end'); } }
    }
  });
})();
