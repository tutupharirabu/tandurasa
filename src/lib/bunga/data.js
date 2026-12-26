/* Koleksi 12 jenis. Bentuk objeknya mengikuti respons Trefle v1, sama dengan spesies.json. Nama ilmiah, penulis, dan suku dicek di GBIF;
 sebaran dan fakta singkat dicek di Wikipedia (bahasa Inggris) pada 26 Des 2026. */
const T = (slug, id_name, sci, author, family, famId, native, fact) => ({
  id: null, common_name: id_name, slug, scientific_name: sci, year: null, bibliography: null, author, status: 'accepted', rank: 'species',
  family, family_common_name: famId, genus: sci.replace('× ', '').split(' ')[0], genus_id: null, image_url: null, synonyms: [],
  links: { self: '/api/v1/species/' + slug, plant: '/api/v1/plants/' + slug }, x_sebaran: native, x_fakta: fact
});
const TREFLE_SAMPLE = {
  data: [
    T('hibiscus-rosa-sinensis', 'Kembang sepatu', 'Hibiscus rosa-sinensis', 'L.', 'Malvaceae', ['kapas-kapasan', 'mallow family'], ['Hibrida budidaya dari Pasifik Barat', 'Cultivated hybrid from the Western Pacific'], ['Bunga nasional Malaysia. Hibrida kuno ini diciptakan orang Polinesia dari dua jenis Hibiscus.', 'National flower of Malaysia. Polynesian people created this ancient hybrid from two Hibiscus species.']),
    T('jasminum-sambac', 'Melati putih', 'Jasminum sambac', '(L.) Aiton', 'Oleaceae', ['zaitun-zaitunan', 'olive family'], ['Bhutan dan India', 'Bhutan and India'], ['Salah satu dari tiga bunga nasional Indonesia. Harumnya dipakai untuk parfum dan teh melati.', 'One of the three national flowers of Indonesia. Its fragrance is used in perfume and jasmine tea.']),
    T('phalaenopsis-amabilis', 'Anggrek bulan', 'Phalaenopsis amabilis', '(L.) Blume', 'Orchidaceae', ['anggrek-anggrekan', 'orchid family'], ['Asia Tenggara maritim, Papua Nugini, Australia', 'Maritime Southeast Asia, Papua New Guinea, Australia'], ['Tumbuh menempel di pohon atau batu. Satu cabang bisa membawa sampai sepuluh bunga.', 'Grows attached to trees or rocks. One stem can carry up to ten flowers.']),
    T('helianthus-annuus', 'Bunga matahari', 'Helianthus annuus', 'L.', 'Asteraceae', ['kenikir-kenikiran', 'daisy family'], ['Benua Amerika', 'The Americas'], ['Pertama kali dibudidayakan di Amerika. Bijinya dimakan dan diperas jadi minyak.', 'First cultivated in the Americas. Its seeds are eaten and pressed for oil.']),
    T('plumeria-rubra', 'Kamboja', 'Plumeria rubra', 'L.', 'Apocynaceae', ['kamboja-kambojaan', 'dogbane family'], ['Meksiko, Amerika Tengah, Kolombia, Venezuela', 'Mexico, Central America, Colombia, Venezuela'], ['Pohonnya tumbuh 7 sampai 8 meter dan banyak ditanam di pura serta pemakaman.', 'The tree grows 7 to 8 meters tall and is often planted in temples and cemeteries.']),
    T('catharanthus-roseus', 'Tapak dara', 'Catharanthus roseus', '(L.) G.Don', 'Apocynaceae', ['kamboja-kambojaan', 'dogbane family'], ['Endemik Madagaskar', 'Endemic to Madagascar'], ['Sumber vinkristin dan vinblastin, dua obat untuk terapi kanker.', 'A source of vincristine and vinblastine, two drugs used in cancer treatment.']),
    T('rosa-chinensis', 'Mawar cina', 'Rosa chinensis', 'Jacq.', 'Rosaceae', ['mawar-mawaran', 'rose family'], ['Tiongkok barat daya', 'Southwestern China'], ['Asalnya dari Guizhou, Hubei, dan Sichuan. Namanya terbit pertama kali tahun 1768.', 'It comes from Guizhou, Hubei, and Sichuan. Its name was first published in 1768.']),
    T('nelumbo-nucifera', 'Seroja', 'Nelumbo nucifera', 'Gaertn.', 'Nelumbonaceae', ['seroja-serojaan', 'lotus family'], ['Asia Timur, Indocina utara, India', 'East Asia, northern Indochina, India'], ['Bunga nasional India. Tumbuh di dataran banjir sungai yang alirannya pelan.', 'The national flower of India. It grows on the floodplains of slow-moving rivers.']),
    T('cosmos-sulphureus', 'Kenikir sulfur', 'Cosmos sulphureus', 'Cav.', 'Asteraceae', ['kenikir-kenikiran', 'daisy family'], ['Meksiko, Amerika Tengah, Amerika Selatan utara', 'Mexico, Central America, northern South America'], ['Bunganya menarik burung dan kupu-kupu. Warnanya kuning, jingga, sampai merah.', 'The flowers attract birds and butterflies. Their colors range from yellow and orange to red.']),
    T('cananga-odorata', 'Kenanga', 'Cananga odorata', '(Lam.) Hook.f. & Thomson', 'Annonaceae', ['kenanga-kenangaan', 'custard apple family'], ['Indocina sampai Australia timur laut', 'Indochina to northeastern Australia'], ['Minyak atsirinya, ylang-ylang, termasuk aroma alami yang paling banyak dipakai di parfum.', 'Its essential oil, ylang-ylang, is one of the most widely used natural scents in perfume.']),
    T('dahlia-pinnata', 'Dahlia', 'Dahlia × pinnata', 'Cav.', 'Asteraceae', ['kenikir-kenikiran', 'daisy family'], null, ['Spesies tipe marga Dahlia. Tingginya 70 sampai 120 cm dan punya umbi akar.', 'The type species of the genus Dahlia. It grows 70 to 120 cm tall and has tuberous roots.']),
    T('tulipa-gesneriana', 'Tulip', 'Tulipa gesneriana', 'L.', 'Liliaceae', ['bakung-bakungan', 'lily family'], null, ['Sebagian besar tulip budidaya berasal dari jenis ini. Satu tanaman membawa satu bunga.', 'Most cultivated tulips come from this species. Each plant bears a single flower.'])
  ]
};

const LEAF = ['#0F6B4B', '#35A07A'];
const G = o => Object.assign({ n: 5, layers: 1, len: 1, wid: .5, p: .5, q: 3, r: .5, notch: 0, elev: .45, curl: .5, cup: .2, ruf: .06, tw: .1, r0: .08, rise: .8, shrink: .4, thin: 0, zyg: 0,
  pat: 'plain', eye: .25, mix: .7, c: ['#E4472B', '#F5A81C', '#5A0F1F'], ctr: 'throat', cr: .12, cc: ['#F5A81C', '#5A0F1F'], stem: 1.98, leaf: LEAF, leafW: .2, seed: 7 }, o);

const PRESET = {
  'hibiscus-rosa-sinensis': G({ n: 5, wid: .5, p: .7, q: 3.4, r: .42, elev: .5, curl: .75, ruf: .16, tw: .22, pat: 'eye', eye: .27, mix: .82, c: ['#E0342B', '#F36A3D', '#5A0A20'], ctr: 'column', cc: ['#F7C9A0', '#F9B61E'], seed: 11 }),
  'jasminum-sambac': G({ n: 7, layers: 2, len: .8, wid: .27, p: .5, q: 2.6, r: .6, elev: .4, curl: .5, rise: .75, shrink: .35, r0: .06, mix: 1.1, c: ['#FBF7EA', '#DDEBD3', '#9BC48E'], cc: ['#F3E3A1', '#C9D690'], cr: .07, stem: 1.75, leafW: .26, seed: 5 }),
  'phalaenopsis-amabilis': G({ n: 5, zyg: 1, wid: .42, p: .55, q: 3, r: .5, elev: .16, curl: .3, cup: .06, ruf: .04, tw: 0, r0: .05, mix: 1.1, pat: 'eye', eye: .13, c: ['#FBF8F2', '#F1D9EA', '#E8B4D6'], ctr: 'lip', cc: ['#F5B322', '#C2255C'], cr: .1, stem: 2.20, leafW: .3, sepal: 0, seed: 3 }),
  'helianthus-annuus': G({ n: 17, layers: 2, len: .74, wid: .16, p: .55, q: 2, r: .8, elev: .3, curl: .4, rise: .3, shrink: .12, r0: .36, pat: 'vein', mix: .5, c: ['#F78F0E', '#FFC233', '#8E2A10'], ctr: 'disc', cr: .42, cc: ['#3B1320', '#E88A1A'], stem: 2.28, leafW: .34, seed: 21 }),
  'plumeria-rubra': G({ n: 5, wid: .42, p: .6, q: 2.6, r: .55, elev: .42, curl: .5, tw: .42, r0: .04, pat: 'eye', eye: .36, mix: .78, c: ['#FFF6E2', '#F7B6C2', '#F9B71B'], cc: ['#F29A12', '#F9C531'], cr: .05, stem: 1.90, leafW: .27, seed: 9 }),
  'catharanthus-roseus': G({ n: 5, len: .86, wid: .46, p: .6, q: 4.6, r: .42, elev: .1, curl: .15, tw: .12, r0: .05, pat: 'eye', eye: .22, mix: 1.1, c: ['#EC5FA3', '#F9A3C8', '#8E1246'], cc: ['#FCE27A', '#FCE27A'], cr: .05, stem: 1.60, leafW: .22, seed: 13 }),
  'rosa-chinensis': G({ n: 6, layers: 6, len: .84, wid: .5, p: .45, q: 4, r: .42, elev: .42, curl: .95, cup: .42, rise: 1.25, shrink: .62, r0: .1, thin: .35, mix: .85, c: ['#D92E55', '#F4708C', '#7A0E2E'], cc: ['#F2B53C', '#B9812A'], cr: .06, stem: 2.05, seed: 17 }),
  'nelumbo-nucifera': G({ n: 8, layers: 3, len: 1, wid: .3, p: .6, q: 2.2, r: .7, elev: .62, curl: .05, cup: .7, rise: .55, shrink: .25, r0: .12, pat: 'plain', mix: .55, c: ['#FBE3E8', '#EE6E9F', '#C93A78'], ctr: 'ring', cr: .22, cc: ['#E9D35B', '#F3A51E'], stem: 2.13, leafW: .42, seed: 23 }),
  'cosmos-sulphureus': G({ n: 8, layers: 2, len: .86, wid: .29, p: .55, q: 5, r: .4, notch: .1, elev: .2, curl: .3, rise: .3, shrink: .22, r0: .12, pat: 'vein', mix: .72, c: ['#F47A12', '#FBAF2A', '#B63A12'], ctr: 'disc', cr: .16, cc: ['#F9C21F', '#6B2412'], stem: 1.98, leafW: .13, seed: 29 }),
  'cananga-odorata': G({ n: 6, len: 1.12, wid: .15, p: .35, q: 1.8, r: .9, elev: .5, curl: 1.9, ruf: .2, tw: .3, r0: .07, pat: 'eye', eye: .12, mix: .5, c: ['#F4DC3C', '#C5D23F', '#B0452A'], cc: ['#B7C93E', '#8A9A2D'], cr: .11, stem: 1.90, leafW: .28, seed: 31 }),
  'dahlia-pinnata': G({ n: 13, layers: 6, len: .92, wid: .17, p: .6, q: 2.1, r: .75, elev: .12, curl: .25, cup: .6, rise: 1.2, shrink: .66, r0: .14, thin: .4, mix: .62, c: ['#D3301F', '#F98B3C', '#5C0C22'], cc: ['#F5A81C', '#D3301F'], cr: .1, stem: 2.05, leafW: .25, seed: 37 }),
  'tulipa-gesneriana': G({ n: 3, layers: 2, len: 1.12, wid: .48, p: .42, q: 2.3, r: .62, elev: 1.12, curl: -.5, cup: .55, rise: .08, shrink: .06, r0: .14, pat: 'edge', eye: .2, mix: .8, c: ['#E9482C', '#FFC13B', '#F7DD6B'], ctr: 'ring', cr: .1, cc: ['#D9C24A', '#2B1826'], stem: 1.82, leafW: .24, sepal: 0, nod: .45, seed: 41 })
};
const mod = (slug, o) => Object.assign({}, PRESET[slug], o);

// Pengguna contoh: fiktif, tidak ada akun sungguhan.
const USERS = [
  { id: 'ratih', name: 'Ratih', note: ['suka yang merah menyala', 'loves the bright red ones'] },
  { id: 'bima', name: 'Bima', note: ['pemotret bunga pinggir jalan', 'photographs flowers by the roadside'] },
  { id: 'sekar', name: 'Sekar', note: ['menyilangkan apa saja', 'crosses anything'] },
  { id: 'togar', name: 'Togar', note: ['serba putih dan kuning', 'loves everything white and yellow'] }
];
const F = (id, user, origin, name, slug, g, extra) => Object.assign({ id, user, origin, name, slug: origin === 'preset' ? slug : null, g }, extra);
const P = (id, user, slug) => F(id, user, 'preset', TREFLE_SAMPLE.data.find(d => d.slug === slug).common_name, slug, PRESET[slug]);
const SHARED = [
  P('s1', 'ratih', 'hibiscus-rosa-sinensis'), P('s2', 'ratih', 'dahlia-pinnata'), P('s3', 'ratih', 'tulipa-gesneriana'),
  F('s4', 'ratih', 'foto', 'Merah pagar tetangga', null, mod('cosmos-sulphureus', { n: 11, c: ['#C81E3C', '#F0567A', '#4A0A1E'], cc: ['#FBD24A', '#7A1E12'], seed: 51 }), { slug: 'cosmos-bipinnatus' }),
  F('s5', 'ratih', 'silang', 'Bara senja', null, mod('dahlia-pinnata', { n: 9, wid: .25, layers: 4, c: ['#F47A12', '#E0342B', '#5A0A20'], pat: 'eye', eye: .3, seed: 52 }), { slug: 'dahlia-coccinea', parents: ['Dahlia', 'Kembang sepatu'] }),
  F('s6', 'bima', 'foto', 'Ungu depan stasiun', null, mod('helianthus-annuus', { n: 14, c: ['#7A5BD0', '#B9A2F2', '#33175E'], cc: ['#4A0E1E', '#F9B61E'], seed: 53 }), { slug: 'echinacea-purpurea' }),
  P('s7', 'bima', 'helianthus-annuus'), P('s8', 'bima', 'catharanthus-roseus'),
  F('s9', 'bima', 'foto', 'Biru gang tiga', null, mod('catharanthus-roseus', { n: 6, c: ['#4C7FE0', '#A9C8F7', '#1C2C74'], cc: ['#FCE27A', '#FFF'].map(x => x === '#FFF' ? '#FFFFFF' : x), wid: .4, seed: 54 }), { slug: 'vinca-major' }),
  P('s10', 'sekar', 'phalaenopsis-amabilis'),
  F('s11', 'sekar', 'silang', 'Anggrek api', null, mod('phalaenopsis-amabilis', { c: ['#F9A01B', '#F4552D', '#A3163A'], pat: 'spot', mix: .8, ruf: .14, cc: ['#FCE27A', '#7A1040'], seed: 55 }), { slug: 'phalaenopsis-cornu-cervi', parents: ['Anggrek bulan', 'Dahlia'] }),
  F('s12', 'sekar', 'silang', 'Dahlia malam', null, mod('nelumbo-nucifera', { c: ['#C9B8F5', '#5B3FB8', '#2A1660'], n: 10, seed: 56 }), { slug: 'dahlia-imperialis', parents: ['Seroja', 'Ungu depan stasiun'] }),
  P('s13', 'sekar', 'rosa-chinensis'),
  P('s14', 'togar', 'jasminum-sambac'), P('s15', 'togar', 'plumeria-rubra'), P('s16', 'togar', 'cananga-odorata'), P('s17', 'togar', 'cosmos-sulphureus'),
  F('s18', 'togar', 'foto', 'Kuning kebun nenek', null, mod('nelumbo-nucifera', { layers: 2, n: 9, elev: .4, c: ['#FFF3C4', '#F9C531', '#E88A1A'], ctr: 'disc', cr: .22, cc: ['#8A9A2D', '#F9B61E'], seed: 57 }), { slug: 'gazania-rigens' })
];
// Hamparan di halaman depan memakai genom yang sama dengan taman.
const FIELD = [
  { w: 40, g: PRESET['helianthus-annuus'] },
  { w: 20, g: mod('helianthus-annuus', { n: 13, wid: .2, c: ['#EA4A14', '#FB8A1C', '#6B1420'], cc: ['#5A0F1F', '#FBD24A'], seed: 61 }) },
  { w: 16, g: PRESET['cosmos-sulphureus'] }, { w: 12, g: PRESET['dahlia-pinnata'] }, { w: 12, g: mod('plumeria-rubra', { c: ['#FFE9B8', '#F9B71B', '#E4472B'], seed: 62 }) }
];
const HERO = mod('helianthus-annuus', { n: 14, c: ['#6F4FCB', '#A995F0', '#2B1458'], cc: ['#4A0E1E', '#FBC531'], seed: 53 });

export { TREFLE_SAMPLE, PRESET, USERS, SHARED, FIELD, HERO, G as makeGenome };
