<script>
  import { SKALA } from '../illustrations/iso.js';
  import { calm } from '../ui/media.js';

  let { adegan } = $props();

  function pasang(svg) {
    const lapis = svg.firstElementChild, simpul = new Map();
    let urutan = '';
    function gambar(t) {
      const isi = adegan.bingkai(t);
      let urut = '';
      for (const [k, d, warna, opasitas] of isi) {
        let s = simpul.get(k);
        if (!s) {
          s = { el: document.createElementNS('http://www.w3.org/2000/svg', 'path'), d: '', warna: '', opasitas: 1 };
          simpul.set(k, s);
        }
        if (s.d !== d) s.el.setAttribute('d', s.d = d);
        if (s.warna !== warna) s.el.setAttribute('fill', s.warna = warna);
        if (s.opasitas !== opasitas) s.el.setAttribute('opacity', s.opasitas = opasitas);
        urut += k + ' ';
      }
      if (urut !== urutan) { urutan = urut; lapis.append(...isi.map(([k]) => simpul.get(k).el)); }
    }

    const [mulai, selesai] = adegan.gerak;
    let raf = 0, waktu = 0, lalu = 0, diam = true, terlihat = false;
    const putar = kini => {
      raf = requestAnimationFrame(putar);
      waktu = (waktu + Math.max(0, Math.min(.1, (kini - lalu) / 1000))) % adegan.lama; lalu = kini;
      const bergerak = waktu >= mulai && waktu < selesai;
      // saat istirahat cukup satu gambar; setelah itu DOM tidak disentuh
      if (bergerak || !diam) gambar(waktu);
      diam = !bergerak;
    };
    const atur = () => {
      const jalan = terlihat && !document.hidden && !calm.matches;
      if (jalan && !raf) { lalu = performance.now(); raf = requestAnimationFrame(putar); }
      else if (!jalan && raf) { cancelAnimationFrame(raf); raf = 0; }
      if (calm.matches && waktu) { waktu = 0; diam = true; gambar(0); }
    };

    gambar(0);
    const pengintai = new IntersectionObserver(([e]) => { terlihat = e.isIntersecting; atur(); });
    pengintai.observe(svg);
    document.addEventListener('visibilitychange', atur);
    calm.addEventListener('change', atur);
    return () => {
      cancelAnimationFrame(raf); pengintai.disconnect();
      document.removeEventListener('visibilitychange', atur);
      calm.removeEventListener('change', atur);
      lapis.replaceChildren();
    };
  }
</script>

<svg class="ilustrasi" viewBox={adegan.kotak} aria-hidden="true" {@attach pasang}><g transform="scale({1 / SKALA})"></g></svg>
