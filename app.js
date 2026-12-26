/* Tandurasa: layar, penyimpanan lokal, dan alur. Tidak ada jaringan, tidak ada akun. */
(function () {
  'use strict';
  const { TREFLE_SAMPLE, PRESET, USERS, SHARED, HERO } = TANDURASA, { render, sprite, rng } = Flower3D, G = Genes, B = Bouquet;
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const calm = matchMedia('(prefers-reduced-motion:reduce)'), phone = matchMedia('(max-width:720px)'), narrow = matchMedia('(max-width:900px)');
  const view = $('#view'), body = document.body, ORIGIN = { preset: 'preset', foto: 'dari foto', silang: 'persilangan' };
  const species = slug => TREFLE_SAMPLE.data.find(d => d.slug === slug);
  const uid = () => 'f' + Date.now().toString(36) + (Math.random() * 1e4 | 0).toString(36);

  /* ---------- simpanan ---------- */
  const KEY = 'tandurasa.v1', KEY_LAMA = 'sekebun.v1', MAX = 24, emptyB = () => ({ items: [], paper: 0, tissue: 0, card: { to: '', from: '', msg: '' } });
  let S = { flowers: [], bouquet: emptyB() }, notice = '';
  // Simpanan diperiksa satu per satu: yang bisa diperbaiki dipakai, yang tidak terbaca dilewati dan diberitahukan.
  const HEX = /^#[0-9a-f]{6}$/i, hexes = (a, n) => Array.isArray(a) && a.length === n && a.every(c => typeof c === 'string' && HEX.test(c)), str = (v, n) => typeof v === 'string' ? v.slice(0, n) : '';
  const num = (v, lo, hi, d) => typeof v === 'number' && isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d;
  function cleanGenome(g) {
    if (!g || typeof g !== 'object' || !hexes(g.c, 3)) return null;
    const base = TANDURASA.makeGenome({}), o = {};
    Object.keys(g).forEach(k => { if (k in base ? typeof g[k] === typeof base[k] : typeof g[k] === 'number') o[k] = g[k]; });
    Object.keys(base).forEach(k => { if (typeof base[k] === 'number' ? !isFinite(o[k]) : o[k] === undefined) o[k] = base[k]; });
    if (!hexes(o.cc, 2)) o.cc = base.cc; if (!hexes(o.leaf, 2)) o.leaf = base.leaf; if (!(o.pat in G.PAT_NAME)) o.pat = 'plain'; if (!['throat', 'column', 'lip', 'disc', 'ring'].includes(o.ctr)) o.ctr = 'throat';
    o.n = Math.round(num(o.n, 3, 40, 5)); o.layers = Math.round(num(o.layers, 1, 8, 1)); return o;
  }
  function cleanState(d) {
    let lost = 0; const seen = new Set(), out = { flowers: [], bouquet: emptyB() }, b = d.bouquet && typeof d.bouquet === 'object' ? d.bouquet : {}, card = b.card && typeof b.card === 'object' ? b.card : {};
    d.flowers.forEach(f => {
      const g = f && cleanGenome(f.g); if (!g) { lost++; return; }
      const n = { id: /^[\w-]{1,40}$/.test(f.id) && !seen.has(f.id) ? f.id : uid() + seen.size, origin: ORIGIN[f.origin] ? f.origin : 'preset', name: str(f.name, 48).trim() || 'Tanpa nama', slug: species(f.slug) ? f.slug : null, g };
      if (Array.isArray(f.parents)) n.parents = f.parents.slice(0, 2).map(q => str(q, 48)); if (/^data:image\//.test(f.thumb)) n.thumb = f.thumb; if (f.sample === true) n.sample = true; seen.add(n.id); out.flowers.push(n);
    });
    (Array.isArray(b.items) ? b.items : []).slice(0, MAX).forEach(i => {
      const g = i && cleanGenome(i.g); if (!g) { lost++; return; }
      out.bouquet.items.push(B.clamp({ fid: str(i.fid, 40), name: str(i.name, 48).trim() || 'Tanpa nama', o: ORIGIN[i.o] ? i.o : 'preset', g, x: num(i.x, 0, B.W, 500), y: num(i.y, 0, B.H, 400), s: num(i.s, .6, 1.7, 1), r: num(i.r, -1e3, 1e3, 0) }));
    });
    if (B.PAPERS[b.paper]) out.bouquet.paper = +b.paper; if (B.TISSUES[b.tissue]) out.bouquet.tissue = +b.tissue;
    out.bouquet.card = { to: str(card.to, 24), from: str(card.from, 24), msg: str(card.msg, 140) }; return [out, lost];
  }
  function load() {
    let raw; try { raw = localStorage.getItem(KEY) ?? localStorage.getItem(KEY_LAMA); } catch (e) { saveBad = true; return; }
    if (!raw) return;
    try {
      const d = JSON.parse(raw); if (!d || !Array.isArray(d.flowers)) throw 0; const [o, lost] = cleanState(d); S = o;
      if (lost) { notice = lost + ' bunga di simpananmu rusak dan dilewati. Sisanya aman.'; keepBroken(raw); }
    } catch (e) { notice = 'Simpanan kebunmu tidak terbaca, jadi kebun mulai dari kosong.'; keepBroken(raw); }
  }
  const keepBroken = raw => { try { localStorage.setItem(KEY + '.rusak', raw); } catch (e) { /* salinan ini hanya cadangan */ } };
  // Gagal simpan ditandai satu pita yang menetap sampai penyimpanan berhasil lagi.
  let saveBad = false;
  const showBad = () => { $('#gagal').hidden = !saveBad; };
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); saveBad = false; } catch (e) { saveBad = true; }
    showBad(); return !saveBad;
  }

  /* ---------- pemberitahuan ---------- */
  let tt;
  function toast(msg, label, fn, tag) {
    const t = $('#toast'), top = $$('dialog[open]').pop() || body; if (t.parentNode !== top) top.appendChild(t);
    t.dataset.tag = tag || ''; t.innerHTML = '<span>' + esc(msg) + '</span>' + (fn ? '<button type="button">' + esc(label) + '</button>' : '');
    if (fn) $('button', t).onclick = () => { t.classList.remove('on'); fn(); if (!document.activeElement || document.activeElement === body || t.contains(document.activeElement)) view.focus({ preventScroll: true }); };
    t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), fn ? 7000 : 3800);
  }

  // Tawaran "Kembalikan" hanya berlaku selama buket belum diubah lagi.
  const basi = () => { const t = $('#toast'); if (t.dataset.tag === 'buket') t.classList.remove('on'); };

  /* ---------- gambar bunga ---------- */
  let queue = [], kn = 0; const GM = new Map();
  const cv = (g, mode, w, h) => { const k = 'k' + (kn++); GM.set(k, [g, mode, w, h]); return `<canvas width="${w}" height="${h}" data-k="${k}" aria-hidden="true"></canvas>`; };
  function paint(root) { $$('canvas[data-k]', root).forEach(c => { queue.push([c, GM.get(c.dataset.k)]); GM.delete(c.dataset.k); c.removeAttribute('data-k'); }); drain(); }
  let draining = false;
  function drain() {
    if (draining) return; draining = true;
    const go = () => {
      const t = performance.now();
      while (queue.length && performance.now() - t < 14) { const [c, a] = queue.shift(); if (c.isConnected) try { c.getContext('2d').drawImage(sprite(...a), 0, 0); } catch (e) { queue = []; draining = false; throw e; } }
      if (queue.length) requestAnimationFrame(go); else draining = false;
    }; go();
  }

  /* ---------- model 3D yang bisa diputar ---------- */
  const lives = new Set();
  function live(c, g) {
    const o = { g, yaw: 0, pitch: .42, v: 0, touched: false, open: calm.matches ? 1 : .15, down: null, t0: performance.now(), dirty: true };
    c.tabIndex = 0; let raf, prev = o.t0, bad = 0, wait = 0;
    const size = () => { const d = Math.max(1.6, Math.min(devicePixelRatio || 1, 2)), w = Math.round(c.clientWidth * d), h = Math.round(c.clientHeight * d); if (w && h && (c.width !== w || c.height !== h)) { c.width = w; c.height = h; o.dirty = true; } return w && h; };
    const tick = now => {
      raf = requestAnimationFrame(tick); const dt = Math.min(.05, (now - prev) / 1000); prev = now; if (now < wait || !size() || document.hidden) return;
      if (!o.down && !calm.matches) { if (!o.touched) o.yaw = Math.sin((now - o.t0) / 1900) * .6; else { o.yaw += o.v * dt; o.v *= Math.exp(-dt * 1.8); } o.dirty = true; }
      if (o.open < 1) { o.open = Math.min(1, o.open + dt / .9); o.dirty = true; }
      if (o.dirty) try { o.dirty = false; render(c, o.g, { mode: 'live', live: true, yaw: o.yaw, pitch: o.pitch, open: 1 - Math.pow(1 - o.open, 3), time: calm.matches ? 0 : (now - o.t0) / 1000, sway: calm.matches ? 0 : .05 }); bad = 0; }
      catch (e) { o.dirty = true; wait = now + 700; if (++bad > 6) { cancelAnimationFrame(raf); toast('Model 3D berhenti karena kartu grafis sedang sibuk. Muat ulang halaman untuk mencoba lagi.'); } }
    };
    c.onpointerdown = e => { o.touched = true; o.v = 0; o.down = [e.clientX, e.clientY]; c.setPointerCapture(e.pointerId); };
    c.onpointermove = e => { if (!o.down) return; const dx = e.clientX - o.down[0], dy = e.clientY - o.down[1]; o.yaw -= dx * .011; o.v = Math.max(-5, Math.min(5, -dx * .5)); o.pitch = Math.max(-.15, Math.min(1.35, o.pitch + dy * .008)); o.down = [e.clientX, e.clientY]; o.dirty = true; };
    c.onpointerup = c.onpointercancel = () => { o.down = null; };
    c.onkeydown = e => { const k = { ArrowLeft: [.2, 0], ArrowRight: [-.2, 0], ArrowUp: [0, .12], ArrowDown: [0, -.12] }[e.key]; if (!k) return; e.preventDefault(); o.touched = true; o.yaw += k[0]; o.v = 0; o.pitch = Math.max(-.15, Math.min(1.35, o.pitch + k[1])); o.dirty = true; };
    const api = { set(g2, bloom) { o.g = g2; if (bloom && !calm.matches) o.open = .15; o.dirty = true; }, stop() { cancelAnimationFrame(raf); lives.delete(api); }, c };
    lives.add(api); raf = requestAnimationFrame(tick); return api;
  }
  const stopLives = root => lives.forEach(l => { if (!root || root.contains(l.c)) l.stop(); });
  const hidup = label => `<canvas class="hidup" role="img" aria-label="${esc(label)}. Geser atau pakai tombol panah untuk memutar."></canvas>`;

  /* ---------- tanam dan cabut ---------- */
  let sprout = null;
  function plant(f, go) {
    const n = Object.assign({ id: uid() }, f); S.flowers.push(n); const ok = save(); sprout = n.id;
    if (go !== false) { if (location.hash === '#/kebun') route(); else location.hash = '#/kebun'; }
    toast(n.name + (ok ? ' ditanam di kebunmu.' : ' ditanam, tapi belum tersimpan.')); return n;
  }
  // Bunga yang dicabut bisa dikembalikan satu per satu selama halaman masih terbuka.
  const bin = [];
  function restore() { const b = bin.pop(); if (!b) return; b.reverse().forEach(([i, f]) => S.flowers.splice(i, 0, f)); save(); route(); toast(b.length > 1 ? b.length + ' bunga ditanam lagi.' : b[0][1].name + ' ditanam lagi.'); }
  function uproot(id) {
    const i = S.flowers.findIndex(f => f.id === id); if (i < 0) return; const [f] = S.flowers.splice(i, 1); bin.push([[i, f]]); save(); route();
    toast(f.name + ' dicabut.', 'Tanam lagi', restore);
  }
  const presetFlower = slug => ({ origin: 'preset', name: species(slug).common_name, slug, g: PRESET[slug] });
  const bungaBtn = (f, i, sub) => `<button type="button" class="bunga" data-open="${f.id}" style="--i:${i}">${cv(f.g, 'plant', 320, 480)}<b>${esc(f.name)}</b><small>${esc(sub || ORIGIN[f.origin])}</small></button>`;

  /* ---------- dialog ---------- */
  function openDialog(d, html) {
    d.innerHTML = html; if (!d.open) d.showModal(); d.scrollTop = 0; paint(d);
    $$('[data-close]', d).forEach(b => b.onclick = () => d.close());
  }
  $$('dialog').forEach(d => {
    d.addEventListener('click', e => { if (e.target !== d) return; const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close(); });
    d.addEventListener('close', () => { stopLives(d); const t = $('#toast'); if (d.contains(t)) body.appendChild(t); d.innerHTML = ''; });
  });
  const X = '<button type="button" class="tutup" data-close aria-label="Tutup">×</button>';

  function ask(title, text, yes, fn) {
    const d = $('#tanya'), from = document.activeElement && document.activeElement.id;
    openDialog(d, `<div class="tanya"><h2 id="t-title">${esc(title)}</h2><p>${esc(text)}</p><div class="aksi"><button type="button" class="btn" id="ya">${esc(yes)}</button><button type="button" class="btn alt" data-close autofocus>Batal</button></div></div>`);
    $('#ya').onclick = () => { d.close(); fn(); const b = from && $('#' + from); (b && !b.disabled ? b : view).focus({ preventScroll: true }); };
  }

  function detail(id) {
    const mine = S.flowers.find(f => f.id === id), f = mine || SHARED.find(q => q.id === id); if (!f) return;
    const u = mine ? null : USERS.find(q => q.id === f.user), sp = f.slug && species(f.slug), who = u ? u.name + ' (pengguna contoh)' : 'Kamu';
    const rows = [];
    if (sp) rows.push(['Suku', sp.family + (sp.family_common_name ? ' (' + sp.family_common_name + ')' : '')], ['Sebaran asal', sp.x_sebaran || 'tidak dicantumkan']);
    rows.push(['Asal bunga', { preset: 'Preset, data contoh', foto: !mine ? 'Foto contoh (pengguna fiktif)' : f.sample ? 'Dari foto contoh' : 'Dari fotomu', silang: 'Persilangan' }[f.origin]]);
    if (f.parents) rows.push(['Induk', f.parents.join(' dan ')]);
    rows.push(['Ditanam oleh', who]);
    if (!sp) rows.push(['Kelopak', f.g.n + ', ' + G.SHAPE_NAME(f.g)], ['Warna utama', G.colorName(f.g.c[0])]);
    const sci = sp ? `<em>${esc(sp.scientific_name)}</em> ${esc(sp.author)}` : f.origin === 'foto' ? 'Jenisnya belum dikenali. Pengenalan jenis belum dibuat di prototipe ini.' : f.origin === 'silang' ? 'Tidak punya nama ilmiah. Persilangan ini fiksi.' : 'Data jenisnya tidak ditemukan.';
    const act = mine ? `<a class="btn" href="#/buket" data-act="buket">Pakai di buket</a><a class="btn alt" href="#/silang" data-act="silang">Silangkan</a><button type="button" class="link" data-act="cabut">Cabut</button>`
      : f.origin === 'preset' ? '<button type="button" class="btn" data-act="tanam">Tanam di kebunku</button>'
        : `<p class="catat">Bunga unik ini hanya tumbuh di petak ${esc(u.name)}. Buat bungamu sendiri <a href="#/foto" data-close>dari foto</a> atau <a href="#/silang" data-close>lewat persilangan</a>.</p>`;
    const d = $('#detail');
    openDialog(d, `${X}<div class="det"><div class="model" style="--b:${G.hexLab(f.g.c[0])[0] > .87 ? '#9CCFC6' : G.mix(f.g.c[0], '#EAF4F2', .72)}">${hidup('Model 3D ' + f.name)}<p class="petunjuk">Geser untuk memutar</p></div><div class="info"><div><h2 id="d-title">${esc(f.name)}</h2><p class="ilmiah">${sci}</p></div>${sp ? `<p>${esc(sp.x_fakta)}</p>` : ''}<dl>${rows.map(r => `<dt>${r[0]}</dt><dd>${esc(r[1])}</dd>`).join('')}</dl>${f.thumb ? `<img src="${esc(f.thumb)}" alt="Foto asal ${esc(f.name)}">` : ''}<div class="aksi">${act}</div>${sp ? '<p class="catat">Data contoh, disusun mengikuti bentuk data Trefle.</p>' : ''}</div></div>`);
    live($('.hidup', d), f.g);
    $$('[data-act]', d).forEach(b => b.onclick = () => {
      const a = b.dataset.act; d.close();
      if (a === 'tanam') plant(presetFlower(f.slug)); if (a === 'cabut') uproot(f.id);
      if (a === 'silang') { X2.a = f.id; X2.b = X2.b === f.id ? null : X2.b; X2.slot = 'b'; X2.kid = null; } if (a === 'buket') addToBouquet(f);
    });
  }
  function picker() {
    const d = $('#picker');
    openDialog(d, `<div class="pick">${X}<h2 id="p-title">Pilih bunga preset</h2><p>12 jenis dari data contoh. Ketuk satu untuk langsung menanamnya.</p><div class="grid">${TREFLE_SAMPLE.data.map(s => `<button type="button" data-slug="${s.slug}">${cv(PRESET[s.slug], 'head', 220, 220)}${esc(s.common_name)}</button>`).join('')}</div></div>`);
    $$('[data-slug]', d).forEach(b => b.onclick = () => { d.close(); plant(presetFlower(b.dataset.slug)); });
  }

  /* ---------- taman bersama ---------- */
  const filt = { o: 'semua', q: '' };
  function vTaman() {
    view.innerHTML = `<div class="kepala"><div><h1>Taman bersama</h1><p>Buka satu bunga untuk melihatnya dari segala sisi.</p></div><div class="saring" role="group" aria-label="Saring bunga">${[['semua', 'Semua'], ['preset', 'Preset'], ['foto', 'Dari foto'], ['silang', 'Persilangan']].map(([k, l]) => `<button type="button" class="chip" data-f="${k}" aria-pressed="${filt.o === k}">${l}</button>`).join('')}<input class="cari" type="search" aria-label="Cari nama bunga" placeholder="Cari nama bunga" value="${esc(filt.q)}"></div></div><div id="petak"></div>`;
    $$('.chip', view).forEach(b => b.onclick = () => { filt.o = b.dataset.f; $$('.chip', view).forEach(q => q.setAttribute('aria-pressed', q === b)); beds(); });
    $('.cari', view).oninput = e => { filt.q = e.target.value; beds(); }; beds();
  }
  const SOIL = ['#4B2318', '#3B2A4E', '#5A2E12', '#23453B', '#4A1B2C'], BAND = ['#CDBDF0', '#F6CF57', '#A9D3EE', '#F3A98C', '#8FD0BE'];
  function beds() {
    const q = filt.q.trim().toLowerCase(), ok = f => (filt.o === 'semua' || f.origin === filt.o) && (!q || (f.name + ' ' + ((f.slug && species(f.slug) || {}).scientific_name || '')).toLowerCase().includes(q));
    const list = [...(S.flowers.length ? [{ id: 'aku', name: 'Petakmu', note: 'Semua yang kamu tanam di Kebunku.', fl: S.flowers }] : []), ...USERS.map(u => ({ id: u.id, name: 'Petak ' + u.name, note: u.note[0].toUpperCase() + u.note.slice(1) + '.', fake: 1, fl: SHARED.filter(f => f.user === u.id) }))];
    const box = $('#petak'); let html = '';
    list.forEach((u, i) => { const fl = u.fl.filter(ok); if (!fl.length) return; const c = u.id === 'aku' ? 0 : 1 + USERS.findIndex(x => x.id === u.id); html += `<section class="petak" style="--b:${BAND[c]};--s:${SOIL[c]}" aria-label="${esc(u.name)}"><header><h2>${esc(u.name)}</h2><p>${esc(u.note)}</p>${u.fake ? '<p class="catat">Pengguna contoh</p>' : ''}</header><div class="baris">${fl.map((f, k) => bungaBtn(f, k + i)).join('')}</div></section>`; });
    box.innerHTML = html || `<div class="kosong"><h2>Tidak ada bunga yang cocok</h2><p>${q ? 'Tidak ada nama yang mengandung "' + esc(filt.q.trim()) + '" di saringan ini.' : 'Belum ada bunga jenis ini.'}</p><div class="aksi"><button type="button" class="btn" id="hapus">Tampilkan semua bunga</button></div></div>`;
    const h = $('#hapus'); if (h) h.onclick = () => { filt.o = 'semua'; filt.q = ''; vTaman(); $('.cari', view).focus(); }; paint(box);
  }

  /* ---------- kebunku ---------- */
  function vKebun() {
    const fl = S.flowers, k = phone.matches ? 3 : innerWidth < 1000 ? 4 : 6, n = Math.max(k * 2, Math.ceil((fl.length + 1) / k) * k);
    let rows = '';
    for (let r = 0; r < n / k; r++) {
      rows += `<div class="larik" style="--k:${k};--s:${r % 2 ? '#5A2E12' : '#4B2318'}">`;
      for (let c = 0; c < k; c++) { const i = r * k + c, f = fl[i]; rows += f ? bungaBtn(f, i).replace('class="bunga"', `class="bunga" data-id="${f.id}"`) : `<button type="button" class="lubang" ${i === fl.length ? '' : 'tabindex="-1" aria-hidden="true"'}><span aria-hidden="true">+</span>${i === fl.length ? 'Tanam di sini' : '&nbsp;'}</button>`; }
      rows += '</div>';
    }
    view.innerHTML = `<div class="kepala"><div><h1>Kebunku</h1><p>${fl.length ? fl.length + ' bunga tumbuh di sini, tersimpan di peramban ini saja.' : 'Tanahnya masih kosong. Mulai dengan satu bunga preset, atau foto bunga di dekatmu.'}</p></div><div class="aksi"><button type="button" class="btn" id="preset">Tanam bunga preset</button><a class="btn alt" href="#/foto">Tanam dari foto</a></div></div><div class="lahan">${rows}</div><div class="kaki">${bin.length ? '<button type="button" class="link" id="lagi">Tanam lagi yang baru dicabut (' + bin.reduce((q, b) => q + b.length, 0) + ')</button>' : ''}${fl.length ? '<button type="button" class="link" id="kosongkan">Kosongkan kebun</button>' : ''}</div>`;
    $('#preset').onclick = picker; $$('.lubang', view).forEach(b => b.onclick = picker);
    const z = $('#kosongkan'), y = $('#lagi'); if (y) y.onclick = restore;
    if (z) z.onclick = () => ask('Kosongkan kebun?', fl.length + ' bunga akan dicabut. Buketmu tidak berubah. Kamu masih bisa menanamnya lagi selama halaman ini terbuka.', 'Kosongkan kebun', () => { bin.push(S.flowers.map((f, i) => [i, f]).reverse()); S.flowers = []; save(); route(); toast('Kebun dikosongkan.', 'Tanam lagi', restore); });
    const b = sprout && $(`[data-id="${sprout}"]`, view), f = b && fl.find(q => q.id === sprout); sprout = null;
    if (b) {
      const c = $('canvas', b); b.scrollIntoView({ block: 'center' });
      if (!calm.matches) { GM.delete(c.dataset.k); c.removeAttribute('data-k'); const t0 = performance.now(); (function go(now) { if (!c.isConnected) return; const t = Math.min(1, Math.max(0, (now - t0) / 1700)), e = 1 - Math.pow(1 - Math.min(1, t / .6), 3), o = Math.max(0, (t - .4) / .6); render(c, f.g, { mode: 'plant', live: t < 1, grow: Math.max(.02, e), open: 1 - Math.pow(1 - o, 3) }); if (t < 1) requestAnimationFrame(go); })(t0); }
    }
    paint(view);
  }

  /* ---------- tanam dari foto ---------- */
  const FORMS = [['hibiscus-rosa-sinensis', 'Lebar bergelombang'], ['cosmos-sulphureus', 'Kenikir'], ['catharanthus-roseus', 'Datar'], ['plumeria-rubra', 'Memuntir'], ['helianthus-annuus', 'Matahari'], ['dahlia-pinnata', 'Berlapis'], ['rosa-chinensis', 'Mawar'], ['tulipa-gesneriana', 'Cawan'], ['phalaenopsis-amabilis', 'Anggrek']];
  let P = null, pl = null, job = 0; // job: nomor muat foto, supaya hasil yang terlambat diabaikan
  // Kelopak terang butuh latar gelap supaya warnanya terbaca.
  const latar = () => $('#panel .hidup').classList.toggle('gelap', G.hexLab(P.an.petal)[0] > .78);
  function photoGenome() {
    const b = PRESET[P.form], a = P.an, c2 = a.core;
    return Object.assign({}, b, { n: P.n, wid: Math.max(.12, Math.min(.56, b.wid * Math.pow(b.n / P.n, .75))), c: [a.petal, a.tip, a.eye], pat: a.hasEye ? 'eye' : b.pat === 'spot' ? 'spot' : 'vein', eye: a.hasEye ? .3 : b.eye, cc: [c2, G.shift(c2, .16, 1.1)], seed: 200 + a.seed });
  }
  function vFoto() {
    if (P && P.done) P = null;
    view.innerHTML = `<div class="kepala"><div><h1>Tanam dari foto</h1><p>Pilih foto satu bunga dari dekat. Warnanya kami ambil untuk bunga 3D-mu.</p></div></div>
    <div class="dua"><div><div class="taruh" id="taruh"></div><div id="bawahfoto"></div><input type="file" id="berkas" accept="image/*" hidden><input type="file" id="kamera" accept="image/*" capture="environment" hidden></div><div class="kolom" id="panel"></div></div>`;
    ['#berkas', '#kamera'].forEach(s => $(s).onchange = e => { const f = e.target.files[0]; if (f) readFile(f); e.target.value = ''; });
    const t = $('#taruh'); t.ondragover = e => { e.preventDefault(); t.classList.add('seret'); }; t.ondragleave = () => t.classList.remove('seret'); t.ondrop = e => { e.preventDefault(); t.classList.remove('seret'); const f = e.dataTransfer.files[0]; if (f) readFile(f); };
    P && P.an ? fotoReady() : fotoEmpty();
  }
  const JUJUR = '<div class="jujur"><p><strong>Sungguhan:</strong> warna kelopak dan bagian tengah dihitung dari fotomu, di perangkat ini. Foto tidak diunggah.</p><p><strong>Simulasi:</strong> pengenalan jenis bunga dan pembuatan bentuk 3D dari foto. Bentuk awal selalu sama, lalu kamu yang memilih bentuk paling mirip.</p></div>';
  const KREDIT = 'Foto contoh: kembang sepatu kuning, oleh gnuckx (CC0).';
  function fotoEmpty(err) {
    const t = $('#taruh'); t.style.removeProperty('--ar'); t.className = 'taruh kosongan';
    t.innerHTML = `<div class="isi"><h2>${matchMedia('(pointer:coarse)').matches ? 'Ambil atau pilih foto' : 'Taruh foto di sini'}</h2>${err ? `<p class="salah" role="alert">${err}</p>` : ''}<button type="button" class="btn" id="pilih">Pilih foto</button>${matchMedia('(pointer:coarse)').matches ? '<button type="button" class="btn alt" id="jepret">Buka kamera</button>' : ''}<button type="button" class="link" id="contoh">Pakai foto contoh</button></div>`;
    $('#pilih').onclick = () => $('#berkas').click(); const j = $('#jepret'); if (j) j.onclick = () => $('#kamera').click(); $('#contoh').onclick = () => loadImg(FOTO_CONTOH, null, true);
    $('#bawahfoto').innerHTML = ''; $('#panel').innerHTML = JUJUR + '<p class="catat">' + KREDIT + '</p>';
  }
  function readFile(f) { const u = URL.createObjectURL(f); loadImg(u, () => URL.revokeObjectURL(u)); }
  function loadImg(src, fin, sample) {
    const im = new Image(), my = ++job;
    im.onerror = () => { fin && fin(); if (my !== job) return; P = null; if ($('#taruh')) { stopLives(view); fotoEmpty('Format foto ini tidak bisa dibaca. Coba JPG atau PNG.'); } };
    im.onload = () => {
      if (my !== job) { fin && fin(); return; }
      const w = im.naturalWidth, h = im.naturalHeight, k = Math.min(1, 900 / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.max(1, w * k | 0); c.height = Math.max(1, h * k | 0); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); fin && fin();
      const s = Math.min(c.width, c.height), th = document.createElement('canvas'); th.width = th.height = 176; th.getContext('2d').drawImage(c, (c.width - s) / 2, (c.height - s) / 2, s, s, 0, 0, 176, 176);
      P = { img: c, url: c.toDataURL('image/jpeg', .85), thumb: th.toDataURL('image/jpeg', .72), form: FORMS[0][0], n: PRESET[FORMS[0][0]].n, name: '', an: null, pin: null, sample };
      if (!$('#taruh')) return; stopLives(view); photoBox(); $('#panel').innerHTML = JUJUR; $('#bawahfoto').innerHTML = '';
      const me = P, w8 = document.createElement('p'); w8.className = 'tunggu'; w8.setAttribute('role', 'status'); w8.textContent = 'Mengambil warna dari foto…'; $('#taruh').append(w8);
      setTimeout(() => { if (P !== me) return; P.an = G.analyze(P.img); P.auto = P.an; if ($('#taruh')) fotoReady(true); }, calm.matches ? 60 : 900);
    }; im.src = src;
  }
  function photoBox() {
    const t = $('#taruh'); t.className = 'taruh'; t.style.setProperty('--ar', (P.img.width / P.img.height).toFixed(4)); t.innerHTML = `<img src="${P.url}" alt="Foto bunga yang kamu pilih">${P.pin ? `<span class="pin" style="left:${P.pin[0]}%;top:${P.pin[1]}%"></span>` : ''}`;
    $('img', t).onclick = e => {
      if (!P.an) return; const r = e.target.getBoundingClientRect(), iw = P.img.width, ih = P.img.height, s = Math.max(r.width / iw, r.height / ih), m = Math.min(iw, ih), x = (e.clientX - r.left - r.width / 2) / s, y = (e.clientY - r.top - r.height / 2) / s;
      P.pin = [(e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100]; P.sw = null; P.an = G.analyze(P.img, G.pixelLab(P.img, x / m + .5, y / m + .5), true); photoBox(); swatches(); pl.set(photoGenome()); latar();
    };
  }
  function swatches() {
    const b = $('#bawahfoto'), sw = P.auto.swatches;
    b.innerHTML = `<div class="warna" role="group" aria-label="Warna kelopak dari foto">${sw.map((c, i) => `<button type="button" style="--w:${c}" aria-label="Pakai warna ${G.colorName(c)}" aria-pressed="${P.sw === i}"></button>`).join('')}<button type="button" class="link" id="ganti" style="width:auto;border:0;background:none">Ganti foto</button></div><p style="margin-top:.5rem">Warna kelopak salah? Ketuk kelopak di foto, atau pilih warna di atas.</p>${P.sample ? '<p class="catat">' + KREDIT + '</p>' : ''}`;
    $$('.warna button[style*="--w"]', b).forEach((q, i) => q.onclick = () => { P.sw = i; P.pin = null; P.an = G.analyze(P.img, P.auto.labs[i]); photoBox(); swatches(); $$('.warna button', b)[i].focus(); pl.set(photoGenome()); latar(); });
    $('#ganti').onclick = () => { job++; P = null; stopLives(view); fotoEmpty(); $('#pilih').focus(); };
  }
  function fotoReady(fresh) {
    photoBox(); swatches(); const p = $('#panel');
    p.innerHTML = `${hidup('Pratinjau bunga 3D')}
    <form id="ff" novalidate class="kolom"><div><label class="label" for="nama">Nama bunga</label><div class="namafoto"><input class="teks" id="nama" maxlength="32" autocomplete="off" value="${esc(P.name)}" aria-describedby="nsalah"><button class="btn">Tanam di kebunku</button></div><p class="salah" id="nsalah"></p></div></form>
    <h2 class="sesuai">Sesuaikan bentuk (opsional)</h2><fieldset><legend>Bentuk yang paling mirip</legend><div class="bentuk">${FORMS.map(([s, l]) => `<button type="button" data-s="${s}" aria-label="${l}" title="${l}" aria-pressed="${s === P.form}">${cv(PRESET[s], 'head', 132, 132)}</button>`).join('')}</div></fieldset>
    <div><span class="label" id="lk">Jumlah kelopak</span><div class="langkah" role="group" aria-labelledby="lk"><button type="button" id="kurang" aria-label="Kurangi kelopak">−</button><output id="jml">${P.n}</output><button type="button" id="tambah" aria-label="Tambah kelopak">+</button></div></div>${JUJUR}`;
    paint(p); pl = live($('.hidup', p), photoGenome()); latar();
    const setN = n => { P.n = Math.max(3, Math.min(24, n)); $('#jml').textContent = P.n; pl.set(photoGenome()); }; $('#kurang').onclick = () => setN(P.n - 1); $('#tambah').onclick = () => setN(P.n + 1);
    $$('.bentuk button', p).forEach(b => b.onclick = () => { P.form = b.dataset.s; $$('.bentuk button', p).forEach(q => q.setAttribute('aria-pressed', q === b)); setN(PRESET[P.form].n); pl.set(photoGenome(), true); });
    $('#nama').oninput = e => { P.name = e.target.value; $('#nsalah').textContent = ''; };
    $('#ff').onsubmit = e => { e.preventDefault(); const n = P.name.trim(); if (!n) { $('#nsalah').textContent = 'Beri nama dulu supaya bisa ditanam.'; $('#nama').focus(); return; } const f = { origin: 'foto', name: n, slug: null, g: photoGenome(), thumb: P.thumb }; if (P.sample) f.sample = true; P.done = true; plant(f); };
    if (fresh && phone.matches) $('.hidup', p).scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' });
  }

  /* ---------- silangkan ---------- */
  const X2 = { a: null, b: null, slot: 'a', kid: null, name: '', job: 0 };
  const fl = id => S.flowers.find(f => f.id === id);
  function vSilang() {
    ['a', 'b'].forEach(k => { if (!fl(X2[k])) { X2[k] = null; X2.kid = null; } });
    const head = '<div class="kepala"><div><h1>Silangkan dua bunga</h1><p>Anaknya mewarisi warna, bentuk, dan jumlah kelopak dari kedua induk. Sesekali muncul warna yang tak terduga.</p><p class="catat">Simulasi: ini aturan permainan, bukan genetika tanaman sungguhan.</p></div></div>';
    if (S.flowers.length < 2) { view.innerHTML = head + `<div class="kosong"><h2>${S.flowers.length ? 'Tinggal satu bunga lagi' : 'Butuh dua bunga di kebunmu'}</h2><p>Persilangan memakai bunga yang sudah kamu tanam.</p><div class="aksi"><button type="button" class="btn terang" id="pr">Tanam bunga preset</button><a class="btn alt" href="#/foto">Tanam dari foto</a></div></div>`; $('#pr').onclick = picker; return; }
    if (!X2[X2.slot === 'a' ? 'b' : 'a'] && X2.slot === 'b') X2.slot = 'a';
    view.innerHTML = head + `<div class="meja"><div id="ia"></div><div class="hasil" id="hasil"></div><div id="ib"></div></div><div id="waris"></div><div class="pilih"><h2 style="font-size:1.5rem;margin-bottom:.7rem">Dari kebunmu</h2><div class="rak" id="rak"></div></div>`;
    cross();
  }
  function cross() {
    X2.job++; stopLives(view); const a = fl(X2.a), b = fl(X2.b);
    [['a', a, 'pertama'], ['b', b, 'kedua']].forEach(([k, f, l]) => { const q = $('#i' + k); q.innerHTML = `<button type="button" class="induk" aria-pressed="${X2.slot === k}" aria-label="Induk ${l}: ${f ? esc(f.name) + ', ketuk untuk mengganti' : 'belum dipilih'}">${f ? cv(f.g, 'head', 440, 440) + `<b>${esc(f.name)}</b>` : `<span class="nihil">Pilih induk ${l}</span>`}</button>`; $('button', q).onclick = () => { X2.slot = k; $$('.induk', view).forEach(z => z.setAttribute('aria-pressed', false)); $('button', q).setAttribute('aria-pressed', true); $('.rak button', view).focus(); }; });
    $('#rak').innerHTML = S.flowers.map(f => `<button type="button" data-p="${f.id}" aria-pressed="${f.id === X2.a || f.id === X2.b}">${cv(f.g, 'head', 180, 180)}<span>${esc(f.name)}</span><small>${ORIGIN[f.origin]}</small></button>`).join('');
    $$('[data-p]', view).forEach(q => q.onclick = () => {
      const id = q.dataset.p, o = X2.slot === 'a' ? 'b' : 'a', sc = $('#rak').scrollLeft; if (X2[o] === id) { X2[o] = null; } X2[X2.slot] = id; X2.kid = null; X2.slot = o; cross(); $('#rak').scrollLeft = sc; const n = $(`[data-p="${id}"]`, view); n && n.focus({ preventScroll: true });
      if (X2.a && X2.b && phone.matches) $('#hasil').scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' });
    });
    const h = $('#hasil'), w = $('#waris'); w.innerHTML = '';
    if (X2.kid) kid(h, w, a, b);
    else { h.innerHTML = a && b ? '<button type="button" class="btn terang big" id="go">Silangkan</button>' : `<p style="max-width:22ch">Pilih ${a || b ? 'satu bunga lagi' : 'dua bunga'} dari daftar di bawah.</p>`; if (a && b) $('#go').onclick = pollinate; }
    paint(view);
  }
  function pollinate() {
    const a = fl(X2.a), b = fl(X2.b), seed = (Math.random() * 1e9) | 0, my = ++X2.job; X2.kid = null; stopLives(view); $('#waris').innerHTML = '';
    $('#hasil').innerHTML = `<div class="serbuk" aria-hidden="true">${Array.from({ length: 12 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div><p role="status" tabindex="-1">Menyilangkan…</p>`; $('#hasil p').focus({ preventScroll: true });
    setTimeout(() => { if (my !== X2.job || !$('#hasil')) return; X2.kid = G.breed(a, b, seed); X2.name = G.blendName(a.name, b.name); cross(); if (!phone.matches) { $('#anak').focus({ preventScroll: true }); return; } $('#hasil .hidup').focus({ preventScroll: true }); $('#fk .btn').scrollIntoView({ block: 'end', behavior: calm.matches ? 'auto' : 'smooth' }); }, calm.matches ? 80 : 1300);
  }
  function kid(h, w, a, b) {
    const k = X2.kid;
    h.innerHTML = `${k.rare ? '<p class="langka">Warna langka muncul</p>' : ''}${hidup('Anak persilangan ' + a.name + ' dan ' + b.name)}<form class="namai" id="fk" novalidate><label class="label" for="anak" style="width:100%;margin:0">Nama bunga baru</label><input class="teks" id="anak" maxlength="32" autocomplete="off" value="${esc(X2.name)}" aria-describedby="ksalah"><button class="btn terang">Tanam di kebunku</button><p class="salah" id="ksalah"></p></form><button type="button" class="link" id="lagi">Silangkan lagi</button>`;
    const src = { A: a.name, B: b.name, AB: 'keduanya', M: 'mutasi' };
    w.innerHTML = `<div style="padding:0 clamp(1rem,3vw,2.5rem)"><table class="waris"><caption style="text-align:left;font:400 1.5rem var(--serif);padding-bottom:.4rem">Sifat yang diwarisi</caption><thead><tr><th scope="col">Sifat</th><th scope="col">Hasil</th><th scope="col">Dari</th></tr></thead><tbody>${k.traits.map(t => `<tr><th scope="row">${t.k}</th><td>${esc(t.v)}</td><td>${esc(src[t.from])}</td></tr>`).join('')}</tbody></table><p class="catat bawahwaris">Aturan permainan Tandurasa, bukan hasil persilangan nyata.</p></div>`;
    live($('.hidup', h), k.g); $('#anak').oninput = e => { X2.name = e.target.value; $('#ksalah').textContent = ''; }; $('#lagi').onclick = pollinate;
    $('#fk').onsubmit = e => { e.preventDefault(); const n = X2.name.trim(); if (!n) { $('#ksalah').textContent = 'Beri nama dulu supaya bisa ditanam.'; $('#anak').focus(); return; } const f = { origin: 'silang', name: n, slug: null, g: k.g, parents: [a.name, b.name] }; X2.kid = X2.a = X2.b = null; X2.slot = 'a'; plant(f); };
  }

  /* ---------- buket ---------- */
  let sel = -1, past = [], next = [];
  // Teks kartu hanya ikut disimpan oleh "Mulai lagi", supaya mengurungkan geseran bunga tidak menghapus tulisan.
  const snap = card => JSON.stringify([S.bouquet.items, S.bouquet.paper, S.bouquet.tissue, card ? S.bouquet.card : null]);
  const mark = s => { past.push(s || snap()); if (past.length > 60) past.shift(); next = []; basi(); };
  const back = (from, to) => { if (!from.length) return; basi(); const [i, p, t, c] = JSON.parse(from.pop()); to.push(snap(c)); Object.assign(S.bouquet, { items: i, paper: p, tissue: t }, c ? { card: c } : {}); sel = -1; save(); if (cur === 'buket') vBuket(); };
  const focusOn = (...q) => { const e = q.map(k => $(k)).find(k => k && !k.disabled); if (e) e.focus(); };
  function addToBouquet(f, at) {
    const I = S.bouquet.items; if (I.length >= MAX) { toast('Buketnya sudah penuh, paling banyak ' + MAX + ' tangkai. Buang satu dulu untuk menambah.'); return; }
    let p = at; if (!p) { let bd = -1; for (let k = 0; k < MAX * 2; k++) { const q = B.spot(k), d = I.length ? Math.min(...I.map(i => Math.hypot(i.x - q.x, i.y - q.y))) : 1e3 - k; if (!p || d > bd + 24) { bd = d; p = q; } } }
    mark(); I.push(B.clamp({ fid: f.id, name: f.name, o: f.origin, g: f.g, x: p.x, y: p.y, s: 1, r: (Math.random() - .5) * .5 })); sel = I.length - 1; save();
  }
  function vBuket() {
    const st = S.bouquet, F = S.flowers;
    if (!F.length && !st.items.length) { view.innerHTML = '<div class="kepala"><div><h1>Rangkai buket</h1></div></div><div class="kosong"><h2>Belum ada bunga untuk dirangkai</h2><p>Buket memakai bunga dari kebunmu: preset, dari foto, dan hasil persilangan.</p><div class="aksi"><button type="button" class="btn terang" id="pr">Tanam bunga preset</button><a class="btn alt" href="#/foto">Tanam dari foto</a></div></div>'; $('#pr').onclick = picker; return; }
    const half = narrow.matches ? F.length : Math.ceil(F.length / 2), it = (f, i) => `<button type="button" class="lepas" data-l="${f.id}" style="--rot:${((i * 37) % 17) - 8}deg" aria-label="Tambah ${esc(f.name)} ke buket">${cv(f.g, 'plant', 260, 390)}<span>${esc(f.name)}</span><small>${ORIGIN[f.origin]}</small></button>`;
    const sw = (k, l, L) => `<fieldset class="swatch" data-sw="${k}"><legend>${l}</legend>${L.map((c, i) => `<button type="button" style="--w:${c[1]}" aria-label="${l} ${c[0].toLowerCase()}" title="${c[0]}" aria-pressed="${st[k] === i}"></button>`).join('')}</fieldset>`;
    view.innerHTML = `<div class="rangkai"><div class="alat"><h1>Rangkai buket</h1><div><button type="button" class="kecil" id="undo">Urungkan</button><button type="button" class="kecil" id="redo">Ulangi</button><button type="button" class="kecil" id="acak">Acak susunan</button><button type="button" class="kecil" id="ulang">Mulai lagi</button><button type="button" class="kecil" id="dalam" aria-expanded="false"></button></div><p class="catat">Ketuk bunga untuk menambah. Seret di buket untuk menggeser, ketuk satu bunga untuk mengaturnya.</p></div>
    <div class="daftar" id="daftar" hidden></div><div class="sisi kiri">${F.length ? F.slice(0, half).map(it).join('') : '<div class="ajak"><p>Kebunmu kosong. Buket ini tetap bisa diatur, tapi butuh bunga baru untuk ditambah.</p><button type="button" class="btn terang" id="pr">Tanam bunga preset</button></div>'}</div>
    <div class="pentas"><canvas id="pentas" width="${B.W}" height="${B.H}" tabindex="0" role="img"></canvas><div class="setir" id="setir" role="toolbar" aria-label="Atur bunga terpilih" hidden></div></div>
    <div class="sisi kanan">${F.slice(half).map((f, i) => it(f, i + half)).join('')}</div>
    <div class="bawah">${sw('paper', 'Kertas', B.PAPERS)}${sw('tissue', 'Tisu', B.TISSUES)}<button type="button" class="btn terang big" id="kartu">Tulis kartu dan selesai</button></div></div>`;
    paint(view); if ($('#pr')) $('#pr').onclick = picker; const c = $('#pentas'), ctx = c.getContext('2d'); let drag = null;
    const xy = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * B.W, (e.clientY - r.top) / r.height * B.H]; };
    let queued = false; const redraw = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; if (c.isConnected) B.draw(ctx, st, sel); }); };
    const ICON = { kecil: ['Kecilkan', '<path d="M5 12h14"/>'], besar: ['Besarkan', '<path d="M5 12h14M12 5v14"/>'], putar: ['Putar', '<path d="M19 12a7 7 0 1 1-2-5l2 2M19 4v5h-5"/>'], depan: ['Pindahkan ke lapisan depan', '', 'Depan'], belakang: ['Pindahkan ke lapisan belakang', '', 'Belakang'], buang: ['Buang dari buket', '<path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"/>'] };
    const act = a => { const I = st.items, i = I[sel]; if (!i) return; mark(); if (a === 'kecil') i.s = Math.max(.6, i.s - .12); if (a === 'besar') i.s = Math.min(1.7, i.s + .12); if (a === 'putar') i.r += Math.PI / 8; if (a === 'depan') { I.push(I.splice(sel, 1)[0]); sel = I.length - 1; } if (a === 'belakang') { I.unshift(I.splice(sel, 1)[0]); sel = 0; } if (a === 'buang') { I.splice(sel, 1); sel = -1; } sync(); };
    function sync() {
      save(); redraw(); const n = st.items.length, i = st.items[sel], t = $('#setir'), was = t.contains(document.activeElement) && document.activeElement.dataset.a;
      $('#undo').disabled = !past.length; $('#redo').disabled = !next.length; $('#acak').disabled = n < 2; $('#ulang').disabled = !n; $('#kartu').disabled = !n; $('#dalam').textContent = 'Dalam buket (' + n + '/' + MAX + ')'; $('#dalam').disabled = !n; $$('.lepas', view).forEach(b => b.setAttribute('aria-disabled', n >= MAX));
      c.setAttribute('aria-label', n ? 'Buket berisi ' + n + ' bunga' + (i ? '. Terpilih: ' + i.name + '. Panah untuk menggeser, Delete untuk membuang.' : '.') : 'Bungkus buket masih kosong.');
      t.hidden = !i; if (i && !t.firstChild) { t.innerHTML = Object.entries(ICON).map(([k, v]) => `<button type="button" class="kecil" data-a="${k}" title="${v[0]}"${v[2] ? '>' + v[2] : ` aria-label="${v[0]}"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${v[1]}</svg>`}</button>`).join(''); $$('button', t).forEach(b => b.onclick = () => act(b.dataset.a)); }
      if (was && !i) c.focus(); if (!$('#daftar').hidden) n ? list() : shut();
    }
    function shut() { $('#daftar').hidden = true; $('#dalam').setAttribute('aria-expanded', false); }
    function list() { const L = $('#daftar'); L.innerHTML = '<ol>' + st.items.map((i, k) => `<li>${cv(i.g, 'head', 96, 96)}<span>${esc(i.name)}<small>${ORIGIN[i.o]}</small></span><button type="button" class="kecil" data-pi="${k}" aria-label="Pilih ${esc(i.name)}">Pilih</button><button type="button" class="kecil" data-bu="${k}" aria-label="Buang ${esc(i.name)}">Buang</button></li>`).join('') + '</ol>'; $$('[data-pi]', L).forEach(b => b.onclick = () => { sel = +b.dataset.pi; shut(); sync(); c.focus(); }); $$('[data-bu]', L).forEach(b => b.onclick = () => { mark(); st.items.splice(+b.dataset.bu, 1); sel = -1; sync(); st.items.length ? $('[data-bu]', L).focus() : c.focus(); }); paint(L); }
    c.onpointerdown = e => { const p = xy(e), k = B.hit(st, p[0], p[1]); sel = k; if (k >= 0) { const i = st.items[k]; drag = { dx: i.x - p[0], dy: i.y - p[1], before: snap(), moved: false }; c.setPointerCapture(e.pointerId); } sync(); };
    // Di layar sentuh, menggeser area kosong tetap menggulung halaman; hanya bunga yang menahan gulungan.
    c.addEventListener('touchstart', e => { const p = e.touches.length === 1 && xy(e.touches[0]); if (p && B.hit(st, p[0], p[1]) >= 0) e.preventDefault(); }, { passive: false });
    c.onpointermove = e => { const p = xy(e); if (!drag) { c.style.cursor = B.hit(st, p[0], p[1]) >= 0 ? 'grab' : ''; return; } const i = st.items[sel], x = p[0] + drag.dx, y = p[1] + drag.dy; if (!drag.moved && Math.hypot(x - i.x, y - i.y) < 6) return; drag.moved = true; $('#setir').hidden = true; i.x = x; i.y = y; B.clamp(i); c.style.cursor = 'grabbing'; redraw(); };
    c.onpointerup = c.onpointercancel = () => { if (!drag) return; if (drag.moved) mark(drag.before); drag = null; c.style.cursor = ''; sync(); };
    c.onkeydown = e => { const i = st.items[sel], m = { ArrowLeft: [-14, 0], ArrowRight: [14, 0], ArrowUp: [0, -14], ArrowDown: [0, 14] }[e.key]; if (!i) return; if (m) { e.preventDefault(); mark(); i.x += m[0]; i.y += m[1]; B.clamp(i); sync(); } else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); act('buang'); } else if (e.key === 'Escape') { sel = -1; sync(); } };
    $$('.lepas', view).forEach(b => {
      const f = F.find(q => q.id === b.dataset.l); let s = null, ghost = null, skip = false;
      b.onclick = () => { if (skip) { skip = false; return; } addToBouquet(f); sync(); };
      b.onpointerdown = e => { skip = false; if (e.pointerType !== 'touch' && !e.button) { s = [e.clientX, e.clientY]; b.setPointerCapture(e.pointerId); } };
      b.onpointermove = e => { if (!s) return; if (!ghost && Math.hypot(e.clientX - s[0], e.clientY - s[1]) > 8) { ghost = document.createElement('canvas'); ghost.width = ghost.height = 300; ghost.className = 'hantu'; ghost.getContext('2d').drawImage(sprite(f.g, 'head', 440, 440), 0, 0, 300, 300); body.append(ghost); } if (ghost) { ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px'; } };
      b.onpointerup = b.onpointercancel = e => { s = null; if (!ghost) return; ghost.remove(); ghost = null; skip = true; setTimeout(() => { skip = false; }, 50); const p = xy(e); if (e.type === 'pointerup' && p[0] > 0 && p[0] < B.W && p[1] > 0 && p[1] < B.H) { addToBouquet(f, { x: p[0], y: p[1] }); sync(); } };
      b.ondragstart = e => e.preventDefault();
    });
    $$('[data-sw] button', view).forEach(b => b.onclick = () => { const k = b.parentNode.dataset.sw, L = $$('button', b.parentNode); mark(); st[k] = L.indexOf(b); L.forEach(q => q.setAttribute('aria-pressed', q === b)); sync(); });
    $('#undo').onclick = () => { back(past, next); focusOn('#undo', '#redo', '#pentas'); }; $('#redo').onclick = () => { back(next, past); focusOn('#redo', '#undo', '#pentas'); };
    $('#acak').onclick = () => { mark(); const o = st.items.map((_, i) => i).sort(() => Math.random() - .5), a = Math.random() * 6.28; st.items.forEach((i, k) => { const p = B.spot(o[k]), dx = p.x - 500, dy = (p.y - 400) * 1.15; i.x = 500 + dx * Math.cos(a) - dy * Math.sin(a); i.y = 400 + (dx * Math.sin(a) + dy * Math.cos(a)) * .87; i.r = (Math.random() - .5) * .7; B.clamp(i); }); sel = -1; sync(); };
    $('#ulang').onclick = () => ask('Mulai buket baru?', 'Semua bunga dan tulisan kartunya dikosongkan. Tombol Urungkan bisa mengembalikannya.', 'Mulai lagi', () => { mark(snap(true)); st.items = []; st.card = emptyB().card; sel = -1; sync(); toast('Buket dikosongkan.', 'Kembalikan', () => { back(past, next); }, 'buket'); });
    $('#dalam').onclick = e => { const L = $('#daftar'); L.hidden = !L.hidden; e.currentTarget.setAttribute('aria-expanded', !L.hidden); if (!L.hidden) list(); };
    $('.rangkai').onkeydown = e => { if (e.key === 'Escape' && !$('#daftar').hidden) { e.preventDefault(); shut(); $('#dalam').focus(); } };
    $('.rangkai').addEventListener('pointerdown', e => { if (!$('#daftar').hidden && !e.target.closest('#daftar,#dalam')) shut(); });
    $('#kartu').onclick = finish; sync();
  }
  function finish() {
    const st = S.bouquet, c = st.card, d = $('#card');
    openDialog(d, `${X}<div class="kartu"><div class="lihat"><canvas id="jadi" role="img" aria-label="Hasil buket dengan kartu"></canvas></div><form id="fc"><h2 id="c-title">Kartu untuk buketmu</h2><div><label class="label" for="to">Untuk</label><input class="teks" id="to" maxlength="24" autocomplete="off" value="${esc(c.to)}"></div><div><label class="label" for="msg">Pesan</label><textarea class="teks" id="msg" maxlength="140" aria-describedby="sisa">${esc(c.msg)}</textarea><p class="catat" id="sisa"></p></div><div><label class="label" for="from">Dari</label><input class="teks" id="from" maxlength="24" autocomplete="off" value="${esc(c.from)}"></div><div class="aksi"><button class="btn big" id="simpan">Simpan gambar</button><button type="button" class="btn alt big" data-close>Ubah rangkaian</button></div><p id="beres" role="status"></p></form></div>`);
    let t, cut = false; const draw = () => { if ($('#jadi')) { cut = B.poster($('#jadi'), st, c); count(); } }, count = () => $('#sisa').textContent = cut ? 'Pesannya terlalu tinggi untuk kartu, jadi akhirnya terpotong. Kurangi barisnya.' : $('#msg').value.length + ' dari 140 karakter. Kartu boleh dikosongkan.';
    ['to', 'msg', 'from'].forEach(k => $('#' + k).oninput = e => { c[k] = e.target.value; count(); clearTimeout(t); t = setTimeout(draw, 160); $('#beres').textContent = save() ? '' : 'Tulisan ini belum tersimpan di peramban. Simpan gambarnya sebelum menutup halaman.'; }); count(); draw();
    if (document.fonts) Promise.all([document.fonts.load('34px "Young Serif"'), document.fonts.load('600 24px "Schibsted Grotesk"')]).then(draw, () => {});
    $('#fc').onsubmit = e => { e.preventDefault(); clearTimeout(t); draw(); $('#jadi').toBlob(b => { if (!b) { $('#beres').textContent = 'Gambar gagal dibuat. Coba simpan sekali lagi.'; return; } const a = document.createElement('a'), u = URL.createObjectURL(b); a.href = u; a.download = 'buket-tandurasa.png'; body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 9000); $('#beres').textContent = 'Buketmu selesai. Gambarnya ada di folder unduhan: buket-tandurasa.png'; $('#beres').scrollIntoView({ block: 'nearest' }); }, 'image/png'); };
  }

  /* ---------- halaman depan ---------- */
  let field, fieldFail = false, dive;
  function landing() {
    const d = $('#depan'); body.classList.remove('menyelam'); d.classList.remove('anim'); void d.offsetWidth; if (!calm.matches) d.classList.add('anim');
    if (!field && !fieldFail) { try {
      const f = $('#field'); f.addEventListener('webglcontextlost', () => { if (field) field.stop(); field = null; const n = f.cloneNode(); f.replaceWith(n); setTimeout(() => { if (cur === 'depan') landing(); }, 900); }, { once: true }); field = new Field(f, calm.matches);
    } catch (e) { fieldFail = true; } } if (field) field.start();
  }
  $('#masuk').onclick = e => { if (calm.matches || !field || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); field.diveTo = 1; body.classList.add('menyelam'); dive = setTimeout(() => { location.hash = '#/taman'; }, 850); };

  /* ---------- rute ---------- */
  const R = { taman: [vTaman, 'Taman bersama'], kebun: [vKebun, 'Kebunku'], foto: [vFoto, 'Tanam dari foto'], silang: [vSilang, 'Silangkan'], buket: [vBuket, 'Buket'] };
  let cur;
  function route() {
    const k = location.hash.replace(/^#\/?/, ''), r = R[k], name = r ? k : 'depan', moved = cur !== undefined && cur !== name; clearTimeout(dive); job++; X2.job++; if (P && !P.an) P = null; stopLives(); $$('dialog[open]').forEach(d => d.close());
    body.dataset.view = name; $$('#nav a').forEach(a => a.getAttribute('href') === '#/' + name ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    document.title = (r ? r[1] + ' · ' : '') + 'Tandurasa'; cur = name;
    if (!r) { view.innerHTML = ''; landing(); return; } if (field) field.stop(); body.classList.remove('menyelam');
    if (moved) scrollTo(0, 0);
    try { r[0](); } catch (e) { if (e && e.message === 'no-webgl2') view.innerHTML = '<div class="kosong"><h2>Bunga 3D tidak bisa ditampilkan</h2><p>Peramban ini tidak mendukung WebGL2, atau akselerasi grafis sedang mati. Coba Chrome, Edge, Firefox, atau Safari versi baru.</p></div>'; else { console.error(e); view.innerHTML = '<div class="kosong"><h2>Halaman ini gagal dibuka</h2><p>Kebunmu tetap tersimpan. Muat ulang halaman, atau pindah ke Taman bersama.</p><div class="aksi"><button type="button" class="btn" id="muat">Muat ulang</button><a class="btn alt" href="#/taman">Ke Taman bersama</a></div></div>'; $('#muat').onclick = () => location.reload(); } }
    if (moved) view.focus({ preventScroll: true });
  }
  view.addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (b) detail(b.dataset.open); });
  $('.skip').onclick = e => { e.preventDefault(); (cur === 'depan' ? $('#masuk') : view).focus(); };
  addEventListener('hashchange', route);
  [phone, narrow].forEach(m => m.addEventListener('change', () => { if (cur === 'kebun' || cur === 'buket') route(); }));

  /* ---------- tekstur krayon untuk tanah ---------- */
  (function () {
    const q = rng(9), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1800; c.height = 52; x.fillStyle = '#000'; x.beginPath(); x.moveTo(0, 52);
    for (let i = 0; i <= 300; i++) { const t = i / 300, y = 20 + Math.sin(t * 6.283 * 3) * 6 + Math.sin(t * 6.283 * 7 + 1) * 5 + (i % 300 ? (q() - .5) * 9 : 0); x.lineTo(t * 1800, y); } x.lineTo(1800, 52); x.fill();
    const s = document.documentElement.style; s.setProperty('--rough', `url(${c.toDataURL()})`);
    c.width = 480; c.height = 220; x.lineCap = 'round'; for (let i = 0; i < 520; i++) { const a = q() * 480, b = q() * 220, l = 14 + q() * 44; x.strokeStyle = q() < .55 ? 'rgba(255,220,170,.10)' : 'rgba(0,0,0,.17)'; x.lineWidth = 1.5 + q() * 4; [-480, 0, 480].forEach(o => { x.beginPath(); x.moveTo(a + o, b); x.lineTo(a + o + l, b + (q() - .5) * 9); x.stroke(); }); } s.setProperty('--crayon', `url(${c.toDataURL()})`);
  })();
  try { const m = $('#mark'); m.getContext('2d').drawImage(sprite(HERO, 'head', 72, 72), 0, 0); } catch (e) { /* tanpa WebGL2 */ }
  load(); showBad(); $('#coba').onclick = () => { if (save()) toast('Sekarang sudah tersimpan.'); };
  route(); if (notice) toast(notice);
})();
