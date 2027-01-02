/* Menyusun src/lib/flowers/species.json dan foto di static/species/ dari Trefle dan GBIF. Dijalankan manual di macOS:
   npm run catalog
 Situs hanya membaca hasilnya, jadi TREFLE_TOKEN tidak pernah ikut di-deploy. */
import { execFileSync } from 'node:child_process';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { TREFLE_SAMPLE } from '../src/lib/flowers/data.js';

// Foto dikunci per ID karena dipilih dengan mata: sebagian foto di Trefle salah jenis atau tidak memperlihatkan bunganya.
const FOTO = {
  'hibiscus-syriacus': '2dd2fc27ee3634ed59d6bb5eb8ec860200a9459f',
  'hibiscus-mutabilis': '0d179504734cd41831f07e445b1a136b9b9b8f8b',
  'hibiscus-trionum': '3cc802c573500315581558bf2b573777819c325d',
  'hibiscus-clayi': 'f2e80f1a6f551cc3c74b6d07afe856d497ed20dc',
  'hibiscus-arnottianus': '4bf16a0bf41a8edb155febfebeb0418dfb24e951',
  'alcea-rosea': 'e2074ec115cfb829f41ec58e07528fe73e56fa56',
  'malva-sylvestris': '7bfcc3923bc5434a96eb5e03f792a307e12b09b2',
  'jasminum-officinale': '7cfc6fc6362a220625fd0898b6f35fd89a8e8fec',
  'jasminum-polyanthum': 'b1abc090cf6f33ebf5191c4ffdd32201b47e205b',
  'jasminum-grandiflorum': '8697e9a5b971b32cd84dae2a80384f987d0816f8',
  'jasminum-mesnyi': 'cbab53e7fd769813db9b8eee591d6c70639196a0',
  'jasminum-multiflorum': '8bffd606abf765cceaea157d127e9e68147b17fc',
  'jasminum-nudiflorum': '844356431515dac144038477529010981b261312',
  'phalaenopsis-violacea': '6f6ff752329d31261311fd06b4cd6192d58b3d57',
  'phalaenopsis-gigantea': '647d35382e57f1075f30115b4828ac5bd83895e6',
  'phalaenopsis-schilleriana': 'c6295078869f5de88ff37f87d426d66856c7a0a1',
  'phalaenopsis-equestris': 'f4f146b52ae32207a09605d4c321521acbd3a648',
  'phalaenopsis-stuartiana': 'd43f2e18dd51600471008b302883b326abac549f',
  'phalaenopsis-cornu-cervi': 'e3520dfb63257b2e1a3206a82ec3267bfbad4ef5',
  'vanda-coerulea': '982f3d10cdb73461ce1b0a02e180464bf5edb4f3',
  'vanda-tricolor': '8a3080aed3dac552eb2673f253f4fbfcdaeac407',
  'cattleya-trianae': '9da0982903b97d5700d5747b6e10a4ad1234c681',
  'helianthus-debilis': 'a0195740235db967ec1b621a721e2341cc53bd5a',
  'helianthus-petiolaris': '67e6db84645367f58a64ec56aa36a77092ca0f7b',
  'helianthus-maximiliani': 'f15619275b0e08ddd8247c62c989a425210a6e9b',
  'helianthus-tuberosus': '7ecea5ab5cb559a457d5a732712beb2b2715a0a6',
  'rudbeckia-hirta': 'c5964350ad12057b678b6821fea94c9ecb7f6e3c',
  'echinacea-purpurea': 'b0e75af2a01f7a388e8e8df12f586505b520b392',
  'gerbera-jamesonii': 'dedd6b76013506eecbe1df930af0a10511a5507e',
  'gazania-rigens': '1a04eeec69b394f10038be5ebfab118d360ca8ca',
  'zinnia-elegans': '3c08a23f17048642a562544b99aadce60af34b2b',
  'cosmos-bipinnatus': 'c97cc2910628748ec53b6c2627b38776ad96f51e',
  'cosmos-atrosanguineus': 'b0d4fb80b9745256f52cec13cf2d65718a6e8702',
  'cosmos-caudatus': '161860474836ccf5ad0a594104683208f7c69c56',
  'dahlia-imperialis': '341721a28cd76046e1a46709e17eb8707de936a1',
  'dahlia-coccinea': 'e7d61bad59f46d3ea4ee85b31962e2900364be26',
  'dahlia-merckii': '4fde0d65b4577f98f8b5aa79352a80bcba6d8c41',
  'dahlia-tenuicaulis': '6d118c628491df189071ceaa0cc3adb7a0de8575',
  'tagetes-erecta': '264784ed1416560ba3f2dc3b8694e3faa94f6e21',
  'plumeria-alba': '3cc955ac110fa2017e7218570e36cfa2858b0b69',
  'plumeria-obtusa': '280dfd5d1d7b014badf78affa92ae4a00f134f69',
  'plumeria-pudica': '17f647b59f79e82953f0bc69dce253f8096fbf64',
  'adenium-obesum': 'db2f87cd418b557300071e748e76524a9561b584',
  'nerium-oleander': '5ad8ebbf4159f06373b2c7b10e548d83d1c8a80a',
  'allamanda-cathartica': 'dcf3f9c5785f2e7ddde98e492e3f3c19557c87ce',
  'vinca-major': 'd006e23583dcedcc581b9be7571d564829847e20',
  'mandevilla-sanderi': '489e34f44f9b3a682fbb30633b5284414750cb9e',
  'rosa-rugosa': '5a588815225d7ccebf1e31de2721cc35bef49261',
  'rosa-canina': '426a86bd477783e8a3b854c3948233f5c94c9920',
  'rosa-laevigata': '3f18ddfb31996cda7041b78f280c7db1e3a4a5bf',
  'rosa-persica': '86aefe64dbd80770c9dfe2447256d8993a6e3ee0',
  'rosa-banksiae': '920c468aaa783f39e3163031135d617252f61ba0',
  'rosa-roxburghii': '9efd1546896af956c4b9332fef8f800de4f13111',
  'annona-squamosa': '31b6bce479b9a6a4cee9b65519b8607406134c7e',
  'artabotrys-hexapetalus': '0e329b71d8b53815bec196f413a90521a9e546fb',
  'tulipa-sylvestris': 'f9de8870daf215e07761c89d0a1044433ce88d01',
  'tulipa-sprengeri': 'c88cef735202f9476e9cf4c4b6f7b301801d2a78',
  'tulipa-clusiana': 'f8dc654e369cb66c07514e180140d6a7e8ca6901',
  'tulipa-kaufmanniana': '27170dd907f5aa7c2e3894fa0445c1b6bd114eb8',
  'tulipa-praestans': '1e7bf87f07f8066b645e743193fae062ab1cab11',
  'tulipa-humilis': 'a6d98255a6d33680d7bcedde2bd9463baf9a2a2a',
  'tulipa-turkestanica': '925d3dada0196f7ba4bddfff1bc21cdda0914cf6',
  'lilium-regale': '5cf449c693b6edcf2ee418e97d4a7381c73b0569',
  'lilium-lancifolium': 'c98ced8304b8d2353cc76d80c86ad8f8ce638c54',
  'lilium-martagon': '825c0f9c885bdebf03d72b58def9e62b5c6b3084'
};

const token = process.env.TREFLE_TOKEN; if (!token) throw new Error('TREFLE_TOKEN belum ada di .env');
const jeda = ms => new Promise(r => setTimeout(r, ms));
async function ambil(url, opsi) {
  for (let k = 1; ; k++) {
    const r = await fetch(url, { ...opsi, signal: AbortSignal.timeout(30000) }).catch(e => ({ status: e.message }));
    if (r.ok) return r; if (k === 6 || r.status === 404) throw new Error(url + ' menjawab ' + r.status);
    await jeda(2000 * k);
  }
}
const json = async (url, opsi) => { const r = await ambil(url, opsi); return r.status === 204 ? null : r.json(); };
const gbif = p => json('https://api.gbif.org/v1/' + p);

async function temuan(nama) {
  const m = await gbif('species/match?kingdom=Plantae&name=' + encodeURIComponent(nama.replace('× ', '')));
  if (m.matchType !== 'EXACT' || !m.speciesKey) throw new Error(nama + ': tidak cocok di GBIF');
  const { count } = await gbif('occurrence/search?limit=0&taxonKey=' + m.speciesKey), iucn = await gbif('species/' + m.speciesKey + '/iucnRedListCategory');
  return { gbif: m.speciesKey, catatan: count, iucn: iucn && iucn.code !== 'NE' ? iucn.code : null };
}

async function susun(slug, idFoto) {
  const { data: d } = await json('https://trefle.io/api/v1/species/' + slug, { headers: { Authorization: 'Bearer ' + token } });
  const f = Object.values(d.images).flat().find(f => f.image_url.endsWith(idFoto));
  if (!f) throw new Error(slug + ': foto terpilih sudah tidak ada di Trefle');
  if (f.licence !== 'CC-BY-SA' || !f.author) throw new Error(slug + ': lisensi foto ' + f.licence + ' oleh ' + f.author);
  const g = await temuan(d.scientific_name);
  const jpg = 'static/species/' + slug + '.jpg';
  await writeFile(jpg, Buffer.from(await (await ambil(f.image_url.replace('/image/o/', '/image/m/'))).arrayBuffer()));
  execFileSync('sips', ['-Z', '360', '-s', 'format', 'jpeg', '-s', 'formatOptions', '72', jpg, '--out', jpg], { stdio: 'ignore' });
  return { slug, scientific_name: d.scientific_name, author: d.author, genus: d.genus, family: d.family, ...g, foto: { oleh: f.author, sumber: f.image_url } };
}

await rm('static/species', { recursive: true, force: true }); await mkdir('static/species', { recursive: true });
const spesies = [], preset = {};
for (const d of TREFLE_SAMPLE.data) preset[d.slug] = await temuan(d.scientific_name);
// Kuota Trefle 60 permintaan per menit.
for (const [slug, id] of Object.entries(FOTO)) { const t = Date.now(); spesies.push(await susun(slug, id)); await jeda(1050 - (Date.now() - t)); }
await writeFile('src/lib/flowers/species.json', JSON.stringify({ diambil: new Date().toISOString().slice(0, 10), preset, spesies }, null, 1) + '\n');
console.log(spesies.length + ' spesies ditulis');
