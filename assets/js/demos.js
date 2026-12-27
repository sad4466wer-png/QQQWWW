/* رسوم الأغلفة، والتجربة التفاعلية أعلى كل فصل. */
(function (g) {
  const App = g.App, W = 'fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round"';
  const wrap = (b) => `<svg viewBox="0 0 300 300" preserveAspectRatio="xMidYMid slice">${b}</svg>`;
  const grid = Array.from({ length: 11 }, (_, i) => `<path d="M${i * 30} 0V300M0 ${i * 30}H300" stroke="#fff" stroke-opacity=".13"/>`).join('');
  const curve = (f, a, b, k = 30, cx = 150, cy = 150) => 'M' + Array.from({ length: 61 }, (_, i) => { const x = a + ((b - a) * i) / 60; return `${(cx + x * k).toFixed(1)} ${(cy - f(x) * k).toFixed(1)}`; }).join('L');
  App.art = {
    1: () => wrap(`${grid}<path d="M0 60L300 210V300H0Z" fill="#ffd34d" fill-opacity=".9"/><path d="M0 60L300 210" ${W} stroke-width="5"/><path d="M60 300L240 0" ${W} stroke-width="5" stroke-dasharray="14 11"/><circle cx="168" cy="144" r="9" fill="#fff"/>`),
    2: () => wrap(`${[[2, -1, 5], [0, 3, 8], [7, 4, 1]].map((r, i) => r.map((v, j) => `<rect x="${66 + j * 58}" y="${66 + i * 58}" width="52" height="52" rx="9" fill="#fff" fill-opacity="${i === j ? 0.95 : 0.16}"/><text x="${92 + j * 58}" y="${101 + i * 58}" text-anchor="middle" direction="ltr" font-size="25" font-weight="800" fill="${i === j ? 'var(--c)' : '#fff'}">${String(v).replace('-', '−')}</text>`).join('')).join('')}<path d="M58 48H42V252H58M242 48H258V252H242" ${W} stroke-width="7"/>`),
    3: () => wrap(`${grid}<path d="M0 150H300M150 0V300" stroke="#fff" stroke-opacity=".5" stroke-width="2"/><path d="${curve((x) => 0.32 * (x + 3.4) * (x + 0.4) * (x - 3), -5, 5)}" ${W} stroke-width="6"/>${[-3.4, -0.4, 3].map((x) => `<circle cx="${150 + x * 30}" cy="150" r="10" fill="#ffe08a"/>`).join('')}`),
    4: () => wrap(`${grid}<path d="M0 300L300 0" stroke="#fff" stroke-opacity=".7" stroke-width="3" stroke-dasharray="9 9"/><path d="${curve((x) => x * x * 0.22, 0, 6.6, 42, 24, 276)}" ${W} stroke-width="6"/><path d="${curve((x) => Math.sqrt(x / 0.22), 0, 7, 42, 24, 276)}" ${W} stroke-width="6" stroke="#b8f5e4" style="stroke:#b8f5e4"/><circle cx="234" cy="${(276 - 25 * 0.22 * 42).toFixed(0)}" r="9" fill="#fff"/><circle cx="${(24 + 25 * 0.22 * 42).toFixed(0)}" cy="66" r="9" fill="#b8f5e4"/>`),
  };
  const slider = (id, a, b, v, st, lab) => `<label class="sl"><span>${lab}</span><input type="range" id="${id}" min="${a}" max="${b}" step="${st}" value="${v}" dir="ltr"></label>`;
  App.demo = {
    1: (el) => { el.innerHTML = App.richGraph(App.plot({ w: [-6, 8, -6, 7], in: ['y>2x-4', 'y<=-0.5x+3'], sx: 1, sy: 1 })); },
    2: (el) => {
      const A = [[2, 3], [1, 4]], B = [[5, 6], [7, 8]], mul = (i, j) => A[i][0] * B[0][j] + A[i][1] * B[1][j];
      const draw = (r, c) => {
        const box = (X, on, tag = 'span') => `<span class="dm">${X.map((R, i) => R.map((v, j) => `<${tag} ${tag === 'button' ? `type="button" data-r="${i}" data-c="${j}"` : ''} class="${on(i, j) ? 'on' : ''}">${v}</${tag}>`).join('')).join('')}</span>`;
        el.innerHTML = `<div class="dcard"><p>اضغط أي عنصر في الناتج لترى كيف حُسب.</p><div class="dmrow" dir="ltr">${box(A, (i) => i === r)}<b>·</b>${box(B, (i, j) => j === c)}<b>=</b>${box([[mul(0, 0), mul(0, 1)], [mul(1, 0), mul(1, 1)]], (i, j) => i === r && j === c, 'button')}</div><div class="dres">${App.rich(`$$${A[r][0]}(${B[0][c]})+${A[r][1]}(${B[1][c]})=${mul(r, c)}$$`)}<span>الصف ${r + 1} من الأولى في العمود ${c + 1} من الثانية</span></div></div>`;
      };
      draw(0, 0); el.onclick = (e) => { const b = e.target.closest('[data-r]'); if (b) { draw(+b.dataset.r, +b.dataset.c); el.querySelector('.dm button.on').focus(); } };
    },
    3: (el) => {
      const draw = (c) => { const f = (x) => x ** 3 - 3 * x + c, d = Math.abs(c) < 2 ? 3 : Math.abs(c) === 2 ? 2 : 1; el.querySelector('.dg').innerHTML = App.richGraph(App.plot({ w: [-4, 4, -8, 8], sx: 1, sy: 2, fn: [[f, -4, 4]] })); el.querySelector('.dres').innerHTML = App.rich(`$f(x)=x^3-3x${c ? (c > 0 ? '+' : '') + c : ''}$`) + `<span>يقطع المنحنى محور x في ${d === 1 ? 'نقطة واحدة' : d === 2 ? 'نقطتين' : '3 نقاط'}</span>`; };
      el.innerHTML = `<div class="dcard"><div class="dg"></div><div class="dres"></div>${slider('dc', -5, 5, 1, 1, 'حرّك الحد الثابت')}</div>`; draw(1); el.querySelector('#dc').oninput = (e) => draw(+e.target.value);
    },
    4: (el) => {
      const draw = (a) => { const b = +(a * a).toFixed(2); el.querySelector('.dg').innerHTML = App.richGraph(App.plot({ w: [-1, 9, -1, 9], sx: 1, sy: 1, fn: [[(x) => x * x, 0, 3], [(x) => Math.sqrt(Math.max(0, x)), 0, 9]], lines: ['y=x'], pts: [[a, b, 'c', `(${a}, ${b})`], [b, a, 'c', `(${b}, ${a})`]] })); el.querySelector('.dres').innerHTML = `<span>الدالة العكسية تبدّل الإحداثيين، فالتمثيلان متناظران حول المستقيم ${App.rich('$y=x$')}</span>`; };
      el.innerHTML = `<div class="dcard"><div class="dg"></div><div class="dres"></div>${slider('dc', 0, 3, 2, 0.5, 'حرّك النقطة')}</div>`; draw(2); el.querySelector('#dc').oninput = (e) => draw(+e.target.value);
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
