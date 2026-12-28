// Builds docs/ (what GitHub Pages serves) and keeps the code files of the last few versions: a page that is still open, or cached,
// from before a publish asks for ITS OWN level 19 file, and it must still be there (on 2026-12-28 it was not: "No se pudo cargar").
import { execSync } from 'child_process'; import fs from 'fs';
const D = 'docs/assets/', KEEP = 'docs/assets/viejos.json', js = () => fs.readdirSync(D).filter(f => f.endsWith('.js'));
const list = fs.existsSync(KEEP) ? JSON.parse(fs.readFileSync(KEEP, 'utf8')) : [], old = Object.fromEntries(js().map(f => [f, fs.readFileSync(D + f)]));
execSync('npx tsc --noEmit && npx vite build --outDir docs --emptyOutDir', { stdio: 'inherit' });
const now = js(), known = new Set(list.flat()), last = Object.keys(old).filter(f => !known.has(f) && !now.includes(f)), all = [...(last.length ? [last] : []), ...list].map(v => v.filter(f => !now.includes(f))).filter(v => v.length).slice(0, 4);
for (const f of all.flat()) if (old[f]) fs.writeFileSync(D + f, old[f]);
fs.writeFileSync(KEEP, JSON.stringify(all));
