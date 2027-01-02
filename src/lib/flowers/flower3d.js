/* Tandurasa: mesin bunga 3D. Setiap bunga dibangun dari "genom" (angka + warna),
 bukan dari berkas model. Genom yang sama dipakai preset, foto, dan persilangan. */
const TAU = Math.PI * 2, GOLD = 2.399963;

function rng(seed) {
  let a = (seed * 2654435761) >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const hexToRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const rgbToHex = c => '#' + c.map(v => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0')).join('');

/* ---------- mesh ---------- */
// 16 angka per titik: A(part,t,s,acak) B(phi,L,hw,r0 | xyz,_) C(elev,curl,cup,y0) D(ruf,twist,layer,W)
const PETAL = 0, DOME = 1, BEAD = 2, STEM = 3, LEAF = 4, SEPAL = 5, TUBE = 6, LIP = 7, GAGANG = 8; // GAGANG: hijau seperti batang, tapi ikut kepala bunga

/* ---------- susunan: banyak kuntum kecil di satu batang ---------- */
// susun: 1 tandan, 2 bola atau payung, 3 berseling kiri dan kanan. m kuntum berukuran uk, selebar lb, setinggi tg.
// Dibatasi juga oleh jumlah kelopaknya, karena mesh-nya sebesar perkalian keduanya.
const kuntum = g => Math.max(1, Math.min(90, Math.round(g.m || 12), 700 / (g.n * g.layers) | 0));
/** Letak tiap kuntum: { p, arah, uk, buka }. `arah` sumbu kuntumnya, `buka` kurang dari 1 untuk kuncup di ujung tandan. */
function letak(g) {
  const m = kuntum(g), lb = g.lb || .4, tg = g.tg || 1.2, uk = g.uk || .3, naik = g.naik ?? .35, out = [];
  for (let i = 0; i < m; i++) {
    const t = m > 1 ? i / (m - 1) : 0, norm = (x, y, z) => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
    if (g.susun === 2) {
      const y = 1 - (i + .5) / m * 2 * (g.cap || .5), r = Math.sqrt(1 - y * y), a = i * GOLD, d = [Math.cos(a) * r, y, -Math.sin(a) * r];
      out.push({ p: [d[0] * lb, (d[1] - 1 + 2 * (g.cap || .5) * .5) * lb * (g.pipih || 1) + (g.gagang ? lb * .6 : 0), d[2] * lb], arah: norm(d[0], d[1] + (g.gagang ? .5 : 0), d[2]), uk, buka: 1 });
    } else {
      const a = g.susun === 3 ? (i % 2 ? Math.PI : 0) + .35 : i * GOLD, w = lb * (1 - (g.runcing ?? .5) * t);
      out.push({ p: [Math.cos(a) * w, t * tg, -Math.sin(a) * w], arah: norm(Math.cos(a), naik, -Math.sin(a) + (g.susun === 3 ? 1.1 : 0)), uk: uk * (1 - (g.runcing ?? .5) * t), buka: 1 - Math.max(0, t - .6) / .4 * (g.kuncup ?? .7) });
    }
  }
  return out;
}

function outline(g) {
  const p = g.p, q = g.q, r = g.r, f = t => Math.pow(t, p) * Math.pow(Math.max(0, 1 - Math.pow(t, q)), r);
  let m = 0; for (let i = 1; i < 60; i++) m = Math.max(m, f(i / 60));
  return t => f(t) / m;
}

function buildMesh(g, lod) {
  const v = [], idx = [], R = rng(g.seed || 7);
  // Kuntum di dalam susunan kecil, jadi mesh-nya sekasar bunga yang jauh.
  const majemuk = !!g.susun, hi = lod === 0 && !majemuk, NT = hi ? 12 : lod === 1 || majemuk && !lod ? 6 : 4, NS = hi ? 8 : lod === 1 && !majemuk ? 4 : 2;
  let n = 0, K = null; const e = majemuk ? [] : null; // e: letak dan arah kuntum tiap titik
  const push = (...a) => { for (let i = 0; i < 16; i++) v.push(a[i] || 0); if (e) K ? e.push(...K.p, K.uk, ...K.arah, K.buka) : e.push(0, 0, 0, 1, 0, 1, 0, 1); return n++; };

  function petal(part, phi, L, W, r0, elev, curl, cup, y0, ruf, tw, layer, shape, notch) {
    const rnd = R(), base = n;
    for (let i = 0; i <= NT; i++) {
      const t = Math.sin((i / NT) * Math.PI / 2), hw = Math.max(shape(t), t < .1 ? .1 : 0) * W;
      for (let j = 0; j <= NS; j++) {
        const s = (j / NS) * 2 - 1;
        const tt = t * (1 - (notch || 0) * Math.pow(1 - Math.abs(s), 1.5) * t * t);
        push(part, tt, s, rnd, phi, L, hw, r0, elev, curl, cup, y0, ruf, tw, layer, W);
      }
    }
    grid(base, NT, NS);
  }
  function grid(base, a, b) {
    for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) {
      const k = base + i * (b + 1) + j;
      idx.push(k, k + 1, k + b + 1, k + 1, k + b + 2, k + b + 1);
    }
  }
  // bola kecil: tiga cincin bersisi tujuh dengan dua kutub
  function bead(x, y, z, r, c, part) {
    const b = n, rnd = R(), id = part === undefined ? BEAD : part, S = 7, at = (a, h) => push(id, c, 0, rnd, x + Math.cos(a) * Math.sqrt(1 - h * h) * r, y + h * r, z - Math.sin(a) * Math.sqrt(1 - h * h) * r);
    at(0, 1); [.6, -.1, -.75].forEach(h => { for (let i = 0; i < S; i++) at(i / S * TAU, h); }); at(0, -1);
    for (let i = 0; i < S; i++) {
      const q = (i + 1) % S; idx.push(b, b + 1 + i, b + 1 + q);
      for (let k = 0; k < 2; k++) { const u = b + 1 + k * S, d = u + S; idx.push(u + i, d + i, u + q, u + q, d + i, d + q); }
      idx.push(b + 1 + 2 * S + i, b + 1 + 3 * S, b + 1 + 2 * S + q);
    }
  }
  // floret bulat: kerucut rendah bersisi tujuh
  function dot(x, y, z, r, c) {
    const b = n, rnd = R(); push(BEAD, c, 0, rnd, x, y + r * .9, z);
    for (let i = 0; i < 7; i++) push(BEAD, c, 0, rnd, x + Math.cos(i / 7 * TAU) * r, y, z - Math.sin(i / 7 * TAU) * r);
    for (let i = 0; i < 7; i++) idx.push(b, b + 1 + i, b + 1 + (i + 1) % 7);
  }
  function tube(part, pts, rad, seg) {
    const b = n, rnd = R();
    pts.forEach((p, i) => {
      for (let j = 0; j <= seg; j++) {
        const a = j / seg * TAU, rr = typeof rad === 'function' ? rad(i / (pts.length - 1)) : rad;
        push(part, i / (pts.length - 1), j / seg * 2 - 1, rnd, p[0] + Math.cos(a) * rr, p[1], p[2] + Math.sin(a) * rr);
      }
    });
    grid(b, pts.length - 1, seg);
  }

  const shape = outline(g), LY = g.layers;
  function kepala() {
  for (let l = 0; l < LY; l++) {
    const f = LY > 1 ? l / (LY - 1) : 0;
    if (lod === 2 && LY > 3 && l % 2) continue;
    const cnt = Math.max(Math.min(3, g.n), Math.round(g.n * (1 - f * (g.thin || 0))));
    const L = g.len * (1 - f * g.shrink), W = g.wid * (1 - f * g.shrink * .8);
    const off = l * (LY > 2 ? GOLD : Math.PI / cnt) + Math.PI / 2;
    for (let i = 0; i < cnt; i++) {
      const jit = (R() - .5) * (g.jit || .12), phi = off + i / cnt * TAU + jit * .5;
      const side = Math.cos(phi) * Math.cos(phi), z = g.zyg ? .5 + side * 1.05 : 1;
      petal(PETAL, phi, L * (1 + jit * .6), W * z, g.r0 * (LY > 2 ? 1 - f * .6 : 1), g.elev + f * g.rise + jit * .4, g.curl * (1 - f * .5),
        g.cup, f * .12 + (i % 2) * .012 + (g.zyg ? side * .05 : 0), g.ruf, g.tw, f, shape, g.notch);
    }
  }
  // kelopak hijau di belakang
  if (g.sepal !== 0 && !majemuk) {
    const sh = outline({ p: .4, q: 1.5, r: 1 }), c = 5;
    for (let i = 0; i < c; i++) petal(SEPAL, i / c * TAU + .3, g.len * .42, .13, .03, g.elev - .12, .35, .2, -.05, 0, 0, 0, sh, 0);
  }
  // pusat bunga
  const cr = g.cr;
  if (g.ctr === 'disc') {
    const b = n, ring = 4, seg = hi ? 18 : 9, h = cr * .45;
    for (let i = 0; i <= ring; i++) for (let j = 0; j <= seg; j++) {
      const q = i / ring, a = j / seg * TAU;
      push(DOME, q, 0, .5, Math.cos(a) * cr * q, .03 + h * (1 - q * q), -Math.sin(a) * cr * q);
    }
    grid(b, ring, seg);
    const k = hi ? Math.round(60 + cr * 320) : lod === 1 ? 46 : 0;
    for (let i = 0; i < k; i++) {
      const q = Math.sqrt((i + .5) / k), a = i * GOLD;
      dot(Math.cos(a) * cr * q, .035 + h * (1 - q * q), Math.sin(a) * cr * q, cr / Math.sqrt(k) * 1.08, q);
    }
  } else if (g.ctr === 'column') {
    const H = g.len * .92, N = 9, pts = [];
    for (let i = 0; i <= N; i++) { const t = i / N; pts.push([0, t * H, t * t * -.2]); }
    tube(TUBE, pts, t => .05 * (1 - t * .5), hi ? 8 : 5);
    const k = hi ? 46 : 16;
    for (let i = 0; i < k; i++) {
      const t = .45 + .5 * (i / k), a = i * GOLD, rr = .11 + R() * .05;
      bead(Math.cos(a) * rr, t * H, t * t * -.2 + Math.sin(a) * rr, .026, .9);
    }
    for (let i = 0; i < 5; i++) bead(Math.cos(i / 5 * TAU) * .06, H + .05, -.2 + Math.sin(i / 5 * TAU) * .06, .034, .1);
  } else if (g.ctr === 'ring') {
    const k = hi ? 30 : 12, l = cr * 1.5;
    for (let i = 0; i < k; i++) {
      const a = i / k * TAU, w = .75 + R() * .5, x = Math.cos(a), z = Math.sin(a);
      tube(TUBE, [[x * cr * .5, 0, z * cr * .5], [x * cr * w, l * .5, z * cr * w], [x * cr * w * 1.35, l * .85, z * cr * w * 1.35]], .012, 3);
      bead(x * cr * w * 1.35, l * .87, z * cr * w * 1.35, .036, .9);
    }
    for (let i = 0; i < 12; i++) { const q = Math.sqrt(i / 12), a = i * GOLD; bead(Math.cos(a) * cr * .55 * q, cr * .75, Math.sin(a) * cr * .55 * q, cr * .17, .1); }
    tube(TUBE, [[0, 0, 0], [0, cr * .75, 0]], t => cr * (.25 + t * .35), 8);
  } else if (g.ctr === 'lip') {
    const sh = outline({ p: .6, q: 2.2, r: .6 });
    [-Math.PI / 2, -Math.PI / 2 + .85, -Math.PI / 2 - .85].forEach((a, i) =>
      petal(LIP, a, g.len * (i ? .36 : .52), .17, .05, i ? 1.0 : .75, i ? -.4 : .9, .9, .08, .1, 0, i ? 1 : 0, sh, 0));
    for (let i = 0; i < 3; i++) bead((i - 1) * .05, .13, -.03, .055, .2 + i * .1);
  } else if (g.ctr === 'spadix') {
    // tongkol di tengah seludang
    const H = cr * 5, pts = []; for (let i = 0; i <= 6; i++) pts.push([0, i / 6 * H, 0]);
    tube(TUBE, pts, t => cr * .62 * Math.sqrt(1 - Math.pow(t, 6)), hi ? 9 : 5);
    const k = hi ? 110 : 30; for (let i = 0; i < k; i++) { const t = .04 + i / k * .94, a = i * GOLD, w = cr * .6 * Math.sqrt(1 - Math.pow(t, 6)); bead(Math.cos(a) * w, t * H, Math.sin(a) * w, cr * .17, i % 3 / 3); }
  } else if (g.ctr === 'corong') {
    // mahkota tengah narsis
    const H = cr * 1.5, S = hi ? 28 : 12, b = n; for (let i = 0; i <= 5; i++) for (let j = 0; j <= S; j++) { const t = i / 5, a = j / S * TAU, w = cr * (.55 + t * t * .55) * (1 + (j % 2 ? .06 : -.06) * t); push(TUBE, t, j / S * 2 - 1, .5, Math.cos(a) * w, t * H, Math.sin(a) * w); }
    grid(b, 5, S); for (let i = 0; i < 6; i++) bead(Math.cos(i / 6 * TAU) * cr * .25, H * .55, Math.sin(i / 6 * TAU) * cr * .25, cr * .13, .9);
  } else if (majemuk) {
    bead(0, .04, 0, cr, .2);
  } else {
    for (let i = 0; i < 5; i++) bead(Math.cos(i / 5 * TAU) * cr * .4, .05, Math.sin(i / 5 * TAU) * cr * .4, cr * .38, i / 5);
  }
  }
  if (!majemuk) kepala();
  else {
    const L = letak(g); L.forEach(k => { K = k; kepala(); }); K = null;
    // sumbu tandan, atau tangkai kecil yang menyebar dari ujung batang
    if (g.susun !== 2) { const pts = []; for (let i = 0; i <= 6; i++) pts.push([0, i / 6 * (g.tg || 1.2), 0]); tube(GAGANG, pts, t => .042 - t * .022, 5); }
    else L.forEach(({ p }) => tube(GAGANG, [[0, 0, 0], [p[0] * .55, p[1] * .7, p[2] * .55], p], g.gagang ? .016 : .022, 3));
  }
  // tangkai dan daun
  const H = g.stem;
  if (H > 0) {
    const pts = [], N = 9, bend = .09 * H;
    for (let i = 0; i <= N; i++) { const t = i / N; pts.push([Math.sin(t * Math.PI) * bend, t * H, 0]); }
    tube(STEM, pts, t => .055 - t * .018, hi ? 7 : 4);
    const lf = outline({ p: .55, q: 1.5, r: 1 }), nl = lod === 2 ? 1 : 2;
    for (let k = 0; k < nl; k++) {
      const h0 = H * (.24 + k * .2), phi = k ? 2.75 : .35, L = H * (g.leafL || .36), W = g.leafW || .17, e0 = .95, c = 1.1, b = n, rnd = R();
      const nt = hi ? 9 : 4, ns = hi ? 4 : 2, bx = Math.sin(h0 / H * Math.PI) * bend;
      for (let i = 0; i <= nt; i++) for (let j = 0; j <= ns; j++) {
        const t = i / nt, s = j / ns * 2 - 1, hw = lf(t) * W, x = s * hw, rad = L * (Math.sin(e0) - Math.sin(e0 - c * t)) / c;
        const y = L * (Math.cos(e0 - c * t) - Math.cos(e0)) / c + .35 * s * s * hw;
        push(LEAF, t, s, rnd, bx + Math.cos(phi) * rad - Math.sin(phi) * x * .4, h0 + y - x * .45, -Math.sin(phi) * rad + Math.cos(phi) * x * .9, 0, 0, 0, 0, 0, 0, 0, 0, W);
      }
      grid(b, nt, ns);
    }
  }
  return { v: new Float32Array(v), e: e && new Float32Array(e), i: n > 65535 ? new Uint32Array(idx) : new Uint16Array(idx) };
}

/* ---------- shader ---------- */
const VS = `#version 300 es
precision highp float;
layout(location=0) in vec4 A; layout(location=1) in vec4 B; layout(location=2) in vec4 C; layout(location=3) in vec4 D;
layout(location=7) in vec4 K0; layout(location=8) in vec4 K1; // letak + ukuran, dan arah + bukaan kuntum
layout(location=4) in vec4 iPos; layout(location=5) in vec4 iRot; layout(location=6) in vec4 iVar;
uniform mat4 uVP, uView; uniform float uTime, uStemH, uStemOn, uSway, uGrow; uniform vec4 uPtr;
out vec4 vA; out vec4 vD; out vec3 vP; out float vOpen; out vec2 vL; out float vSeed;
void main(){
  float o=clamp(iRot.z*K1.w,0.,1.6); o=o<1.?o*o*(3.-2.*o):o;
  float part=A.x; vec3 p; bool head=true;
  if(part<.5||part==5.||part==7.){
    float a0=C.x, c=C.y, hw=B.z;
    if(part<.5||part==7.){ a0=mix(1.25+D.z*.1,a0,o); c=mix(-.75,c,o); hw*=mix(.6,1.,o); }
    else { a0=mix(1.15,a0,o); c=mix(-.5,c,o); }
    float L=B.y*mix(.72,1.,min(o,1.)); if(part==5.) L*=mix(1.9,1.,min(o,1.));
    c=abs(c)<.02?.02:c; float t=A.y, s=A.z, a=a0-c*t;
    float rad=B.w+L*(sin(a0)-sin(a))/c, y=C.w+L*(cos(a)-cos(a0))/c;
    float off=C.z*s*s*hw+D.x*sin(s*7.+A.w*6.3+t*3.)*t*t*.5+D.y*s*hw;
    rad+=-sin(a)*off; y+=cos(a)*off;
    vec3 dir=vec3(cos(B.x),0.,-sin(B.x)), tan=vec3(sin(B.x),0.,cos(B.x));
    p=dir*rad+vec3(0.,y,0.)+tan*(s*hw);
    vL=vec2(s*B.z,t*B.y);
  } else {
    p=B.xyz; vL=vec2(A.z*D.w,A.y);
    if(part==3.||part==4.) head=false;
    else p*=mix(.25,1.,min(o,1.));
  }
  if(head){
    vec3 ay=K1.xyz, ax=abs(ay.y)>.999?vec3(1.,0.,0.):normalize(cross(vec3(0.,1.,0.),ay));
    p=(ax*p.x+ay*p.y+cross(ax,ay)*p.z)*K0.w+K0.xyz;
  }
  float yaw=iRot.x, pit=iRot.y;
  if(uPtr.w>0.){ vec3 d=uPtr.xyz-(iPos.xyz+vec3(0.,uStemH*iPos.w,0.)); float k=uPtr.w*smoothstep(16.,2.,length(d));
    yaw=mix(yaw,clamp(atan(d.x,max(d.z,.6)),-1.2,1.2),k); pit=mix(pit,clamp(1.57-atan(d.y,length(d.xz)),.3,1.9),k); }
  float sw=uSway*sin(uTime*1.3+iRot.w*6.28+iPos.x*.6), sw2=uSway*sin(uTime*.9+iRot.w*9.);
  float gr=uGrow;
  if(head){
    pit+=sw2*.6; yaw+=sw*.8;
    float cp=cos(pit),sp=sin(pit),cy=cos(yaw),sy=sin(yaw);
    p=vec3(p.x,p.y*cp-p.z*sp,p.y*sp+p.z*cp);
    p=vec3(p.x*cy+p.z*sy,p.y,-p.x*sy+p.z*cy);
    p*=mix(.3,1.,gr); p.y+=uStemH*gr; p.x+=sw*uStemH*.25;
  } else {
    float h=p.y/max(uStemH,.01); p.xz*=uStemOn*mix(.4,1.,gr); p.y*=gr; p.x+=sw*uStemH*.25*h*h;
    if(uStemOn<.5) p=vec3(0.,uStemH,-.02);
  }
  vec3 w=p*iPos.w+iPos.xyz;
  vA=A; vD=D; vOpen=o; vSeed=iVar.x; vP=(uView*vec4(w,1.)).xyz;
  gl_Position=uVP*vec4(w,1.);
}`;
const FS = `#version 300 es
precision highp float;
in vec4 vA; in vec4 vD; in vec3 vP; in float vOpen; in vec2 vL; in float vSeed;
uniform sampler2D uN; uniform vec3 uC[3]; uniform vec3 uK[2]; uniform vec3 uG[2]; uniform int uPat; uniform float uMix,uEye,uLen,uRough;
out vec4 frag;
const vec3 CREAM=vec3(1.,.97,.88);
void main(){
  int part=int(vA.x+.5); float t=vA.y,s=vA.z,rn=vA.w+vSeed; vec3 col; float sh0=0.;
  vec4 a=texture(uN,vec2(vL.x*1.15,vL.y*.13)+rn*vec2(3.7,5.3));
  vec4 a2=texture(uN,vec2(vL.x*2.3,vL.y*.21)+rn*vec2(1.9,8.1));
  vec4 b=texture(uN,vL*.55+rn*5.1);
  if(part==0||part==5||part==7||part==4){
    float W=vD.w, ed=(1.-abs(s))*W;
    if(uRough>0.&&ed<(b.r-.36)*.085*uRough&&t>.12) discard;
    vec3 c0=uC[0],c1=uC[1],c2=uC[2];
    if(part==5||part==4){
      col=mix(uG[0],uG[1],smoothstep(.46,.54,a.r));
      if(abs(s)*W<.012+a2.r*.012) col=mix(col,uG[1]*1.25+.08,.8);
      if(a2.r<.37) col*=.7;
    } else if(part==7){
      col=mix(c2,uK[0],smoothstep(.5,.58,a.r+vD.z*.12)); if(a2.r<.36) col=mix(col,c2*.6,.8);
    } else {
      float j=(fract(rn*7.13)-.5)*.28;
      float k=smoothstep(uMix-.035,uMix+.035,t+(a.r-.5)*1.05+j); col=mix(c0,c1,k);
      if(uPat==1){ float e=1.-smoothstep(uEye-.03,uEye+.03,t+(a.r-.5)*.5); col=mix(col,c2,e); }
      else if(uPat==2){ float vn=max(2.,W*13.); float x=abs(fract(s*vn*.5+.5+(b.r-.5)*.25)-.5)*2.; if(x<.26*(1.-t*.7)&&a2.r>.41&&t<.88) col=mix(col,c2,.92); }
      else if(uPat==3){ float q=texture(uN,vL*1.25+rn).r; if(q>.6-.1*(1.-t)&&t<.82) col=c2; }
      else if(uPat==4){ if(ed<.035+(a.r-.3)*.12||t>.9+(b.r-.5)*.2) col=c1; else col=mix(c0,c2,1.-smoothstep(uEye-.03,uEye+.03,t+(a.r-.5)*.5)); }
      if(a2.r>.68) col=mix(col,mix(col,CREAM,.5),.9);
      else if(a2.r<.315){ float pale=smoothstep(.6,.9,dot(col,vec3(.3,.6,.1))); col=mix(col,mix(c2,col*mix(.6,.8,pale),mix(.5,.9,pale)),.7); }
      col*=mix(.86,1.,smoothstep(0.,.5,t+(1.-vD.z)*.6));
      col=mix(col*.82,col,smoothstep(0.,.25,t+(a.r-.5)*.2));
      float gk=smoothstep(.1,.62,vOpen-t*.18+(a.r-.5)*.4); vec3 gg=mix(uG[0],uG[1],smoothstep(.45,.55,a.r)); if(a2.r>.6) gg=mix(gg,c1,.7);
      col=mix(gg,col,gk);
    }
    if(!gl_FrontFacing&&part!=4) col=mix(col,col*vec3(.74,.68,.8),.3);
  } else if(part==3||part==8){ col=mix(uG[0],uG[1],smoothstep(.45,.55,texture(uN,vec2(s*.5,t*.8)+rn).r)); }
  else if(part==6){ col=mix(uK[0],uK[1],smoothstep(.2,.9,t)*.35); }
  else if(part==2){ float q=t+(fract(rn*13.7)-.5)*.5; col=mix(uK[0],uK[1],step(.55,q)); col=mix(col,col*.62,step(.72,fract(rn*31.3))); if(vOpen<.4) col=mix(uG[0],col,vOpen/.4); }
  else { col=mix(uK[0],uK[1],step(.62,t+(b.r-.5)*.5))*.62; if(vOpen<.4) col=mix(uG[0],col,vOpen/.4); }
  vec3 n=normalize(cross(dFdx(vP),dFdy(vP)));
  float l=dot(n,normalize(vec3(-.35,.75,.55)));
  float lit=smoothstep(-.06,.12,l+(a.r-.5)*.5);
  col=mix(col*vec3(.8,.72,.86),col,lit);
  col*=1.+(b.g-.5)*.12;
  frag=vec4(clamp(col,0.,1.),1.);
}`;
const GVS = `#version 300 es
precision highp float; layout(location=0) in vec3 P; uniform mat4 uVP; out vec3 w; void main(){w=P;gl_Position=uVP*vec4(P,1.);}`;
const GFS = `#version 300 es
precision highp float; in vec3 w; uniform sampler2D uN; uniform vec3 uG[2]; out vec4 f;
void main(){ float a=texture(uN,w.xz*vec2(.09,.05)).r,b=texture(uN,w.xz*vec2(.5,.16)).r; vec3 c=mix(uG[0],uG[1],smoothstep(.5,.56,a)*.8); if(b>.6)c=mix(c,uG[1],.6); if(b<.38)c*=.72; f=vec4(c,1.); }`;

function noiseData(N) {
  const R = rng(42), out = new Uint8Array(N * N * 4), F = new Float32Array(N * N);
  let amp = 1, tot = 0;
  for (const cells of [16, 32, 64, 128]) {
    const g = new Float32Array(cells * cells).map(() => R()), k = cells / N;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const fx = x * k, fy = y * k, x0 = fx | 0, y0 = fy | 0; let u = fx - x0, w = fy - y0; u = u * u * (3 - 2 * u); w = w * w * (3 - 2 * w);
      const x1 = (x0 + 1) % cells, y1 = (y0 + 1) % cells;
      F[y * N + x] += amp * ((g[y0 * cells + x0] * (1 - u) + g[y0 * cells + x1] * u) * (1 - w) + (g[y1 * cells + x0] * (1 - u) + g[y1 * cells + x1] * u) * w);
    }
    tot += amp; amp *= .6;
  }
  // sebar rata supaya ambang warna konsisten
  let m = 0, sd = 0; F.forEach(v => m += v); m /= F.length; F.forEach(v => sd += (v - m) ** 2); sd = Math.sqrt(sd / F.length);
  for (let i = 0; i < N * N; i++) {
    out[i * 4] = Math.max(0, Math.min(255, (0.5 + (F[i] - m) / sd * .13) * 255));
    out[i * 4 + 1] = R() * 255; out[i * 4 + 2] = 128; out[i * 4 + 3] = 255;
  }
  return out;
}

/* ---------- matriks ---------- */
const M = {
  mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; },
  persp(f, as, n, z) { const t = 1 / Math.tan(f / 2); return new Float32Array([t / as, 0, 0, 0, 0, t, 0, 0, 0, 0, (z + n) / (n - z), -1, 0, 0, 2 * z * n / (n - z), 0]); },
  look(e, c) {
    let z = [e[0] - c[0], e[1] - c[1], e[2] - c[2]], l = Math.hypot(...z); z = z.map(v => v / l);
    let x = [z[2], 0, -z[0]]; l = Math.hypot(...x) || 1; x = x.map(v => v / l);
    const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]], d = a => -(a[0] * e[0] + a[1] * e[1] + a[2] * e[2]);
    return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, d(x), d(y), d(z), 1]);
  }
};

const PATS = ['plain', 'eye', 'vein', 'spot', 'edge'];

class Painter {
  constructor(canvas) {
    const gl = this.gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
    if (!gl) throw new Error('no-webgl2');
    this.canvas = canvas; this.cache = new Map();
    gl.vertexAttrib4f(7, 0, 0, 0, 1); gl.vertexAttrib4f(8, 0, 1, 0, 1); // bunga tunggal: satu kuntum, tegak, di pusat
    this.prog = this.link(VS, FS); this.ground = null;
    gl.enable(gl.DEPTH_TEST);
    this.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, noiseData(256));
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  }
  link(vs, fs) {
    const gl = this.gl, p = gl.createProgram();
    [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([k, s]) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); });
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, c = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < c; i++) { const nm = gl.getActiveUniform(p, i).name; u[nm.replace('[0]', '')] = gl.getUniformLocation(p, nm); }
    return { p, u };
  }
  batch(g, lod) {
    const gl = this.gl, m = buildMesh(g, lod), vao = gl.createVertexArray(), vb = gl.createBuffer(), ib = gl.createBuffer(), nb = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, m.v, gl.STATIC_DRAW);
    for (let i = 0; i < 4; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 64, i * 16); }
    const kb = m.e && gl.createBuffer();
    if (kb) { gl.bindBuffer(gl.ARRAY_BUFFER, kb); gl.bufferData(gl.ARRAY_BUFFER, m.e, gl.STATIC_DRAW); for (let i = 0; i < 2; i++) { gl.enableVertexAttribArray(7 + i); gl.vertexAttribPointer(7 + i, 4, gl.FLOAT, false, 32, i * 16); } }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.i, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, nb);
    for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(4 + i); gl.vertexAttribPointer(4 + i, 4, gl.FLOAT, false, 48, i * 16); gl.vertexAttribDivisor(4 + i, 1); }
    gl.bindVertexArray(null);
    return { g, vao, nb, vb, ib, kb, n: m.i.length, type: m.i instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT,
      c: g.c.flatMap(hexToRgb), k: g.cc.flatMap(hexToRgb), gr: (g.leaf || ['#146B4A', '#3FA77F']).flatMap(hexToRgb) };
  }
  free(b) { const gl = this.gl; gl.deleteVertexArray(b.vao); [b.nb, b.vb, b.ib, b.kb].forEach(x => gl.deleteBuffer(x)); }
  begin(w, h) {
    const gl = this.gl; if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; }
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  }
  use(o) {
    const gl = this.gl, u = this.prog.u; gl.useProgram(this.prog.p);
    gl.uniformMatrix4fv(u.uVP, false, o.vp); gl.uniformMatrix4fv(u.uView, false, o.view);
    gl.uniform1f(u.uTime, o.time || 0); gl.uniform1f(u.uSway, o.sway || 0); gl.uniform4fv(u.uPtr, o.ptr || [0, 0, 0, 0]);
    gl.uniform1f(u.uStemOn, o.stem === false ? 0 : 1); gl.uniform1f(u.uGrow, o.grow === undefined ? 1 : o.grow); gl.uniform1i(u.uN, 0);
  }
  draw(b, inst, count, rough) {
    const gl = this.gl, u = this.prog.u, g = b.g;
    gl.uniform3fv(u.uC, b.c); gl.uniform3fv(u.uK, b.k); gl.uniform3fv(u.uG, b.gr);
    gl.uniform1i(u.uPat, PATS.indexOf(g.pat)); gl.uniform1f(u.uMix, g.mix); gl.uniform1f(u.uEye, g.eye || .25);
    gl.uniform1f(u.uStemH, g.stem); gl.uniform1f(u.uRough, rough === undefined ? 1 : rough);
    gl.bindVertexArray(b.vao);
    if (inst) { gl.bindBuffer(gl.ARRAY_BUFFER, b.nb); gl.bufferData(gl.ARRAY_BUFFER, inst, gl.DYNAMIC_DRAW); }
    gl.drawElementsInstanced(gl.TRIANGLES, b.n, b.type, 0, count);
    gl.bindVertexArray(null);
  }
  cached(g) {
    const key = JSON.stringify(g); let b = this.cache.get(key);
    if (b) { this.cache.delete(key); this.cache.set(key, b); return b; }
    b = this.batch(g, 0); this.cache.set(key, b);
    if (this.cache.size > 14) { const [k, o] = this.cache.entries().next().value; this.free(o); this.cache.delete(k); }
    return b;
  }
}

/* ---------- studio: satu WebGL untuk semua gambar bunga ---------- */
let studio = null;
// konteks yang hilang (laptop tidur, GPU sibuk) diganti dengan yang baru
const getStudio = () => studio && !studio.gl.isContextLost() ? studio : (studio = new Painter(document.createElement('canvas')));
// jangkauan kepala bunga (jari-jari dan tinggi di sepanjang sumbunya)
function reach(g) {
  if (!g.susun) return jangkau(g);
  const s = jangkau(g); let R = .1, lo = 0, hi = .1;
  for (const { p, arah: a, uk } of letak(g)) {
    const d = Math.sqrt(1 - a[1] * a[1]), up = Math.max(s.hi * a[1], s.lo * a[1]) + s.R * d, dn = Math.min(s.hi * a[1], s.lo * a[1]) - s.R * d;
    R = Math.max(R, Math.hypot(p[0], p[2]) + uk * Math.max(s.hi * d + s.R * Math.abs(a[1]), s.R * .7)); hi = Math.max(hi, p[1] + uk * up); lo = Math.min(lo, p[1] + uk * dn);
  }
  return { R, lo, hi, mid: (lo + hi) / 2 };
}
function jangkau(g) {
  let R = g.cr, lo = 0, hi = .1;
  for (let l = 0; l < g.layers; l++) {
    const f = g.layers > 1 ? l / (g.layers - 1) : 0, a0 = g.elev + f * g.rise, c = g.curl * (1 - f * .5) || .02, L = g.len * (1 - f * g.shrink), r0 = g.r0 * (g.layers > 2 ? 1 - f * .6 : 1);
    for (let t = .25; t <= 1; t += .25) { const a = a0 - c * t, y = f * .12 + L * (Math.cos(a) - Math.cos(a0)) / c; R = Math.max(R, r0 + L * (Math.sin(a0) - Math.sin(a)) / c); lo = Math.min(lo, y); hi = Math.max(hi, y); }
  }
  if (g.wid > .56) R = Math.hypot(R, g.wid * .6); // sudut kelopak yang sangat lebar
  return { R: Math.max(R, g.wid) * 1.04, lo, hi, mid: (lo + hi) / 2 };
}

// mode: 'plant' (berdiri utuh), 'head' (hanya bunga), 'live' (dapat diputar)
function render(target, g, o) {
  o = o || {}; const p = getStudio(), w = target.width, h = target.height, ss = o.live ? 1 : 2, B = reach(g), R = B.R, as = w / h;
  let view, vp, nod = o.nod;
  if (o.mode === 'head') {
    nod = nod === undefined ? (g.susun ? g.nod || .5 : g.nod ? .8 : 1.25) : nod; const f = .32, ex = Math.hypot(R, (B.hi - B.lo) / 2 * Math.cos(nod)), d = ex * 1.1 / Math.tan(f / 2) / Math.min(1, as) + B.hi, cy = g.stem + B.mid * Math.cos(nod);
    view = M.look([0, cy + d * .06, d], [0, cy, 0]); vp = M.mul(M.persp(f, as, d * .3, d * 3), view);
  } else {
    nod = nod === undefined ? (g.nod || .95) : nod; const top = g.stem + Math.max(g.n === 1 && !g.susun ? R * Math.sin(nod) + B.hi * Math.cos(nod) : 0, R * Math.sin(nod) + Math.max(0, B.mid) * Math.cos(nod), B.hi * Math.cos(nod) + R * .4 * Math.sin(nod)) * 1.04, bot = o.mode === 'live' ? g.stem * .22 : -.02, H = top - bot, f = .34;
    // Bunga berdiri ditambatkan di pangkal batang: bunga lebar dikecilkan agar muat, dan tidak boleh ikut terangkat dari tanah.
    const half = Math.max(H / 2, R * 1.08 / as), d = half * (o.mode === 'live' ? 1.24 : 1.03) / Math.tan(f / 2), cy = bot + (o.mode === 'live' ? H / 2 : half), yaw = o.yaw || 0, pit = o.pitch === undefined ? .12 : o.pitch;
    view = M.look([Math.sin(yaw) * Math.cos(pit) * d, cy + Math.sin(pit) * d, Math.cos(yaw) * Math.cos(pit) * d], [0, cy, 0]); vp = M.mul(M.persp(f, as, d * .2, d * 3), view);
  }
  p.begin(w * ss, h * ss);
  p.use({ vp, view, time: o.time, sway: o.sway, stem: o.mode !== 'head', grow: o.grow });
  p.draw(p.cached(g), new Float32Array([0, 0, 0, 1, o.turn || 0, nod, o.open === undefined ? 1 : o.open, .3, 0, 0, 0, 0]), 1);
  const c = target.getContext('2d'); c.clearRect(0, 0, w, h); c.imageSmoothingQuality = 'high'; c.drawImage(p.canvas, 0, 0, w, h);
  return target;
}
const sprites = new Map();
function sprite(g, mode, w, h) {
  const key = mode + w + 'x' + h + JSON.stringify(g); if (sprites.has(key)) return sprites.get(key);
  const c = document.createElement('canvas'); c.width = w; c.height = h; render(c, g, { mode });
  sprites.set(key, c); if (sprites.size > 160) sprites.delete(sprites.keys().next().value);
  return c;
}

export { Painter, buildMesh, M, GVS, GFS, rng, hexToRgb, rgbToHex, render, sprite, TAU };
