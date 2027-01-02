/* Bentuk 3D untuk bunga di luar katalog, dipilih menurut marga lalu suku. Pendekatan yang disetel dengan mata, bukan hasil pindaian.
 Warnanya hanya untuk gambar pilihan; bunga dari foto memakai warna fotonya. */
import { makeGenome as G } from './data.js';

const RUMPUT = { leafL: .62, leafW: .07 }; // daun panjang tanaman berumbi
const terompet = o => G({ n: 5, wid: .66, p: .9, q: 5, r: .3, elev: 1.25, curl: 1.4, cup: .05, ruf: .12, tw: .04, r0: .07, pat: 'eye', eye: .34, mix: .85, cr: .06, ...o });
const kumpul = o => G({ susun: 2, m: 20, lb: .5, uk: .34, cap: .5, nod: .55, stem: 1.7, cr: .1, elev: .15, curl: .2, r0: .04, ...o });
const tandan = o => G({ susun: 1, m: 30, tg: 1.35, lb: .16, uk: .28, nod: .06, stem: 1.15, cr: .1, elev: .5, curl: .5, r0: .04, ...o });

export const BENTUK_LAIN = {
  // bergerombol
  bugenvil: kumpul({ n: 3, m: 11, lb: .46, uk: .62, cap: .6, wid: .46, p: .62, q: 2.6, r: .62, elev: .72, curl: .12, cup: .3, pat: 'vein', c: ['#D6248A', '#EE5BAE', '#8E1460'], cc: ['#FBF0D0', '#F5DE9A'], seed: 301 }),
  hortensia: kumpul({ n: 4, m: 52, lb: .66, uk: .27, cap: .66, wid: .5, p: .6, q: 4, r: .42, c: ['#7C9BE8', '#A9BEF5', '#5A6FC4'], cc: ['#E8EEFB', '#C9D6F7'], leafW: .4, seed: 302 }),
  asoka: kumpul({ n: 4, m: 44, lb: .62, uk: .25, cap: .5, wid: .27, p: .5, q: 2, r: .8, c: ['#E8431F', '#F7703A', '#A8240F'], cc: ['#F9B61E', '#F9D25A'], leafW: .3, seed: 303 }),
  tembelekan: kumpul({ n: 5, m: 30, lb: .42, uk: .2, cap: .42, wid: .5, p: .6, q: 5, r: .4, c: ['#F58A12', '#F9C531', '#E0452B'], cc: ['#E0342B', '#F9C531'], seed: 304 }),
  geranium: kumpul({ n: 5, m: 18, lb: .52, uk: .36, cap: .5, gagang: 1, wid: .38, p: .75, q: 4, r: .4, c: ['#E2324A', '#F2667A', '#8E1024'], cc: ['#FBE3E0', '#F5A8A8'], leafW: .4, seed: 305 }),
  azalea: kumpul({ n: 5, m: 9, lb: .5, uk: .56, cap: .55, wid: .5, p: .7, q: 4, r: .42, elev: .8, curl: 1.05, ruf: .14, pat: 'spot', c: ['#EC5FA3', '#F79AC6', '#A3165E'], cc: ['#F9D9E8', '#C2255C'], ctr: 'throat', seed: 306 }),
  sakura: kumpul({ n: 5, m: 7, lb: .56, uk: .42, cap: .6, gagang: 1, wid: .42, p: .7, q: 5, r: .4, notch: .14, elev: .25, c: ['#F9D3DF', '#FBE8EE', '#E88AA8'], cc: ['#F5B322', '#E8607F'], leafW: .16, seed: 307 }),
  bungur: kumpul({ n: 6, m: 14, lb: .56, uk: .5, cap: .7, wid: .36, p: 1.5, q: 5, r: .35, ruf: .26, elev: .2, c: ['#C04FC2', '#DB82DC', '#7A1F86'], cc: ['#F9C531', '#F5DE7A'], seed: 308 }),
  salib: kumpul({ n: 4, m: 24, lb: .5, uk: .28, cap: .5, gagang: 1, wid: .42, p: .8, q: 5, r: .35, c: ['#F7D21E', '#FBE45A', '#D9A812'], cc: ['#B9CB45', '#8A9A2D'], seed: 309 }),
  payung: kumpul({ n: 5, m: 70, lb: .82, uk: .105, cap: .3, pipih: .8, gagang: 1, nod: .45, wid: .5, p: .7, q: 5, r: .4, c: ['#FBFAF4', '#FFFFFF', '#DDE8C4'], cc: ['#E3EBC0', '#C9D690'], leafW: .1, seed: 310 }),
  agapantus: kumpul({ n: 6, m: 24, lb: .72, uk: .36, cap: .62, gagang: 1, nod: .3, wid: .2, p: .6, q: 2.6, r: .6, elev: .95, curl: .8, pat: 'vein', c: ['#6F86E0', '#96A9EE', '#3B4BB0'], cc: ['#F5F0FF', '#4C5FC0'], stem: 1.8, ...RUMPUT, seed: 311 }),
  bawang: kumpul({ n: 6, m: 88, lb: .6, uk: .17, cap: 1, nod: .2, wid: .22, p: .5, q: 2, r: .8, c: ['#A95FD0', '#C48AE0', '#6B2A96'], cc: ['#DDB8EE', '#8A45B0'], stem: 2, ...RUMPUT, seed: 312 }),
  kancing: kumpul({ n: 4, m: 88, lb: .4, uk: .2, cap: 1, nod: .3, wid: .3, p: .5, q: 1.8, r: .9, elev: .9, curl: .3, c: ['#C2257C', '#E05AA8', '#7A1048'], cc: ['#F9D25A', '#E05AA8'], seed: 313 }),
  putrimalu: kumpul({ n: 3, m: 80, lb: .1, uk: .56, cap: .92, nod: .4, wid: .02, p: .2, q: 6, r: .4, elev: 1.42, curl: .05, r0: .05, ruf: 0, cr: .04, c: ['#EC7FC0', '#F7B0DA', '#C24A96'], cc: ['#F9D9EC', '#F5E08A'], leafW: .1, seed: 314 }),
  widuri: kumpul({ n: 5, m: 16, lb: .52, uk: .36, cap: .5, gagang: 1, wid: .32, p: .5, q: 2.2, r: .7, elev: .3, ctr: 'corong', cr: .3, c: ['#C9B5EC', '#E3D6F7', '#8A62C0'], cc: ['#8A62C0', '#F5EFFF'], leafW: .4, seed: 315 }),
  // tandan
  lavender: tandan({ n: 5, m: 60, tg: 1.15, lb: .12, uk: .2, wid: .32, p: .6, q: 3, r: .5, elev: .8, c: ['#7A62CC', '#A08BE4', '#432F96'], cc: ['#B9A2F2', '#5B3FB8'], leafW: .07, leafL: .5, stem: 1.4, seed: 321 }),
  salvia: tandan({ n: 5, zyg: 1, m: 34, tg: 1.4, lb: .14, uk: .34, wid: .24, p: .6, q: 3, r: .5, elev: 1.05, curl: .7, c: ['#D9241C', '#EE5040', '#8E1014'], cc: ['#8E1014', '#F2766A'], seed: 322 }),
  lupin: tandan({ n: 3, m: 74, tg: 1.5, lb: .2, uk: .26, wid: .5, p: .6, q: 3, r: .45, elev: 1, curl: .1, cup: .6, c: ['#6A55CC', '#E88AC0', '#F5EFFF'], cc: ['#F5EFFF', '#F9C531'], seed: 323 }),
  delfinium: tandan({ n: 5, m: 34, tg: 1.55, lb: .22, uk: .38, wid: .42, p: .65, q: 4, r: .45, elev: .3, c: ['#3F62D0', '#6F8EEA', '#22318A'], cc: ['#FBFAF4', '#DDE3FB'], seed: 324 }),
  digitalis: tandan({ n: 5, m: 22, tg: 1.6, lb: .14, uk: .42, naik: -.55, wid: .74, p: .5, q: 8, r: .2, elev: 1.45, curl: .35, r0: .05, pat: 'spot', c: ['#D060B0', '#EBA0D4', '#7A1F66'], cc: ['#FBF0F8', '#7A1F66'], seed: 325 }),
  hiasin: tandan({ n: 6, m: 38, tg: .95, lb: .26, uk: .36, runcing: .3, kuncup: .3, wid: .2, p: .6, q: 2.4, r: .7, elev: .7, curl: 1.3, c: ['#7A6AE0', '#A79BF2', '#4A38B0'], cc: ['#C9C0F9', '#5B4AC0'], stem: .9, ...RUMPUT, leafW: .11, seed: 326 }),
  jengger: tandan({ n: 4, m: 90, tg: 1.2, lb: .2, uk: .3, runcing: .7, kuncup: .1, naik: 1.5, wid: .16, p: .4, q: 1.6, r: .9, elev: 1.1, curl: .2, c: ['#D9246A', '#F25A8E', '#8E1040'], cc: ['#F25A8E', '#F9A3C0'], seed: 327 }),
  sikatbotol: tandan({ n: 7, m: 70, tg: 1.15, lb: .06, uk: .5, runcing: .15, kuncup: .1, naik: .15, wid: .018, p: .2, q: 6, r: .4, elev: 1.2, curl: .1, ruf: 0, cr: .04, c: ['#D9241C', '#F04A38', '#A3140F'], cc: ['#F9C531', '#D9241C'], leafW: .06, leafL: .5, seed: 328 }),
  gladiol: tandan({ susun: 3, n: 6, m: 9, tg: 1.6, lb: .16, uk: .58, wid: .36, p: .6, q: 3, r: .5, elev: .8, curl: .9, ruf: .12, pat: 'eye', eye: .3, c: ['#F2708A', '#F9A8B8', '#FBF0D9'], cc: ['#FBF3D6', '#B02A4A'], ...RUMPUT, leafW: .1, seed: 329 }),
  helikonia: tandan({ susun: 3, n: 1, m: 9, tg: 1.6, lb: .02, uk: .8, runcing: .55, kuncup: 0, naik: .55, wid: .26, p: .55, q: 1.6, r: 1, elev: 1.5, curl: -.2, cup: 1.1, pat: 'edge', c: ['#E0301E', '#F9C531', '#F2603A'], cc: ['#2F9A5A', '#F9C531'], cr: .03, leafW: .5, leafL: .5, seed: 330 }),
  // tunggal
  terompet: terompet({ c: ['#7B4AD0', '#9C74E4', '#F7F0FF'], cc: ['#FBF3D0', '#F5E08A'], seed: 341 }),
  kecubung: terompet({ len: 1.75, wid: .68, q: 9, elev: 1.42, curl: .95, nod: 2.7, pat: 'vein', c: ['#FBF6E4', '#FFFDF5', '#D9D9A0'], cc: ['#F5E3A0', '#D9C46A'], stem: 2.45, leafW: .34, seed: 342 }),
  lonceng: terompet({ len: .8, wid: .36, elev: 1.5, curl: .75, q: 5, r: .5, nod: 2.25, pat: 'vein', p: .35, cup: .35, r0: .1, c: ['#6A6FE0', '#8F94F0', '#4A48B8'], cc: ['#FBF9F0', '#DDDDF9'], stem: 2.1, seed: 343 }),
  anturium: G({ n: 1, wid: .66, p: .38, q: 2, r: .85, len: 1.5, elev: .12, curl: .25, cup: .12, ruf: .02, tw: 0, r0: -.5, jit: .001, pat: 'plain', c: ['#D9201E', '#EE4A3A', '#A30F14'], ctr: 'spadix', cr: .12, cc: ['#F9D25A', '#F5B322'], sepal: 0, nod: 1, stem: 1.95, leafW: .42, seed: 344 }),
  kala: G({ n: 1, wid: .56, p: .35, q: 1.8, r: .95, len: 1.35, elev: 1.15, curl: .6, cup: 1.25, ruf: .02, tw: 0, r0: -.12, jit: .001, pat: 'plain', c: ['#FBFAF4', '#FFFFFF', '#E3E8C9'], ctr: 'spadix', cr: .1, cc: ['#F9C531', '#F5A81C'], sepal: 0, nod: .5, stem: 2, leafW: .34, seed: 345 }),
  amarilis: G({ n: 6, wid: .36, p: .55, q: 2.8, r: .6, len: 1.1, elev: .72, curl: .85, pat: 'vein', c: ['#D9301E', '#EE5A44', '#FBF0E0'], ctr: 'column', cr: .08, cc: ['#F9D9C0', '#F9C531'], nod: 1.15, stem: 2.1, ...RUMPUT, seed: 346 }),
  narsis: G({ n: 6, wid: .34, p: .6, q: 2.6, r: .6, elev: .1, curl: .1, ctr: 'corong', cr: .26, c: ['#FBE14A', '#FDEB85', '#E8B81E'], cc: ['#F58A12', '#F9B61E'], nod: 1.2, stem: 2, ...RUMPUT, seed: 347 }),
  iris: G({ n: 3, layers: 2, wid: .42, p: .8, q: 3.4, r: .42, elev: .02, curl: .95, rise: 1.35, shrink: .12, ruf: .14, pat: 'eye', eye: .3, c: ['#5A48C0', '#8272DC', '#F9D25A'], ctr: 'throat', cr: .06, cc: ['#F9C531', '#F5E08A'], nod: .5, stem: 2, ...RUMPUT, seed: 348 }),
  kecombrang: G({ n: 9, layers: 6, len: 1.02, wid: .22, p: .5, q: 2, r: .75, elev: .15, curl: .55, rise: 1.25, shrink: .5, r0: .16, thin: .3, c: ['#E2355E', '#F4708C', '#FBE3E0'], cc: ['#F9C531', '#E2355E'], cr: .1, nod: .6, stem: 2, leafW: .3, leafL: .5, seed: 349 }),
  tunjung: G({ n: 9, layers: 4, len: 1, wid: .19, p: .5, q: 2, r: .8, elev: .2, curl: .1, cup: .4, rise: .9, shrink: .32, r0: .12, c: ['#B78AE8', '#D9BDF5', '#8A5BD0'], ctr: 'ring', cr: .2, cc: ['#F9C531', '#F5A81C'], leafW: .42, stem: 2, seed: 350 }),
  cempaka: G({ n: 6, layers: 2, len: 1.05, wid: .34, p: .9, q: 3, r: .5, elev: .75, curl: -.1, cup: .7, rise: .4, shrink: .15, c: ['#FBF3E8', '#F7D9E2', '#E8A0B8'], ctr: 'ring', cr: .14, cc: ['#C9D690', '#E88AA0'], nod: .65, leafW: .3, seed: 351 }),
  popi: G({ n: 4, layers: 2, wid: .62, p: .7, q: 5, r: .35, elev: .55, curl: .3, cup: .35, ruf: .2, rise: .25, shrink: .15, pat: 'eye', eye: .2, c: ['#E0301E', '#F2553A', '#1F1218'], ctr: 'ring', cr: .2, cc: ['#2B1826', '#5A3A4A'], leafW: .12, seed: 352 }),
  anyelir: G({ n: 9, layers: 5, len: .88, wid: .3, p: .9, q: 7, r: .25, notch: .2, elev: .2, curl: .35, ruf: .32, rise: 1.15, shrink: .4, thin: .3, c: ['#EC5F8E', '#F79ABA', '#B02A5A'], cc: ['#EC5F8E', '#F79ABA'], cr: .05, leafW: .06, leafL: .5, seed: 353 }),
  violces: G({ n: 5, zyg: 1, len: .85, wid: .42, p: .6, q: 5, r: .35, elev: .06, curl: .1, ruf: .08, pat: 'eye', eye: .46, c: ['#6A3CC0', '#F9C531', '#2B1040'], mix: 1.05, cc: ['#F9C531', '#FBF3D0'], cr: .07, stem: 1.6, seed: 354 }),
  telang: G({ n: 1, layers: 2, len: 1.15, wid: .62, p: .6, q: 4, r: .4, elev: .35, curl: .1, cup: .1, rise: .5, shrink: .5, r0: -.15, jit: .001, pat: 'eye', eye: .42, c: ['#2F3FC4', '#4F62E0', '#FBF3D0'], cc: ['#FBF3D0', '#F5E08A'], cr: .06, sepal: 0, nod: .95, stem: 1.8, leafW: .2, seed: 355 }),
  flamboyan: G({ n: 5, wid: .36, p: 1.5, q: 6, r: .3, ruf: .2, elev: .3, curl: .45, pat: 'eye', eye: .4, mix: .8, c: ['#E8351C', '#F5642E', '#F9B61E'], ctr: 'ring', cr: .2, cc: ['#D9301E', '#F9C531'], leafW: .1, seed: 356 }),
  markisa: G({ n: 10, layers: 1, wid: .19, p: .5, q: 2.4, r: .6, elev: .05, curl: .15, c: ['#D9D0F2', '#F5F0FC', '#A892DC'], ctr: 'ring', cr: .42, cc: ['#5B3FB8', '#C9D26A'], seed: 357 }),
  kamelia: G({ n: 7, layers: 7, len: .9, wid: .44, p: .55, q: 4, r: .42, elev: .1, curl: .3, cup: .35, rise: 1.3, shrink: .62, r0: .08, thin: .3, c: ['#E8587A', '#F4889F', '#B02A4A'], cc: ['#F9C531', '#E8587A'], cr: .06, leafW: .28, seed: 358 }),
  kastuba: G({ n: 7, layers: 3, len: 1.1, wid: .27, p: .45, q: 1.7, r: .95, elev: .12, curl: .25, rise: .35, shrink: .5, pat: 'vein', c: ['#D9201E', '#EE4030', '#8E0F14'], ctr: 'disc', cr: .13, cc: ['#C9CB45', '#F9C531'], leafW: .3, seed: 359 }),
  wijayakusuma: G({ n: 13, layers: 4, len: 1.1, wid: .13, p: .5, q: 1.8, r: .85, elev: .35, curl: .25, rise: .75, shrink: .25, c: ['#FBFAF4', '#FFFFFF', '#E8E3B0'], ctr: 'ring', cr: .22, cc: ['#F9E27A', '#F5DE9A'], stem: 1.7, leafW: .24, seed: 360 }),
  anemon: G({ n: 8, layers: 1, wid: .36, p: .6, q: 3.4, r: .45, elev: .3, curl: .2, cup: .25, pat: 'eye', eye: .2, c: ['#5F62D0', '#8A8CE6', '#FBFAF4'], ctr: 'ring', cr: .22, cc: ['#231A3A', '#4A3A7A'], leafW: .14, seed: 361 }),
  begonia: G({ n: 4, len: .85, wid: .46, p: .5, q: 4, r: .4, elev: .15, curl: .15, zyg: 1, c: ['#F2708A', '#F9A3B4', '#D9405E'], ctr: 'ring', cr: .13, cc: ['#F9C531', '#F5DE7A'], stem: 1.7, leafW: .44, seed: 362 }),
  senggani: G({ n: 5, wid: .42, p: .7, q: 4, r: .42, elev: .12, curl: .12, c: ['#A83CB8', '#C468D0', '#6B1A7A'], ctr: 'ring', cr: .2, cc: ['#F9D25A', '#7A1F86'], seed: 363 }),
  krokot: G({ n: 6, layers: 4, len: .86, wid: .44, p: .7, q: 5, r: .35, notch: .08, elev: .2, curl: .2, rise: .95, shrink: .4, c: ['#F2408A', '#F97AAE', '#F9D25A'], ctr: 'ring', cr: .14, cc: ['#F9C531', '#F5DE7A'], stem: 1.5, leafW: .06, seed: 364 }),
  daisi: G({ n: 24, layers: 1, len: .85, wid: .08, p: .5, q: 5, r: .4, elev: .1, curl: .15, r0: .24, c: ['#FBFAF4', '#FFFFFF', '#E3E3D6'], ctr: 'disc', cr: .28, cc: ['#F9B61E', '#F9D25A'], leafW: .12, seed: 365 }),
  krisan: G({ n: 20, layers: 8, len: .95, wid: .09, p: .6, q: 4, r: .45, elev: .05, curl: -.2, cup: .7, rise: 1.4, shrink: .55, thin: .5, r0: .1, c: ['#F5B31E', '#F9CF4A', '#C87A12'], cc: ['#E8A012', '#F9C531'], cr: .06, leafW: .22, seed: 366 }),
  tapakliman: G({ n: 24, layers: 6, len: .85, wid: .05, p: .4, q: 5, r: .3, elev: .5, curl: .5, rise: .85, shrink: .2, thin: .4, r0: .08, c: ['#A85FC8', '#C68ADC', '#6B2A8A'], cc: ['#8A45B0', '#DDB8EE'], cr: .1, leafW: .16, seed: 367 })
};

/** Pilihan bentuk di layar foto, di samping preset: satu wakil untuk tiap rupa. */
export const PILIHAN = [['bugenvil', ['Bergerombol', 'Clustered']], ['hortensia', ['Bola', 'Ball']], ['payung', ['Payung', 'Umbrella']], ['agapantus', ['Payung bintang', 'Star umbrella']], ['putrimalu', ['Bola serabut', 'Fibrous ball']], ['lavender', ['Tandan ramping', 'Slender spike']], ['delfinium', ['Tandan lebar', 'Broad spike']], ['sikatbotol', ['Sikat botol', 'Bottlebrush']], ['helikonia', ['Berseling', 'Alternating']], ['terompet', ['Terompet', 'Trumpet']], ['lonceng', ['Lonceng', 'Bell']], ['anturium', ['Seludang', 'Spathe']], ['narsis', ['Bermahkota', 'Crowned']], ['amarilis', ['Bintang enam', 'Six-pointed star']], ['iris', ['Iris', 'Iris']], ['kastuba', ['Bintang runcing', 'Pointed star']], ['anyelir', ['Keriting', 'Frilled']], ['daisi', ['Aster', 'Aster']], ['krisan', ['Krisan', 'Chrysanthemum']]];

// Satu marga atau suku hanya boleh ada di satu bentuk.
const daftar = o => Object.fromEntries(Object.entries(o).flatMap(([k, v]) => v.split(' ').map(n => [n, k])));
const MARGA = daftar({
  terompet: 'Petunia Calibrachoa Ipomoea Calystegia Convolvulus Mirabilis Ruellia Thunbergia Strobilanthes Barleria Tecoma Campsis Turnera Eustoma Gentiana', kecubung: 'Brugmansia Datura', lonceng: 'Campanula Platycodon Fritillaria Galanthus Leucojum',
  hortensia: 'Hydrangea Viburnum', geranium: 'Pelargonium Phlox Primula Verbena Kalanchoe Clerodendrum Pentas', azalea: 'Rhododendron Weigela Bauhinia', sakura: 'Prunus Malus Pyrus Crataegus Spiraea', bungur: 'Lagerstroemia Syringa', widuri: 'Calotropis Hoya Asclepias Stephanotis',
  agapantus: 'Agapanthus Clivia Tulbaghia Alstroemeria', bawang: 'Allium', kancing: 'Gomphrena Trifolium Armeria', putrimalu: 'Mimosa Calliandra Albizia Acacia Leucaena Samanea', sikatbotol: 'Callistemon Melaleuca Grevillea',
  lupin: 'Lupinus Muscari Liatris', delfinium: 'Delphinium Consolida Aconitum Matthiola', digitalis: 'Digitalis Penstemon Antirrhinum Angelonia', hiasin: 'Hyacinthus Pontederia Eichhornia Agave', salvia: 'Salvia Leonotis Pachystachys Justicia Russelia Erythrina', gladiol: 'Gladiolus Crocosmia Freesia Canna', helikonia: 'Heliconia Strelitzia',
  kala: 'Zantedeschia Spathiphyllum Arum Colocasia', narsis: 'Narcissus', amarilis: 'Hippeastrum Amaryllis Crinum Zephyranthes Lycoris Hymenocallis Hemerocallis', telang: 'Clitoria Centrosema Lathyrus Pisum', flamboyan: 'Delonix Caesalpinia Senna Cassia Peltophorum',
  popi: 'Papaver Eschscholzia Paeonia Oenothera', kamelia: 'Camellia Gardenia Ranunculus', kastuba: 'Euphorbia Clematis', daisi: 'Bellis Leucanthemum Aster Symphyotrichum Erigeron Anthemis Matricaria Argyranthemum Osteospermum Coreopsis Bidens Tridax Sphagneticola Wedelia',
  krisan: 'Chrysanthemum Taraxacum Sonchus Calendula Callistephus', tapakliman: 'Cirsium Centaurea Carduus Vernonia Ageratum Cyanthillium Emilia Elephantopus', violces: 'Viola Torenia Impatiens'
});
const SUKU = daftar({
  bugenvil: 'Nyctaginaceae', hortensia: 'Hydrangeaceae Adoxaceae Viburnaceae', asoka: 'Rubiaceae', tembelekan: 'Verbenaceae', geranium: 'Geraniaceae Primulaceae Polemoniaceae Crassulaceae Boraginaceae Saxifragaceae', azalea: 'Ericaceae Caprifoliaceae', bungur: 'Lythraceae Sapindaceae',
  salib: 'Brassicaceae Euphorbiaceae', payung: 'Apiaceae Araliaceae', putrimalu: 'Mimosaceae', sikatbotol: 'Myrtaceae Proteaceae', lavender: 'Lamiaceae', digitalis: 'Plantaginaceae Scrophulariaceae Orobanchaceae Gesneriaceae', hiasin: 'Asparagaceae Pontederiaceae Asphodelaceae', jengger: 'Amaranthaceae Polygonaceae Poaceae',
  gladiol: 'Cannaceae', helikonia: 'Heliconiaceae Strelitziaceae Musaceae', terompet: 'Solanaceae Convolvulaceae Acanthaceae Bignoniaceae Gentianaceae Linaceae', lonceng: 'Campanulaceae', anturium: 'Araceae', amarilis: 'Amaryllidaceae Alstroemeriaceae Colchicaceae', iris: 'Iridaceae', kecombrang: 'Zingiberaceae Costaceae Bromeliaceae Marantaceae',
  tunjung: 'Nymphaeaceae', cempaka: 'Magnoliaceae', popi: 'Papaveraceae Paeoniaceae Onagraceae Cistaceae', anyelir: 'Caryophyllaceae', violces: 'Violaceae Balsaminaceae', telang: 'Fabaceae', markisa: 'Passifloraceae', kamelia: 'Theaceae', wijayakusuma: 'Cactaceae Aizoaceae', anemon: 'Ranunculaceae', begonia: 'Begoniaceae', senggani: 'Melastomataceae Hypericaceae Dilleniaceae', krokot: 'Portulacaceae'
});
export const bentukMarga = genus => BENTUK_LAIN[MARGA[genus]], bentukSuku = family => BENTUK_LAIN[SUKU[family]];
export const PETA = { MARGA, SUKU };
