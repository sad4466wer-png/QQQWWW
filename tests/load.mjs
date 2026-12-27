// يحمّل ملفات الموقع بترتيب index.html نفسه داخل Node
import fs from 'fs'; import path from 'path'; import vm from 'vm'; import { fileURLToPath } from 'url';
export const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
export function load() {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  globalThis.window = globalThis; globalThis.matchMedia ??= () => ({ matches: false }); globalThis.document = { compatMode: 'CSS1Compat', addEventListener() {} };
  const run = (f) => vm.runInThisContext(fs.readFileSync(path.join(root, f), 'utf8'), f);
  const files = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]).filter((f) => !f.endsWith('app.js'));
  for (const f of files) run(f);
  if (!globalThis.katex && globalThis.window) globalThis.katex = window.katex;
  return globalThis.App;
}
