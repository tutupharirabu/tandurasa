/* Spesies asli yang bisa muncul dari persilangan. Faktanya (nama, suku, catatan temuan, foto) ada di spesies.json,
 yang disusun scripts/katalog.js. Bentuk 3D di bawah ini pendekatan yang disetel dengan membandingkan fotonya. */
import FAKTA from './spesies.json' with { type: 'json' };
import { PRESET, TREFLE_SAMPLE, makeGenome } from './data.js';
import { bentukMarga, bentukSuku } from './bentuk.js';
import { rng } from './flower3d.js';
import { breed, hexLab } from './genes.js';

const dari = (slug, o) => ({ ...PRESET[slug], ...o });
const sepatu = o => dari('hibiscus-rosa-sinensis', o), melati = o => dari('jasminum-sambac', o), anggrek = o => dari('phalaenopsis-amabilis', o), matahari = o => dari('helianthus-annuus', { layers: 1, ...o });
const kenikir = o => dari('cosmos-sulphureus', { layers: 1, ...o }), dahlia = o => dari('dahlia-pinnata', o), kamboja = o => dari('plumeria-rubra', o), dara = o => dari('catharanthus-roseus', o);
const mawar = o => makeGenome({ wid: .5, p: .7, q: 4, r: .42, notch: .08, elev: .3, curl: .4, ruf: .08, pat: 'eye', eye: .16, ctr: 'ring', cr: .15, cc: ['#C9C04A', '#F5B322'], ...o });
const tulip = o => dari('tulipa-gesneriana', { r: .85, pat: 'eye', nod: 0, ...o });

const BENTUK = {
  // Malvaceae
  'hibiscus-syriacus': sepatu({ elev: .35, curl: .5, ruf: .1, eye: .2, c: ['#D58FD6', '#E3A9E3', '#A3123F'], cc: ['#FBF3D6', '#FFF6D8'], seed: 101 }),
  'hibiscus-mutabilis': sepatu({ wid: .56, elev: .4, eye: .1, c: ['#F6E6EE', '#F9EFF3', '#EFC3CF'], cc: ['#F08A3C', '#E0552B'], seed: 102 }),
  'hibiscus-trionum': sepatu({ elev: .35, ruf: .04, tw: .05, eye: .3, c: ['#FAF6E2', '#F5F0D2', '#4A0A22'], ctr: 'ring', cr: .12, cc: ['#5A0F22', '#F5A81C'], seed: 103 }),
  'hibiscus-clayi': sepatu({ wid: .2, p: .6, q: 2.6, r: .6, elev: .3, curl: .5, pat: 'plain', c: ['#D8202A', '#EE3B3B', '#8E0F1E'], cc: ['#E8404A', '#F9C531'], seed: 104 }),
  'hibiscus-arnottianus': sepatu({ wid: .34, eye: .1, c: ['#FBFAF6', '#F6F2F0', '#F3D9E0'], cc: ['#E8547A', '#F08AA0'], seed: 105 }),
  'alcea-rosea': sepatu({ wid: .56, elev: .35, curl: .5, eye: .22, c: ['#E8507A', '#F07A9A', '#F6E3A8'], ctr: 'throat', cr: .12, cc: ['#F7EFC0', '#F5E08A'], seed: 106 }),
  'malva-sylvestris': sepatu({ wid: .36, p: .95, q: 7, r: .35, notch: .3, elev: .15, curl: .2, ruf: .04, pat: 'vein', c: ['#C95BD0', '#D77BDD', '#7A1F8E'], ctr: 'throat', cr: .1, cc: ['#EFD3F2', '#D9A8E0'], stem: 1.75, seed: 107 }),
  // Oleaceae
  'jasminum-officinale': melati({ n: 5, layers: 1, wid: .26, c: ['#FAF6F4', '#F3E6EC', '#E3B9CB'], seed: 111 }),
  'jasminum-polyanthum': melati({ n: 5, layers: 1, wid: .24, c: ['#FBF8F5', '#F7DCE4', '#D98AA5'], seed: 112 }),
  'jasminum-grandiflorum': melati({ n: 5, layers: 1, wid: .3, r: .5, c: ['#FBFAF4', '#F4F3EA', '#C9D9B0'], seed: 113 }),
  'jasminum-mesnyi': melati({ n: 6, layers: 2, wid: .34, c: ['#F9C81E', '#FBD94F', '#E09A12'], cc: ['#F5A81C', '#E08A12'], seed: 114 }),
  'jasminum-multiflorum': melati({ n: 8, layers: 1, wid: .13, r: .9, len: .9, c: ['#FBFAF6', '#F2F3EC', '#C9D9B0'], seed: 115 }),
  'jasminum-nudiflorum': melati({ n: 6, layers: 1, wid: .27, c: ['#FBD01E', '#FCE05A', '#D9A012'], cc: ['#F5A81C', '#E08A12'], seed: 116 }),
  // Orchidaceae
  'phalaenopsis-violacea': anggrek({ wid: .28, r: .8, eye: .3, c: ['#D9A6D8', '#EAD9C6', '#B01C8E'], mix: .7, cc: ['#F5B322', '#9C1280'], seed: 121 }),
  'phalaenopsis-gigantea': anggrek({ wid: .4, pat: 'spot', c: ['#EFE3B4', '#F3E9C2', '#8E1F2E'], cc: ['#F5D9E6', '#B02A7A'], seed: 122 }),
  'phalaenopsis-schilleriana': anggrek({ c: ['#E3A8D8', '#EFC3E6', '#C2479E'], cc: ['#F5C04A', '#C2479E'], seed: 123 }),
  'phalaenopsis-equestris': anggrek({ wid: .26, c: ['#EFB0D8', '#F7DDEC', '#C2257C'], mix: .6, cc: ['#F0A02A', '#C2257C'], len: .85, seed: 124 }),
  'phalaenopsis-stuartiana': anggrek({ c: ['#FBF8F2', '#F7F1E6', '#E9D9A0'], cc: ['#F0B429', '#8E2A1A'], seed: 125 }),
  'phalaenopsis-cornu-cervi': anggrek({ wid: .15, r: .85, pat: 'spot', c: ['#E6CE7A', '#EAD68E', '#9C2A1C'], cc: ['#FBF3D6', '#F5C04A'], seed: 126 }),
  'vanda-coerulea': anggrek({ wid: .36, pat: 'vein', c: ['#6A35C4', '#8A5BDB', '#C9B5F2'], mix: .7, cc: ['#F5F0FF', '#4A1C9C'], seed: 127 }),
  'vanda-tricolor': anggrek({ wid: .2, ruf: .14, pat: 'spot', c: ['#F5EFEA', '#F9F5F0', '#8E2A3C'], cc: ['#F0E0F0', '#B0459C'], seed: 128 }),
  'cattleya-trianae': anggrek({ wid: .34, ruf: .16, len: 1.1, eye: .06, c: ['#DDA6E0', '#E8BDEA', '#A3128C'], cc: ['#C22BA8', '#F5B322'], seed: 129 }),
  // Asteraceae
  'helianthus-debilis': matahari({ n: 15, len: .84, r0: .26, cr: .3, c: ['#F9A91A', '#FBC531', '#C8641A'], cc: ['#3B1320', '#6B2A1A'], seed: 131 }),
  'helianthus-petiolaris': matahari({ n: 15, len: .88, wid: .18, r0: .22, cr: .26, c: ['#F9C018', '#FBD23C', '#D9901A'], cc: ['#4A3218', '#7A5A24'], seed: 132 }),
  'helianthus-maximiliani': matahari({ n: 17, len: .92, wid: .12, r: .9, r0: .16, cr: .18, c: ['#F9BC18', '#FBCF3A', '#D9901A'], cc: ['#8A4A1C', '#C8882A'], seed: 133 }),
  'helianthus-tuberosus': matahari({ n: 12, len: .92, wid: .15, r0: .16, cr: .18, c: ['#F9B61E', '#FBCB3E', '#D98A1A'], cc: ['#B8801C', '#F0B52B'], seed: 134 }),
  'rudbeckia-hirta': matahari({ n: 17, len: .88, wid: .13, r0: .22, cr: .25, pat: 'eye', eye: .35, c: ['#F5A81C', '#FBC531', '#A3361A'], cc: ['#2B1216', '#5A2A1A'], seed: 135 }),
  'echinacea-purpurea': matahari({ n: 18, len: .9, wid: .12, elev: -.05, curl: .7, r0: .28, cr: .34, c: ['#D97BB8', '#E59CCB', '#A8457F'], cc: ['#8E2A1A', '#E8702A'], seed: 136 }),
  'gerbera-jamesonii': matahari({ n: 22, layers: 2, len: .95, wid: .09, r: .5, elev: .15, r0: .16, cr: .2, c: ['#D9241C', '#EE4430', '#8E1014'], cc: ['#5A1216', '#F0B050'], seed: 137 }),
  'gazania-rigens': matahari({ n: 18, len: .92, wid: .13, r: .7, elev: .12, r0: .22, cr: .24, pat: 'eye', eye: .4, c: ['#EE5A1E', '#F9A52A', '#7A141C'], cc: ['#C8701A', '#F9B61E'], stem: 1.7, seed: 138 }),
  'zinnia-elegans': dahlia({ n: 13, layers: 3, wid: .2, r: .45, elev: .15, c: ['#E86AA0', '#F08FB8', '#B02A66'], ctr: 'disc', cr: .18, cc: ['#6B2412', '#F9C21F'], seed: 139 }),
  'cosmos-bipinnatus': kenikir({ wid: .23, c: ['#E05AC0', '#EC86D2', '#A8288C'], cr: .14, cc: ['#F9C21F', '#D9901A'], seed: 140 }),
  'cosmos-atrosanguineus': kenikir({ wid: .27, notch: .05, c: ['#5A0F26', '#7A1832', '#2E0714'], cr: .15, cc: ['#2E0714', '#7A2238'], seed: 141 }),
  'cosmos-caudatus': kenikir({ wid: .2, c: ['#C84A8C', '#DB78AB', '#8E1F5C'], cc: ['#F9B61E', '#B8701A'], seed: 142 }),
  'dahlia-imperialis': dahlia({ n: 8, layers: 1, wid: .2, r: .9, elev: .3, c: ['#B79AD6', '#CDB6E6', '#8A62B0'], ctr: 'disc', cr: .15, cc: ['#D9901A', '#F9C531'], stem: 2.3, seed: 143 }),
  'dahlia-coccinea': dahlia({ n: 8, layers: 1, wid: .28, elev: .15, c: ['#E8481C', '#F56A2C', '#A3240F'], ctr: 'disc', cr: .17, cc: ['#F5A81C', '#F9C531'], seed: 144 }),
  'dahlia-merckii': dahlia({ n: 8, layers: 1, wid: .2, r: .85, elev: .1, c: ['#8272D0', '#A193E4', '#5240A0'], ctr: 'disc', cr: .17, cc: ['#E09A1C', '#F9C531'], seed: 145 }),
  'dahlia-tenuicaulis': dahlia({ n: 12, layers: 1, wid: .17, r: .85, elev: .2, c: ['#D070CC', '#E29ADF', '#9A3A98'], ctr: 'disc', cr: .18, cc: ['#C8801A', '#F5B322'], seed: 146 }),
  'tagetes-erecta': dahlia({ n: 16, layers: 8, len: .8, wid: .19, r: .4, notch: .12, elev: .1, curl: .9, ruf: .22, cup: .3, c: ['#F58A12', '#FBA72A', '#C85A0C'], cc: ['#F58A12', '#FBA72A'], seed: 147 }),
  // Apocynaceae
  'plumeria-alba': kamboja({ wid: .28, r: .5, eye: .34, c: ['#FFFBEE', '#FFFFFF', '#F9C531'], seed: 151 }),
  'plumeria-obtusa': kamboja({ wid: .44, r: .42, eye: .24, c: ['#FDF9EE', '#FFFDF8', '#F5CF57'], seed: 152 }),
  'plumeria-pudica': kamboja({ wid: .42, r: .4, tw: .2, eye: .1, c: ['#FBFBF8', '#FFFFFF', '#F3E08A'], cc: ['#F9E27A', '#F5CF57'], seed: 153 }),
  'adenium-obesum': kamboja({ wid: .42, ruf: .12, tw: .2, pat: 'edge', eye: .3, c: ['#F9CBDA', '#E2307A', '#FBF0D9'], cc: ['#F5B322', '#F9D25A'], seed: 154 }),
  'nerium-oleander': kamboja({ wid: .42, p: .75, r: .42, tw: .35, eye: .2, c: ['#EC4F86', '#F2769F', '#F9C3D3'], cc: ['#F9D3DD', '#F5A0B8'], seed: 155 }),
  'allamanda-cathartica': kamboja({ wid: .52, r: .42, tw: .2, eye: .2, c: ['#FBCB1A', '#FDDC48', '#E08A12'], cc: ['#C8701A', '#F5A81C'], seed: 156 }),
  'vinca-major': dara({ wid: .42, q: 6, r: .3, tw: .3, eye: .13, c: ['#8E7BE0', '#A292EA', '#F0ECFB'], cc: ['#FBF6E0', '#EDE8FA'], seed: 157 }),
  'mandevilla-sanderi': kamboja({ wid: .44, r: .48, tw: .25, eye: .14, c: ['#D9301E', '#EC4A30', '#8E1410'], cc: ['#F5A81C', '#F9C531'], seed: 158 }),
  // Rosaceae
  'rosa-rugosa': mawar({ ruf: .16, c: ['#C93FB8', '#DB66CC', '#F5D9F0'], seed: 161 }),
  'rosa-canina': mawar({ eye: .38, c: ['#F2A9D0', '#F0A0CC', '#FFFBEF'], seed: 162 }),
  'rosa-laevigata': mawar({ wid: .56, c: ['#FBFAF4', '#FFFEFA', '#F3EBC0'], seed: 163 }),
  'rosa-persica': mawar({ wid: .38, eye: .3, c: ['#F9C81E', '#FBD84A', '#7A1018'], cc: ['#3B0F14', '#7A2A14'], len: .85, seed: 164 }),
  'rosa-banksiae': dari('rosa-chinensis', { n: 7, layers: 6, len: .72, c: ['#F2C62E', '#F9DC6A', '#C8921A'], cc: ['#F2C62E', '#D9A41C'], seed: 165 }),
  'rosa-roxburghii': mawar({ c: ['#F7DDE4', '#FBECEF', '#F5EFC8'], seed: 166 }),
  // Annonaceae
  'annona-squamosa': dari('cananga-odorata', { n: 3, len: 1.1, wid: .24, p: .5, q: 2.4, r: .6, elev: 1.3, curl: .15, cup: .5, ruf: .03, tw: .02, c: ['#DCD98E', '#E8E6B4', '#A8923C'], nod: .5, seed: 171 }),
  'artabotrys-hexapetalus': dari('cananga-odorata', { n: 3, layers: 2, len: .95, wid: .2, elev: .45, curl: .7, ruf: .06, tw: .1, c: ['#D9CF3E', '#E8E06E', '#A8A02A'], seed: 172 }),
  // Liliaceae
  'tulipa-sylvestris': tulip({ wid: .25, elev: .45, curl: .4, c: ['#F9C81E', '#FBD84A', '#D9A81C'], cc: ['#C9B03A', '#F5B322'], seed: 181 }),
  'tulipa-sprengeri': tulip({ wid: .27, elev: .85, curl: .5, c: ['#D9201E', '#E8402E', '#A8141A'], cc: ['#E8C04A', '#F5D25A'], nod: .7, seed: 182 }),
  'tulipa-clusiana': tulip({ wid: .27, elev: 1, curl: .1, pat: 'edge', c: ['#E8788A', '#FBF6F0', '#D9506A'], nod: .5, seed: 183 }),
  'tulipa-kaufmanniana': tulip({ wid: .3, elev: .35, curl: .3, eye: .32, c: ['#FBF1C0', '#FDF7DC', '#F5C02B'], cc: ['#C9B03A', '#8A5A1C'], seed: 184 }),
  'tulipa-praestans': tulip({ wid: .34, elev: 1, curl: .1, c: ['#E22A1C', '#F0452E', '#B01A14'], nod: .5, seed: 185 }),
  'tulipa-humilis': tulip({ wid: .29, elev: .35, curl: .3, eye: .2, c: ['#EE7A92', '#F5A0B0', '#5A3A14'], cc: ['#C9A83A', '#3B2A14'], seed: 186 }),
  'tulipa-turkestanica': tulip({ wid: .2, elev: .3, curl: .3, eye: .36, c: ['#FBF8EA', '#FFFDF5', '#F5B01E'], cc: ['#C9B03A', '#D9901A'], seed: 187 }),
  'lilium-regale': tulip({ wid: .28, len: 1.2, elev: .85, curl: 1.1, eye: .36, c: ['#FBF8F0', '#FFFFFF', '#F5CF57'], cr: .14, cc: ['#C9D26A', '#D9801A'], nod: .9, seed: 188 }),
  'lilium-lancifolium': tulip({ wid: .22, len: 1.15, elev: .6, curl: 2, pat: 'spot', c: ['#F0701A', '#F78F2E', '#6B1E14'], cr: .16, cc: ['#D9A04A', '#6B1A14'], seed: 189 }),
  'lilium-martagon': tulip({ wid: .17, len: 1.1, elev: .7, curl: 2.5, pat: 'spot', c: ['#D985BE', '#E6A3D0', '#A3447E'], cr: .15, cc: ['#D9C48A', '#C8502A'], seed: 190 })
};

// Hanya nama yang tercatat di iNaturalist atau GBIF. Yang lain memakai nama ilmiahnya.
const NAMA = {
  'hibiscus-mutabilis': 'Waru landak', 'jasminum-grandiflorum': 'Bunga pekan', 'jasminum-multiflorum': 'Melati gambir', 'phalaenopsis-gigantea': 'Anggrek bulan raksasa', 'zinnia-elegans': 'Zinia anggun', 'cosmos-caudatus': 'Kenikir',
  'tagetes-erecta': 'Tahi kotok', 'adenium-obesum': 'Kamboja jepang', 'nerium-oleander': 'Bunga mentega', 'allamanda-cathartica': 'Alamanda', 'annona-squamosa': 'Srikaya'
};
const SUKU = Object.fromEntries(TREFLE_SAMPLE.data.map(d => [d.family, d.family_common_name]));

export const SPESIES = FAKTA.spesies.map(s => ({ ...s, common_name: NAMA[s.slug] ?? s.scientific_name, family_common_name: SUKU[s.family], g: BENTUK[s.slug] }));
/** Semua jenis yang datanya dikenal: 12 preset dan katalog persilangan. */
export const JENIS = new Map([...TREFLE_SAMPLE.data.map(d => ({ ...d, ...FAKTA.preset[d.slug] })), ...SPESIES].map(s => [s.slug, s]));

/** Bentuk 3D untuk jenis apa pun: jenisnya sendiri kalau ada di katalog, kalau tidak kerabat semarga, lalu sesuku. @returns genom atau undefined */
export function bentukMirip({ gbif, genus, family }) {
  const semua = [...JENIS.values()], g = s => s && (PRESET[s.slug] ?? s.g);
  return g(semua.find(s => s.gbif === gbif)) ?? g(semua.find(s => s.genus === genus)) ?? bentukMarga(genus) ?? bentukSuku(family) ?? g(semua.find(s => s.family === family));
}

/* ---------- kelangkaan: jumlah catatan temuan di GBIF, bukan status kepunahan ---------- */
const TINGKAT = [[10000, 'Umum', 1], [1000, 'Jarang', .6], [100, 'Langka', .35], [0, 'Sangat langka', .15]];
const tingkat = s => TINGKAT.find(([min]) => s.catatan >= min);
export const kelangkaan = s => tingkat(s)[1];

/* ---------- persilangan: sifat anak dicocokkan ke spesies asli ---------- */
const CALON = 8;
function jarak(a, b) {
  const [p, q, r, s] = [a.c[0], b.c[0], a.c[1], b.c[1]].map(hexLab), warna = (x, y) => Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]);
  return warna(p, q) * 2.4 + warna(r, s) * .8 + Math.abs(Math.log(a.n * a.layers / (b.n * b.layers))) * .25 + Math.abs(a.wid / a.len - b.wid / b.len) * .8 + Math.abs(a.elev - b.elev) * .3 + (!a.zyg !== !b.zyg ? .5 : 0);
}
/** Delapan spesies termirip, dengan marga dan suku induk didahulukan, lalu diundi: makin langka makin kecil peluangnya. */
export function silang(A, B, seed) {
  const { g, traits } = breed(A, B, seed), induk = [A, B].map(f => JENIS.get(f.slug) ?? f.jenis).filter(Boolean);
  const kerabat = s => induk.some(i => i.genus === s.genus) ? .55 : induk.some(i => i.family === s.family) ? .35 : 0;
  const calon = SPESIES.filter(s => s.slug !== A.slug && s.slug !== B.slug).map(s => ({ s, d: jarak(g, s.g) - kerabat(s) })).sort((p, q) => p.d - q.d).slice(0, CALON);
  const bobot = calon.map(c => tingkat(c.s)[2] * Math.exp((calon[0].d - c.d) * 2)), R = rng(seed + 1);
  let u = R() * bobot.reduce((p, q) => p + q); const i = bobot.findIndex(b => (u -= b) <= 0);
  return { sp: calon[Math.max(0, i)].s, traits };
}
