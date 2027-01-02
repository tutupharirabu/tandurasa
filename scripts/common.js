/* Menyusun src/lib/flowers/common.json, daftar jenis umum untuk siluet almanak dan pencocokan dari warna. Datanya dari GBIF, tanpa token:
   node scripts/common.js */
import { writeFile } from 'node:fs/promises';

const NAMA = {
  'Bougainvillea glabra': 'Bugenvil',
  'Hydrangea macrophylla': 'Hortensia',
  'Ixora coccinea': 'Asoka',
  'Lantana camara': 'Tembelekan',
  'Pelargonium zonale': 'Geranium',
  'Rhododendron indicum': 'Azalea',
  'Prunus serrulata': 'Sakura',
  'Lagerstroemia speciosa': 'Bungur',
  'Brassica juncea': 'Sawi',
  'Daucus carota': 'Wortel',
  'Agapanthus africanus': 'Agapantus',
  'Allium giganteum': 'Bawang hias',
  'Gomphrena globosa': 'Bunga kancing',
  'Mimosa pudica': 'Putri malu',
  'Calotropis gigantea': 'Widuri',
  'Lavandula angustifolia': 'Lavender',
  'Salvia splendens': 'Salvia merah',
  'Lupinus polyphyllus': 'Lupin',
  'Delphinium elatum': 'Delfinium',
  'Digitalis purpurea': 'Digitalis',
  'Hyacinthus orientalis': 'Hiasin',
  'Celosia argentea': 'Jengger ayam',
  'Gladiolus communis': 'Gladiol',
  'Heliconia psittacorum': 'Pisang hias',
  'Ipomoea purpurea': 'Morning glory',
  'Brugmansia suaveolens': 'Kecubung gunung',
  'Campanula medium': 'Bunga lonceng',
  'Anthurium andraeanum': 'Anturium',
  'Zantedeschia aethiopica': 'Kala lili',
  'Hippeastrum puniceum': 'Amarilis',
  'Narcissus pseudonarcissus': 'Dafodil',
  'Iris germanica': 'Iris',
  'Etlingera elatior': 'Kecombrang',
  'Nymphaea nouchali': 'Tunjung biru',
  'Magnolia champaca': 'Cempaka',
  'Papaver rhoeas': 'Popi',
  'Dianthus caryophyllus': 'Anyelir',
  'Viola tricolor': 'Viola',
  'Clitoria ternatea': 'Telang',
  'Delonix regia': 'Flamboyan',
  'Passiflora edulis': 'Markisa',
  'Camellia japonica': 'Kamelia',
  'Euphorbia pulcherrima': 'Kastuba',
  'Epiphyllum oxypetalum': 'Wijayakusuma',
  'Anemone coronaria': 'Anemon',
  'Begonia cucullata': 'Begonia',
  'Melastoma malabathricum': 'Senggani',
  'Portulaca grandiflora': 'Krokot bunga',
  'Bellis perennis': 'Daisi',
  'Chrysanthemum indicum': 'Krisan',
  'Elephantopus scaber': 'Tapak liman',
  'Pontederia crassipes': 'Eceng gondok',
  'Mirabilis jalapa': 'Bunga pukul empat',
  'Turnera ulmifolia': 'Bunga pukul delapan',
  'Impatiens balsamina': 'Pacar air',
  'Canna indica': 'Bunga tasbih',
  'Datura metel': 'Kecubung',
  'Petunia axillaris': 'Petunia',
  'Agave amica': 'Sedap malam',
  'Tecoma stans': 'Terompet kuning',
  'Senna alata': 'Ketepeng cina',
  'Ruellia tuberosa': 'Pletekan',
  'Callistemon citrinus': 'Sikat botol'
};

const gbif = async p => { const r = await fetch('https://api.gbif.org/v1/' + p, { signal: AbortSignal.timeout(30000) }); if (!r.ok) throw new Error(p + ' menjawab ' + r.status); return r.json(); };
const umum = [];
for (const [scientific_name, nama] of Object.entries(NAMA)) {
  const m = await gbif('species/match?kingdom=Plantae&name=' + encodeURIComponent(scientific_name));
  if (m.matchType !== 'EXACT' || m.status !== 'ACCEPTED') throw new Error(scientific_name + ': tidak cocok di GBIF');
  const { authorship } = await gbif('species/' + m.speciesKey), { count } = await gbif('occurrence/search?limit=0&taxonKey=' + m.speciesKey);
  umum.push({ nama, jenis: { scientific_name, author: authorship.trim(), genus: m.genus, family: m.family, gbif: m.speciesKey, catatan: count } });
}
await writeFile('src/lib/flowers/common.json', '[\n' + umum.map(u => ' ' + JSON.stringify(u)).join(',\n') + '\n]\n');
console.log(umum.length + ' jenis ditulis');
