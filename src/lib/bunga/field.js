/* Hamparan bunga di halaman depan. Satu bunga ungu mekar dulu, lalu seluruh taman ikut mekar.
 Bunga-bunga menoleh ke arah kursor, atau ke arah HP dimiringkan. */
import { Painter, M, GVS, GFS, rng } from './flower3d.js';
import { FIELD, HERO, makeGenome } from './data.js';

const LEAFY = makeGenome({ n: 6, layers: 2, len: 1.25, wid: .36, p: .55, q: 1.6, r: .95, elev: .75, curl: 1.1, rise: .5, shrink: .2, tw: .2, r0: .05, mix: .5, cr: .01, stem: .2, sepal: 0,
  c: ['#0F6B4B', '#2F9A72', '#0A4636'], cc: ['#0F6B4B', '#0F6B4B'], seed: 77 });

const gy = (x, z) => .021 * x * x * Math.max(0, Math.min(1, (z + 40) / 46)) - (z > 0 ? z * .16 : 0) + Math.max(0, -z - 14) * -.012;

const RAD = Math.PI / 180, PUTAR = 2 * Math.PI, JANGKAU = .4;
/* Condong HP [ke kanan, menjauh] menurut layar. Lewat arah gravitasi, karena gamma mentah meloncat saat HP dipegang tegak. */
const sikap = (beta, gamma, sudut) => {
  const b = beta * RAD, g = gamma * RAD, s = sudut * RAD, x = -Math.cos(b) * Math.sin(g), y = Math.sin(b);
  return [y * Math.sin(s) - x * Math.cos(s), -Math.atan2(x * Math.sin(s) + y * Math.cos(s), Math.cos(b) * Math.cos(g))];
};
/* Selisih dari posisi awal, -1 sampai 1. Lewat dari itu posisi awalnya ikut terseret, jadi ganti posisi duduk tidak membuat bunga macet di tepi. */
const miring = (nol, kini) => kini.map((k, i) => {
  let d = k - nol[i]; d -= Math.round(d / PUTAR) * PUTAR;
  const v = Math.max(-1, Math.min(1, d / JANGKAU)); nol[i] = k - v * JANGKAU; return v;
});

class Field {
  constructor(canvas, reduced) {
    this.canvas = canvas; this.reduced = reduced; this.p = new Painter(canvas); this.scale = 1; this.ptr = [0, 5, 6, 0]; this.want = [0, 5, 6, 0]; this.dive = 0; this.t = 0;
    const gl = this.p.gl; this.g = this.p.link(GVS, GFS);
    const N = 36, v = [], ix = [];
    for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) { const x = (j / N - .5) * 130, z = 7 - Math.pow(i / N, 1.6) * 75; v.push(x, Math.min(gy(x, z), 5) - .05, z); }
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const k = i * (N + 1) + j; ix.push(k, k + 1, k + N + 1, k + 1, k + N + 2, k + N + 1); }
    this.gvao = gl.createVertexArray(); gl.bindVertexArray(this.gvao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW); this.gn = ix.length; gl.bindVertexArray(null);
    this.layout();
    this.onMove = e => {
      const r = canvas.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 2 - 1, y = 1 - (e.clientY - r.top) / r.height * 2;
      this.tuju(x, y, e.pointerType === 'touch' ? .7 : .8);
    };
    this.onTilt = e => {
      if (e.beta === null) return; // perangkat tanpa sensor mengirim satu event kosong
      const kini = sikap(e.beta, e.gamma, screen.orientation?.angle ?? 0);
      if (!this.nol) { this.nol = kini; this.lepasSentuh(); }
      this.tuju(...miring(this.nol, kini), .7);
    };
    // iPhone hanya menampilkan pertanyaan izin setelah ketukan. Sebelum diizinkan, atau kalau ditolak, sentuhan tetap berlaku.
    this.izin = () => DeviceOrientationEvent.requestPermission().then(s => { if (s === 'granted' && this.running) addEventListener('deviceorientation', this.onTilt); }, () => {});
    this.onResize = () => { this.nol = null; const a = innerWidth / innerHeight; if (Math.abs(a - this.asp) > .12) this.layout(); if (!this.running) this.frame(); };
    this.loop = now => { if (!this.running) return; this.raf = requestAnimationFrame(this.loop); this.step(now); };
  }
  tuju(x, y, kuat) { this.want = [x * 4.2 * this.asp, 2.2 + y * 3.2, 4.4, kuat]; this.last = performance.now(); }
  lepasSentuh() { removeEventListener('pointermove', this.onMove); removeEventListener('pointerdown', this.onMove); }
  layout() {
    const asp = this.asp = innerWidth / innerHeight, R = rng(12), F = FIELD, tot = F.reduce((a, f) => a + f.w, 0), small = innerWidth < 720;
    const hero = this.hero = [asp < 1 ? .35 : 1.15, 0, asp < 1 ? 2.1 : 2.5], sets = new Map();
    const add = (g, lod, a) => { const k = F.indexOf(g) + '|' + lod + (g.id || ''); if (!sets.has(k)) sets.set(k, { g: g.g, lod, d: [] }); sets.get(k).d.push(...a); };
    const leaf = { g: LEAFY, id: 'leaf' }, heroG = { g: HERO, id: 'hero' };
    let z = 3.6, row = 0;
    while (z > -46) {
      const dist = 8.6 - z, half = Math.min(46, dist * .46 * Math.max(asp, .62) + 1.6), step = .84 + dist * .026, lod = dist < 9 ? 0 : dist < 18 ? 1 : 2;
      for (let x = -half + (row % 2) * step * .5; x <= half; x += step) {
        const px = x + (R() - .5) * step * .55, pz = z + (R() - .5) * step * .5, near = Math.hypot(px - hero[0], (pz - hero[2]) * 1.1);
        let r = R() * tot, f = F[0]; for (const q of F) { if ((r -= q.w) <= 0) { f = q; break; } }
        const s = (.5 + R() * .27) * (1 + dist * .004), delay = near * .085 + R() * .35, seed = R();
        if (near > .8 && !(pz > hero[2] && pz - hero[2] < 1.7 && Math.abs(px - hero[0]) < .62)) add(f, lod, [px, gy(px, pz) - .3 - R() * .3 + (px * px * .004), pz, s, (R() - .5) * .9 - px * .05, .85 + R() * .5, delay, seed, R(), 0, 0, 0]);
        else R();
        if (dist < 24) add(leaf, lod ? 1 : 1, [px + step * .5, gy(px, pz) + .08 + R() * .3, pz - .15, .6 + R() * .4, R() * 6, .1 + R() * .5, -9, R(), R(), 0, 0, 0]);
      }
      z -= step * .74; row++;
    }
    add(heroG, 0, [hero[0], gy(hero[0], hero[2]) - .2, hero[2], .78, -.1, 1.12, -.55, .4, .1, 0, 0, 0]);
    if (this.sets) this.sets.forEach(s => this.p.free(s.b));
    this.sets = [...sets.values()]; this.count = 0; this.settled = false;
    this.sets.forEach(s => { s.b = this.p.batch(s.g, s.lod); s.base = new Float32Array(s.d); s.inst = new Float32Array(s.d); s.n = s.d.length / 12; this.count += s.n; delete s.d; });
  }
  start() {
    if (this.running) return; this.t0 = performance.now(); this.settled = false; this.dive = 0; this.diveTo = 0;
    addEventListener('resize', this.onResize);
    if (this.reduced) { this.t = 99; this.frame(); return; }
    this.running = true; addEventListener('pointermove', this.onMove, { passive: true }); addEventListener('pointerdown', this.onMove, { passive: true });
    this.nol = null;
    if (matchMedia('(pointer:coarse)').matches) {
      if (window.DeviceOrientationEvent?.requestPermission) { this.izin(); this.canvas.addEventListener('touchend', this.izin); }
      else addEventListener('deviceorientation', this.onTilt);
    }
    this.prev = performance.now(); this.slow = 0; this.frames = 0; this.raf = requestAnimationFrame(this.loop);
  }
  stop() { this.running = false; cancelAnimationFrame(this.raf); this.lepasSentuh(); removeEventListener('deviceorientation', this.onTilt); removeEventListener('resize', this.onResize); }
  step(now) {
    const dt = Math.min(50, now - this.prev); this.prev = now; this.t = (now - this.t0) / 1000;
    this.frames++; this.slow += dt; if (this.frames === 40) { const avg = this.slow / 40; this.fps = 1000 / avg; if (avg > 21 && this.scale > .5) this.scale *= .8; this.frames = 0; this.slow = 0; }
    if (this.last && now - this.last > 3500) this.want[3] = 0;
    const k = 1 - Math.pow(.004, dt / 1000); for (let i = 0; i < 4; i++) this.ptr[i] += (this.want[i] - this.ptr[i]) * k;
    this.dive += (this.diveTo - this.dive) * (1 - Math.pow(.02, dt / 1000));
    this.frame();
  }
  frame() {
    const c = this.canvas, dpr = Math.min(devicePixelRatio || 1, innerWidth < 720 ? 2 : 1.75) * this.scale, w = Math.round(c.clientWidth * dpr), h = Math.round(c.clientHeight * dpr); if (!w || !h) return;
    const gl = this.p.gl, asp = w / h, fov = asp < 1 ? .98 : .82, d = this.dive, hx = this.hero[0];
    const eye = [d * hx, 3.5 - d * 1.2, 8.6 - d * 4], at = [d * hx, asp < 1 ? 1.1 : 1.35, -6], view = M.look(eye, at), vp = M.mul(M.persp(fov, asp, .1, 120), view);
    this.p.begin(w, h);
    gl.useProgram(this.g.p); gl.uniformMatrix4fv(this.g.u.uVP, false, vp); gl.uniform1i(this.g.u.uN, 0); gl.uniform3fv(this.g.u.uG, new Float32Array([.05, .3, .235, .09, .45, .33])); gl.bindVertexArray(this.gvao); gl.drawElements(gl.TRIANGLES, this.gn, gl.UNSIGNED_SHORT, 0);
    this.p.use({ vp, view, time: this.t, sway: this.reduced ? 0 : .055, ptr: this.ptr });
    const done = this.t > 6;
    this.sets.forEach(s => {
      if (!this.settled) for (let i = 0; i < s.n; i++) { const o = Math.max(0, Math.min(1, (this.t - .95 - s.base[i * 12 + 6]) / .95)); s.inst[i * 12 + 6] = o + Math.sin(Math.min(1, o) * Math.PI) * .12; }
      this.p.draw(s.b, this.settled ? null : s.inst, s.n, s.lod === 2 ? 0 : 1);
    });
    if (done) this.settled = true;
  }
}
export { Field, miring, sikap };
