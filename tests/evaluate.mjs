/* حاسبة مستقلة عن الموقع: تحسب العبارات بالأعداد المركبة لتراجع نتائج assets/js/expr.js */
const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], div = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return mul(a, [b[0] / d, -b[1] / d]); };
const isR = (z) => Math.abs(z[1]) < 1e-12;
const power = (a, b) => { // الأس عدد حقيقي
  const p = b[0]; if (!isR(b)) return [NaN, NaN]; if (Number.isInteger(p)) { let r = [1, 0]; for (let k = 0; k < Math.abs(p); k++) r = mul(r, a); return p < 0 ? div([1, 0], r) : r; }
  if (isR(a) && a[0] < 0) for (const q of [3, 5, 7, 9, 11]) { const t = p * q; if (Math.abs(t - Math.round(t)) < 1e-9) return [(Math.round(t) % 2 ? -1 : 1) * (-a[0]) ** p, 0]; }
  const m = Math.hypot(...a) ** p, t = Math.atan2(isR(a) ? 0 : a[1], a[0]) * p; return a[0] || a[1] ? [m * Math.cos(t), m * Math.sin(t)] : [0, 0];
};
/** يحسب نص عبارة عند قيم معطاة للمتغيرات: { x: 2 } */
export const calc = (src, vars = {}) => {
  const T = String(src).replace(/\s/g, '').match(/sqrt|root|abs|frac|\d+\.?\d*|\.\d+|[a-zA-Z]|[-+*/^(),]/g) || []; let i = 0;
  if (T.join('') !== String(src).replace(/\s/g, '')) throw new Error('رمز مجهول ' + src);
  const args = () => { i++; const L = [sum()]; while (T[i] === ',') { i++; L.push(sum()); } if (T[i++] !== ')') throw new Error('قوس ' + src); return L; };
  const atom = () => { const t = T[i++]; if (t === undefined) throw new Error('نهاية مفاجئة ' + src); if (/^[\d.]/.test(t)) return [+t, 0]; if (t === '(') { i--; return args()[0]; }
    if (t === 'sqrt') return power(args()[0], [0.5, 0]); if (t === 'abs') return [Math.hypot(...args()[0]), 0]; if (t === 'frac') { const [a, b] = args(); return div(a, b); }
    if (t === 'root') { const [n, a] = args(); return power(a, [1 / n[0], 0]); } if (t === 'i') return [0, 1]; if (/[a-zA-Z]/.test(t)) return t in vars ? (Array.isArray(vars[t]) ? vars[t] : [vars[t], 0]) : [NaN, NaN]; throw new Error('عبارة ' + src); };
  const signed = () => (T[i] === '-' ? (i++, mul([-1, 0], signed())) : T[i] === '+' ? (i++, signed()) : raised());
  const raised = () => { const a = atom(); if (T[i] !== '^') return a; i++; return power(a, signed()); };
  const prod = () => { let a = signed(); for (;;) { if (T[i] === '*') { i++; a = mul(a, signed()); } else if (T[i] === '/') { i++; a = div(a, signed()); } else if (T[i] && !/^[-+^),]$/.test(T[i])) a = mul(a, raised()); else return a; } };
  const sum = () => { let a = prod(); while (T[i] === '+' || T[i] === '-') { const s = T[i++] === '+' ? 1 : -1, b = prod(); a = [a[0] + s * b[0], a[1] + s * b[1]]; } return a; };
  const v = sum(); if (i < T.length) throw new Error('بقية ' + src); return v;
};
export const eqz = (a, b, e = 1e-7) => Math.hypot(a[0] - b[0], a[1] - b[1]) <= e * (1 + Math.hypot(...a));
export const names = (s) => [...new Set((String(s).replace(/sqrt|root|abs|frac/g, '').match(/[a-hj-zA-Z]/g) || []))].sort();
const P = [0.83, 1.71, 2.37, 3.9, -0.77, -1.43, -2.9];
/** هل العبارتان متساويتان؟ */
export const equal = (a, b, pos) => { const N = [...new Set([...names(a), ...names(b)])]; let good = 0; for (let k = 0; k < P.length; k++) { const v = Object.fromEntries(N.map((n, j) => [n, (pos ? Math.abs : Number)(P[(k + 3 * j) % 7] + 0.11 * j)])), x = calc(a, v), y = calc(b, v); if (![...x, ...y].every(Number.isFinite)) continue; if (!/i/.test((a + ' ' + b).replace(/sqrt|root|abs|frac/g, '')) && !isR(x)) continue; if (!eqz(x, y)) return false; good++; } return good > (N.length ? 1 : 0); };
/** معادلة كاملة أو كثيرة حدود تساوي صفرًا: الفرق بين طرفيها */
export const residual = (e, v) => { const [a, b = '0'] = e.split('='), x = calc(a, v), y = calc(b, v); return Math.hypot(x[0] - y[0], x[1] - y[1]) / (1 + Math.hypot(...x)); };
/** جذور كثيرة حدود عدديًا (دوراند-كيرنر) */
export const zeros = (A) => { const n = A.length - 1, c = A.map((x) => x / A[0]), f = (z) => c.reduce((s, k) => { const m = mul(s, z); return [m[0] + k, m[1]]; }, [0, 0]); let Z = Array.from({ length: n }, (_, k) => { const t = (2 * Math.PI * k) / n + 0.4, R = 1 + Math.max(...c.slice(1).map(Math.abs)) ** 0.6; return [R * Math.cos(t), R * Math.sin(t)]; }); for (let s = 0; s < 400; s++) Z = Z.map((z, k) => { const d = Z.reduce((q, w, j) => (j === k ? q : mul(q, [z[0] - w[0], z[1] - w[1]])), [1, 0]), e = div(f(z), d); return [z[0] - e[0], z[1] - e[1]]; }); return Z; };
/** يحوّل TeX عدديًا إلى عبارة، أو null إذا كان فيه غير الأعداد */
export const numeric = (t) => {
  let s = t.replace(/\\left|\\right|\\!|\\,|\\;|\\quad|\\qquad|\\big|\\Big/g, '').replace(/\\h\b/g, '').replace(/\\cdot|\\times/g, '*').replace(/\\div/g, '/').replace(/\\[dt]?frac\s*(\d)\s*(\d)/g, '((($1)/($2)))').replace(/\\[dt]?frac\s*(\d)\{/g, '\\frac{$1}{');
  for (let k = 0; k < 12 && /\\frac|\\sqrt|\{/.test(s); k++) s = s.replace(/\\frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, '(($1)/($2))').replace(/\\sqrt\[(\d+)\]\s*\{([^{}]*)\}/g, 'root($1,$2)').replace(/\\sqrt\s*\{([^{}]*)\}/g, 'sqrt($1)').replace(/\\sqrt\s*(\d)/g, 'sqrt($1)').replace(/(^|[^c\]t}])\{([^{}]*)\}/g, '$1($2)').replace(/\^\{([^{}]*)\}/g, '^($1)');
  s = s.replace(/\s/g, ''); return !s || /[\\{}|[\]&:<>]/.test(s) || /[a-zA-Z]/.test(s.replace(/sqrt|root/g, '')) || /,/.test(s.replace(/root\(\d+,/g, '')) || !/\d/.test(s) ? null : s.replace(/(\d+)\(\(\((\d)\)\/\((\d)\)\)\)/g, '($1+$2/$3)');
};
