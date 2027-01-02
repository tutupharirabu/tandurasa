/* Dasar ilustrasi isometrik krayon: proyeksi 2:1, tepi digores, goresan, potongan di bidang tanah.
   Sebuah bingkai adalah daftar [kunci, d, warna, opasitas] menurut urutan lukis. */
import { rng } from '../flowers/flower3d.js';
import { shift } from '../flowers/genes.js';

const R2 = Math.SQRT1_2, TAU = Math.PI * 2;

export const tambah = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const kurang = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const kali = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
export const titik = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const silang = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const satu = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const antara = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/* sumbu di lantai dilihat dari layar: KANAN mendatar di layar, DEPAN mendekati penonton */
export const KANAN = [R2, R2, 0], DEPAN = [R2, -R2, 0], ATAS = [0, 0, 1];
export const PANDANG = satu([2, -2, 4 * .447]); // arah ke penonton

/* d ditulis dalam bilangan bulat seperempat satuan: mengubah pecahan menjadi teks adalah biaya terbesar tiap bingkai.
   Pemakai membungkus path-nya dalam <g transform="scale(.25)">. */
export const SKALA = 4;
const X = .894 * SKALA, Y = .447 * SKALA;
export const layar = p => [(p[0] + p[1]) * .894, (p[0] - p[1]) * .447 - p[2]]; // titik di layar dalam satuan dunia

/* poligon-poligon 3D menjadi satu atribut d */
export function jalur(daftar) {
  let d = '';
  for (const pts of daftar) {
    if (pts.length < 3) continue;
    for (let i = 0; i < pts.length; i++) { const p = pts[i]; d += (i ? 'L' : 'M') + Math.round((p[0] + p[1]) * X) + ' ' + Math.round((p[0] - p[1]) * Y - p[2] * SKALA); }
    d += 'Z';
  }
  return d;
}

/* Membuang bagian poligon yang `sisa`-nya negatif; bawaannya yang di bawah bidang tanah (z < 0). */
export const diAtasTanah = p => p[2];
export function potong(pts, sisa = diAtasTanah) {
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length], u = sisa(a), v = sisa(b);
    if (u >= 0) out.push(a);
    if (u >= 0 === v >= 0) continue;
    // tebakan lurus sudah tepat untuk bidang; untuk batas melengkung dipersempit dengan bagi dua
    let t = u / (u - v), bawah = 0, atas = 1, titik = antara(a, b, t);
    for (let k = 0; k < 10; k++) {
      const w = sisa(titik);
      if (Math.abs(w) < .05) break;
      if (w >= 0 === u >= 0) bawah = t; else atas = t;
      t = (bawah + atas) / 2; titik = antara(a, b, t);
    }
    out.push(titik);
  }
  return out;
}

/* ---------- gambar krayon di bidang datar (2D), dipetakan ke 3D saat dilukis ---------- */
export const lingkar = (r, n = 24, x = 0, y = 0) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * TAU) * r, y + Math.sin(i / n * TAU) * r]);

/* tepi yang tidak rata: titik antara digoyang tegak lurus terhadap tepinya. `terbuka` tidak menutup dari titik akhir ke awal. */
export function kasar(pts, amp, seed, langkah = 8, terbuka = false) {
  const R = rng(seed), out = [];
  for (let i = 0; i < pts.length - terbuka; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, n = Math.max(1, Math.round(l / langkah));
    for (let k = 0; k < n; k++) { const t = k / n, g = (R() - .5) * amp; out.push([a[0] + dx * t - dy / l * g, a[1] + dy * t + dx / l * g]); }
  }
  if (terbuka) out.push(pts.at(-1));
  return out;
}

function didalam(pts, x, y) {
  let ya = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const a = pts[i], b = pts[j];
    if (a[1] > y !== b[1] > y && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) ya = !ya;
  }
  return ya;
}

/* Goresan pendek yang seluruhnya di dalam bentuk. Hasil: [gelap, terang], tiap goresan sebuah poligon. */
export function gores(pts, { seed, tiap = 90, arah = () => 0, panjang = [7, 24], lebar = [1, 2.8], sebar = .25 }) {
  const R = rng(seed), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  let luas = 0; pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length]; luas += a[0] * b[1] - b[0] * a[1]; });
  const n = Math.round(Math.abs(luas) / 2 / tiap), out = [[], []];
  for (let buat = 0, coba = 0; buat < n && coba < n * 8; coba++) {
    const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0), sudut = arah(x, y) + (R() - .5) * sebar;
    const l = panjang[0] + R() * (panjang[1] - panjang[0]), w = lebar[0] + R() * (lebar[1] - lebar[0]), nada = R() < .55 ? 0 : 1;
    const c = Math.cos(sudut), s = Math.sin(sudut), nx = -s * w / 2, ny = c * w / 2;
    const muat = t => { const px = x + c * t, py = y + s * t; return didalam(pts, px + nx, py + ny) && didalam(pts, px - nx, py - ny); };
    if (!muat(0)) continue;
    let a = -l / 2, b = l / 2;
    while (a < 0 && !muat(a)) a += 1.5;
    while (b > 0 && !muat(b)) b -= 1.5;
    if (b - a < Math.min(5, panjang[0])) continue;
    const di = (t, k) => [x + c * t + nx * k, y + s * t + ny * k], m = (a + b) / 2;
    out[nada].push([di(a, .4), di(m, 1), di(b, .3), di(b, -.3), di(m, -1), di(a, -.4)]);
    buat++;
  }
  return out;
}

/* satu goresan lipatan dari a ke b */
export function lipat(a, b, w) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * w / 2, ny = dx / l * w / 2, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  return [[a[0] + nx * .5, a[1] + ny * .5], [m[0] + nx, m[1] + ny], b, [m[0] - nx, m[1] - ny], [a[0] - nx * .5, a[1] - ny * .5]];
}

export const gelap = w => shift(w, -.085, 1.05), terang = w => shift(w, .07, .9);

/* Permukaan datar: isi satu warna palet plus goresan turunannya. `bentuk` boleh berisi beberapa poligon. */
export function bidang(bentuk, warna, opsi) {
  const g = [[], []];
  bentuk.forEach((p, i) => gores(p, { ...opsi, seed: opsi.seed + i * 7 }).forEach((s, k) => g[k].push(...s)));
  return { bentuk, warna, gores: g, gelap: opsi.gelap || gelap(warna), terang: opsi.terang || terang(warna) };
}

/* f memetakan titik 2D ke 3D; `sisa` (lihat potong) membuang yang tersembunyi sebelum diproyeksikan */
export function lukis(out, kunci, b, f, sisa) {
  const p = sisa ? poli => potong(poli.map(f), sisa) : poli => poli.map(f);
  out.push([kunci, jalur(b.bentuk.map(p)), b.warna, 1]);
  if (b.gores[0].length) out.push([kunci + '-g', jalur(b.gores[0].map(p)), b.gelap, .7]);
  if (b.gores[1].length) out.push([kunci + '-t', jalur(b.gores[1].map(p)), b.terang, .65]);
}

/* ---------- waktu ---------- */
export const jepit = p => p < 0 ? 0 : p > 1 ? 1 : p;
export const lurus = p => p;
export const masuk = p => p * p * p;
export const keluar = p => 1 - (1 - p) ** 3;
export const mulus = p => p < .5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2;
export const lewat = p => 1 + 2.6 * (p - 1) ** 3 + 1.6 * (p - 1) ** 2; // sedikit kebablasan lalu kembali
export const bagian = (t, a, b, e = lurus) => e(jepit((t - a) / (b - a)));
/* goyangan yang mereda: nol persis sebelum `mulai` dan sesudah `mulai + lama` */
export const goyang = (t, mulai, lama, ayun = 3) => { const p = (t - mulai) / lama; return p <= 0 || p >= 1 ? 0 : Math.sin(p * Math.PI * ayun) * (1 - p) ** 2; };
/* nilai menurut kunci [waktu, nilai, easing menuju nilai itu] */
export function kunci(t, daftar) {
  if (t <= daftar[0][0]) return daftar[0][1];
  for (let i = 1; i < daftar.length; i++) {
    const [b, v, e = mulus] = daftar[i];
    if (t <= b) { const [a, u] = daftar[i - 1]; return u + (v - u) * e((t - a) / (b - a)); }
  }
  return daftar.at(-1)[1];
}
export const bungkus = (t, lama) => ((t % lama) + lama) % lama;
