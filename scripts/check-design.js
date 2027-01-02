// Aturan desain yang bisa diperiksa mesin. Alasannya ada di design/themes/tandurasa/DESIGN.md.
import { readFileSync, readdirSync } from 'node:fs';

const akar = new URL('../', import.meta.url), baca = f => readFileSync(new URL(f, akar), 'utf8');
const CSS = 'src/lib/assets/style.css', TOKENS = 'design/themes/tandurasa/tokens.json', salah = [];

// Titik tengah tidak dipakai di seluruh proyek; pemisahnya "|".
const berkas = [...readdirSync(akar).filter(f => /\.(md|txt|js|json)$/.test(f) && f !== 'package-lock.json'),
  ...['src', 'tests', 'design', '.agents'].flatMap(d => readdirSync(new URL(d, akar), { recursive: true }).filter(f => /\.(svelte|js|css|html|md|json)$/.test(f)).map(f => d + '/' + f))];
for (const f of berkas) baca(f).split('\n').forEach((l, i) => { if (/\u00b7|\\u00b7|&middot;|&#183;/i.test(l)) salah.push(`${f}:${i + 1} memakai titik tengah, ganti dengan "|"`); });

// tokens.json menyalin blok :root yang pertama. ".5" dan "0.5" dianggap sama.
const rapi = v => String(v).replace(/\s+/g, '').replace(/(?<!\d)\./g, '0.');
const css = baca(CSS), root = css.slice(css.indexOf(':root{'), css.indexOf('\n}'));
const diCss = new Map([...root.matchAll(/--([\w-]+):([^;]+);/g)].map(([, n, v]) => [n, rapi(v)])), diJson = new Map();
for (const grup of Object.values(JSON.parse(baca(TOKENS)))) for (const [n, t] of Object.entries(grup)) if (t.$value) diJson.set(n, rapi(Array.isArray(t.$value) ? `cubic-bezier(${t.$value})` : t.$value));
for (const n of new Set([...diCss.keys(), ...diJson.keys()])) if (diCss.get(n) !== diJson.get(n)) salah.push(`--${n}: ${diCss.get(n) ?? 'tidak ada'} di ${CSS}, ${diJson.get(n) ?? 'tidak ada'} di ${TOKENS}`);

if (salah.length) { console.error(salah.join('\n')); process.exit(1); }
console.log(`Aturan desain lolos (${diCss.size} token, ${berkas.length} file)`);
