/* هل يفهم الموقع ما يكتبه الطالب؟  node tests/answers.mjs */
import { load } from './load.mjs';
const App = load(), D = { type: 'set', list: 1, label: 'المجال', a: [-1, 3, 5] }, R = { type: 'set', a: ['4isqrt(2)', '-4isqrt(2)'], form: 'rad' }, F = { type: 'set', list: 1, a: ['1/2', '-3'] }, N = { label: 'المبلغ بالريال', a: 232500 }, X = { label: r`$x=$`, a: '-3/4' }, G = { label: r`المجال: $x\ge$`, a: 5 }, E = { type: 'expr', label: r`$f^{-1}(x)=$`, a: '(x-3)/2' }, Z = { type: 'expr', label: 'الطرف الأيسر (يساوي صفرًا)', a: 'x^2+5x-14', form: 'expanded' };
function r(s) { return s.raw[0]; }
let bad = 0, n = 0; const t = (f, v, w) => { n++; const g = App.grade(f, v); if (g !== w) { bad++; console.log('✗', JSON.stringify(v), 'المتوقع', w, 'والناتج', g); } };
['{-1,3,5}', '{ -1 , 3 , 5 }', '-1 3 5', '5،3،-1', '−1، ٣، ٥', '{-1;3;5}', '[-1,3,5]', '-1 و 3 و 5', '-1 و3 و5', 'المجال = {-1,3,5}', 'D={-1,3,5}', '- 1 , 3 , 5', '{-1,3,5,3}', '\\{-1,3,5\\}', '{−1,3,5}\\{-1,3,5\\}{−1,3,5}', '-1,3,5.', '3 -1 5', '\u200f{-1,3,5}\u200e', '-1 , 3 5', '-1\n3\n5'].forEach((v) => t(D, [v], v.endsWith('.') ? App.grade(D, [v]) : true));
['3', '{3,5}', '1 3 5', '-1 3 5 7', '-1 3 6'].forEach((v) => t(D, [v], false)); t(D, [''], null); t(D, ['{ }'], null); t(D, ['-1,3,a'], undefined);
t(R, ['4isqrt(2)', '-4isqrt(2)'], true); t(R, ['±4isqrt(2)', ''], true); t(R, ['4isqrt(2), -4isqrt(2)', ''], true); t(R, ['x=±4isqrt(2)', ''], true); t(R, ['4isqrt(2)', ''], null); t(R, ['4isqrt(2)', '4isqrt(2)'], false); t(R, ['+-4isqrt(2)', ''], true);
t({ type: 'set', a: ['3+2i', '3-2i'], form: 'rad' }, ['3 ± 2i', ''], true); t({ type: 'set', a: ['3+2i', '3-2i'], form: 'rad' }, ['3 + 2i , 3 - 2i', ''], true); t({ type: 'set', a: ['3+2i', '3-2i'], form: 'rad' }, ['x = 3 + 2i , x = 3 - 2i', ''], true);
t(F, ['frac(1,2),-3'], true); t(F, ['{frac(1,2) -3}'], true); t(F, ['0.5 , -3'], true); t(F, ['½ -3'], true);
t(N, '232500', true); t(N, '232,500', true); t(N, '232500 ريال', true); t(N, '٢٣٢٥٠٠', true); t(N, '232 500', undefined); t(N, '{232500}', true); t(N, '2,3', undefined);
t(X, '-frac(3,4)', true); t(X, 'x=-frac(3,4)', true); t(X, 'x = -0.75', true); t(X, 'س = -0.75', true); t(X, 'y>2', undefined); t(X, '- 0.75', true); t(X, '(-0.75)', true);
t(G, 'x≥5', true); t(G, 'x>=5', true); t(G, 'x≤5', false); t(G, '5', true); t(G, 'x>5', false);
t(E, 'frac(x-3,2)', true); t(E, 'f^(-1)(x)=frac(x-3,2)', true); t(E, 'y = frac(x - 3,2)', true); t(E, 'frac(x+3,2)', false);
t(Z, 'x^(2)+5x-14=0', true); t(Z, 'x²+5x-14', true); t(Z, 'x^(2) + 5x - 14', true); t(Z, 'x^(2)+5x+14=0', false);
t({ type: 'expr', a: 'abs(x)' }, '|x|', true); t({ type: 'matrix', a: [[1, 2], [3, '1/2']] }, ['1', '2', '3', 'frac(1,2)'], true); t({ type: 'matrix', a: [[1, 2], [3, 4]] }, ['1', '2', '3', '5'], false);
t({ a: 12.5 }, '12.5 ساعة', true); t({ type: 'expr', a: '1+2i', form: 'any' }, '1 + 2 i', true); t({ a: '3/2' }, '1 frac(1,2)', true);
console.log(bad ? `فشل ${bad} من ${n}` : `فهم كل الكتابات: ${n}`); process.exit(bad ? 1 : 0);
