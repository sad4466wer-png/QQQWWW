/* رسوم SVG: المستوى الإحداثي، المخطط السهمي، والجداول. تُعيد نصوص HTML. */
(function (g) {
  const App = g.App, M = App.M;
  const LINE = ['var(--l1)', 'var(--l2)', 'var(--l3)', 'var(--l4)', 'var(--l5)'];
  let uid = 0;
  App.graphs = {};
  const nice = (span) => { const raw = span / 8, p = 10 ** Math.floor(Math.log10(raw)); return [1, 2, 5, 10].map((k) => k * p).find((s) => s >= raw - 1e-9); };
  const f1 = (n) => +n.toFixed(1);

  /**
   * plot({ w:[xmin,xmax,ymin,ymax], in:[متباينات], pts:[[x,y,'c'|'o',نص]], seg:[[x1,y1,x2,y2,سهم؟]],
   *        fn:[[دالة,من,إلى]], lines:['y=2x+1'], xl, yl, noregion })
   */
  App.plot = (o) => {
    const id = 'g' + ++uid, w = o.w || [-8, 8, -8, 8], S = 340, P = 14;
    const X = (x) => P + ((x - w[0]) / (w[1] - w[0])) * (S - 2 * P), Y = (y) => S - P - ((y - w[2]) / (w[3] - w[2])) * (S - 2 * P);
    const sx = o.sx || nice(w[1] - w[0]), sy = o.sy || nice(w[3] - w[2]);
    let grid = '', lab = '', body = '', legend = [];
    const x0 = Math.min(Math.max(0, w[0]), w[1]), y0 = Math.min(Math.max(0, w[2]), w[3]);
    const num = (n) => String(M.round(n, 3)).replace('-', '−');
    for (let k = Math.ceil(w[0] / sx); k * sx <= w[1] + 1e-9; k++) {
      const v = k * sx; grid += `<path d="M${f1(X(v))} ${P}V${S - P}"/>`;
      if (k && X(v) < S - P - 8 && X(v) > P + 4) lab += `<text x="${f1(X(v))}" y="${f1(Math.min(Y(y0) + 13, S - 3))}" text-anchor="middle">${num(v)}</text>`;
    }
    for (let k = Math.ceil(w[2] / sy); k * sy <= w[3] + 1e-9; k++) {
      const v = k * sy; grid += `<path d="M${P} ${f1(Y(v))}H${S - P}"/>`;
      if (k && Y(v) > P + 8 && Y(v) < S - P - 4) lab += `<text x="${f1(X(x0) - 5)}" y="${f1(Y(v) + 4)}" text-anchor="${X(x0) < 40 ? 'start' : 'end'}" ${X(x0) < 40 ? `dx="9"` : ''}>${num(v)}</text>`;
    }
    const cons = o.in || [];
    if (cons.length && !o.noregion) {
      const d = M.region(cons, w).map((p) => 'M' + p.map(([x, y]) => `${f1(X(x))} ${f1(Y(y))}`).join('L') + 'Z').join('');
      if (d) body += `<path class="region" d="${d}"/>`;
    }
    const across = (a, b, c) => { // المستقيم ax+by=c داخل النافذة
      const r = [];
      if (Math.abs(b) > 1e-9) for (const x of [w[0], w[1]]) { const y = (c - a * x) / b; if (y >= w[2] - 1e-9 && y <= w[3] + 1e-9) r.push([x, y]); }
      if (Math.abs(a) > 1e-9) for (const y of [w[2], w[3]]) { const x = (c - b * y) / a; if (x > w[0] + 1e-9 && x < w[1] - 1e-9) r.push([x, y]); }
      return r.slice(0, 2);
    };
    const poly = (pts, col, dash, arrows) => `<polyline points="${pts.map(([x, y]) => `${f1(X(x))},${f1(Y(y))}`).join(' ')}" fill="none" stroke="${col}" stroke-width="2.6" ${dash ? 'stroke-dasharray="7 5"' : ''} ${arrows === 'both' ? `marker-start="url(#a${id})" marker-end="url(#a${id})"` : arrows ? `marker-end="url(#a${id})"` : ''}/>`;
    const leg = (tex, col, dash) => legend.push(`<span class="lg"><svg width="26" height="8" aria-hidden="true"><path d="M1 4H25" stroke="${col}" stroke-width="3" ${dash ? 'stroke-dasharray="6 4"' : ''}/></svg>$${tex}$</span>`);
    cons.forEach((q, i) => {
      const col = LINE[i % 5];
      if (M.isAbs(q)) {
        body += poly([[w[0], M.absAt(q, w[0])], [q.h, q.v], [w[1], M.absAt(q, w[1])]], col, q.op.length === 1);
        leg(q.tex, col, q.op.length === 1);
      } else {
        const l = M.ineq(q), p = across(l.a, l.b, l.c);
        if (p.length === 2) body += poly(p, col, l.strict);
        leg(l.tex, col, l.strict);
      }
    });
    (o.lines || []).forEach((s, i) => { const l = M.ineq(s.replace('=', '<=')), p = across(l.a, l.b, l.c), col = LINE[(cons.length + i) % 5]; if (p.length === 2) body += poly(p, col); leg(l.eq, col); });
    (o.fn || []).forEach(([f, a = w[0], b = w[1], tex], i) => { const pts = []; for (let k = 0; k <= 120; k++) { const x = a + ((b - a) * k) / 120; pts.push([x, f(x)]); } body += poly(pts, LINE[i % 5]); if (tex) leg(tex, LINE[i % 5]); });
    // منطقة فوق أو تحت منحنى: [دالة، من، +1|-1، متقطع؟]
    if (o.area) { const [f, a, s, dash] = o.area, P1 = []; for (let k = 0; k <= 90; k++) { const x = a + ((w[1] - a) * k) / 90; P1.push([x, f(x)]); } const e = s > 0 ? Math.max(w[3], ...P1.map((p) => p[1])) : Math.min(w[2], ...P1.map((p) => p[1])); body += `<path class="region" d="M${[...P1, [w[1], e], [a, e]].map(([x, y]) => `${f1(X(x))} ${f1(Y(y))}`).join('L')}Z"/>` + poly(P1, LINE[0], dash); }
    (o.seg || []).forEach(([a, b, c, d, ar]) => (body += poly([[a, b], [c, d]], LINE[0], false, ar)));
    let dots = '';
    (o.pts || []).forEach(([x, y, k = 'c', t]) => {
      const left = X(x) > S - 80 || (x < 0 && X(x) > 90); // بعيدًا عن المحور الرأسي وأرقامه
      dots += `<circle class="pt ${k === 'o' ? 'open' : ''}" cx="${f1(X(x))}" cy="${f1(Y(y))}" r="4.6"/>` + (t ? `<text class="ptl" x="${f1(X(x) + (left ? -8 : 8))}" y="${f1(Math.max(Y(y) - 8, 12))}" text-anchor="${left ? 'end' : 'start'}">${String(t).replace(/-/g, '−')}</text>` : '');
    });
    if (cons.length) App.graphs[id] = { cons, w, S, P, sx, sy };
    return `<figure class="plot" dir="ltr"><svg viewBox="0 0 ${S} ${S}" id="${id}" ${cons.length ? 'class="probe"' : ''} role="img" aria-label="تمثيل بياني على المستوى الإحداثي">
<defs><clipPath id="c${id}"><rect x="${P}" y="${P}" width="${S - 2 * P}" height="${S - 2 * P}"/></clipPath><marker id="a${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--l1)"/></marker></defs>
<g class="grid">${grid}</g><g class="axes"><path d="M${P} ${f1(Y(y0))}H${S - P}M${f1(X(x0))} ${S - P}V${P}"/></g>
<g clip-path="url(#c${id})">${body}</g><g class="ticks">${lab}<text x="${S - 11}" y="${f1(Y(y0) - 5)}" class="ax">${o.xn || 'x'}</text><text x="${f1(X(x0) + 6)}" y="11" class="ax">${o.yn || 'y'}</text></g>${dots}<g class="probe-pt"></g></svg>
${legend.length ? `<div class="legend">${legend.join('')}</div>` : ''}${o.xl ? `<figcaption dir="rtl">المحور الأفقي: ${o.xl}. المحور الرأسي: ${o.yl}.</figcaption>` : ''}
${cons.length ? `<p class="probe-msg" dir="rtl" aria-live="polite">انقر أي نقطة لتختبرها في ${cons.length > 1 ? 'النظام' : 'المتباينة'}.</p>` : ''}</figure>`;
  };

  App.mapping = (L, R, edges) => {
    const n = Math.max(L.length, R.length), H = n * 30 + 26, yy = (i, k) => 13 + ((H - 26) / k) * (i + 0.5);
    const box = (x, a) => `<rect x="${x}" y="4" width="84" height="${H - 8}" rx="16"/>` + a.map((v, i) => `<text x="${x + 42}" y="${yy(i, a.length) + 5}" text-anchor="middle">${String(v).replace('-', '−')}</text>`).join('');
    const id = 'm' + ++uid;
    return `<figure class="mapping" dir="ltr"><svg viewBox="0 0 280 ${H}" role="img" aria-label="مخطط سهمي من المجال إلى المدى"><defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--l1)"/></marker></defs>${box(4, L)}${box(192, R)}${edges.map(([a, b]) => `<path class="edge" d="M66 ${yy(a, L.length)}L210 ${yy(b, R.length)}" marker-end="url(#${id})"/>`).join('')}</svg><figcaption dir="rtl">المجال يسارًا، والمدى يمينًا</figcaption></figure>`;
  };
  /** جدول: عناوين وصفوف. best يلوّن صفوفًا محددة: {رقم الصف:'max'|'min'} */
  App.table = (head, rows, best = {}) => `<div class="tw"><table dir="ltr"><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r, i) => `<tr class="${best[i] || ''}">${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
})(typeof window !== 'undefined' ? window : globalThis);
