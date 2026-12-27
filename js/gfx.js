/* Nền tảng đồ hoạ: uniform dùng chung, bộ dựng hình, vật liệu tô bóng kiểu tranh vẽ, kết cấu vẽ bằng canvas */
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const GU = { fade: { value: 0 },
  t: { value: 0 }, sun: { value: V3(.4, .8, .4) }, sunC: { value: new THREE.Color(1, 1, 1) }, lit: { value: new THREE.Color(1, 1, 1) }, shade: { value: new THREE.Color(.7, .65, .8) }, rim: { value: new THREE.Color(.3, .3, .4) },
  amb: { value: new THREE.Color(.6, .6, .7) }, fogC: { value: new THREE.Color(.7, .75, .85) }, fogD: { value: .008 }, top: { value: new THREE.Color(.2, .4, .7) }, hor: { value: new THREE.Color(.8, .8, .8) },
  lamp: { value: new THREE.Vector4(0, -50, 0, 0) }, lampC: { value: new THREE.Color(1, .62, .3) }, night: { value: 0 }, twin: { value: 0 }, noise: { value: null }, moon: { value: V3(0, .5, -1).normalize() }, px: { value: 1 }
};
const _c = new Map();
const col = h => { if (Array.isArray(h)) return h; let c = _c.get(h); if (!c) { const k = new THREE.Color(h); c = [k.r, k.g, k.b]; _c.set(h, c); } return c; };
const mixc = (a, b, t) => { a = col(a); b = col(b); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; };

/* Bộ dựng hình: ghép nhiều mặt cong / khối vào một BufferGeometry để giảm số lệnh vẽ */
class Geo {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.s = []; this.i = []; this.m = null; }
  mat(m) { this.m = m; return this; }
  v(p, n, u, c, s) {
    if (this.m) { const a = V3(...p).applyMatrix4(this.m), b = V3(...n).transformDirection(this.m); p = [a.x, a.y, a.z]; n = [b.x, b.y, b.z]; }
    this.p.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2]); this.u.push(u[0], u[1]); this.c.push(c[0], c[1], c[2]); this.s.push(s); return this.p.length / 3 - 1;
  }
  /* mặt tham số: u chạy vòng quanh (0 = phía trước, sang +x), v từ trên xuống */
  surf(nu, nv, f, o = {}) {
    const P = [], cl = o.closed !== false, base = this.p.length / 3, sgn = o.flip ? -1 : 1;
    for (let j = 0; j <= nv; j++) { const r = []; for (let i = 0; i <= nu; i++) r.push(f(i / nu, j / nv)); P.push(r); }
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const L = i > 0 ? P[j][i - 1] : cl ? P[j][nu - 1] : P[j][0], R = i < nu ? P[j][i + 1] : cl ? P[j][1] : P[j][nu], U = P[Math.max(0, j - 1)][i], D = P[Math.min(nv, j + 1)][i];
      let ax = R[0] - L[0], ay = R[1] - L[1], az = R[2] - L[2], bx = D[0] - U[0], by = D[1] - U[1], bz = D[2] - U[2];
      let nx = by * az - bz * ay, ny = bz * ax - bx * az, nz = bx * ay - by * ax, l = hyp(nx, ny, nz);
      if (l < 1e-9) { const j2 = j === 0 ? 1 : j === nv ? nv - 1 : j, q = P[j2][i], ce = o.center || [0, P[j][i][1], 0]; if (j === 0 || j === nv) { nx = 0; ny = j === 0 ? 1 : -1; nz = 0; if (o.center) { nx = P[j][i][0] - ce[0]; ny = P[j][i][1] - ce[1]; nz = P[j][i][2] - ce[2]; } } else { nx = q[0]; ny = 0; nz = q[2]; } l = hyp(nx, ny, nz) || 1; }
      const u = i / nu, v = j / nv, c = typeof o.c === 'function' ? o.c(u, v) : col(o.c || '#ffffff'), s = typeof o.s === 'function' ? o.s(u, v) : o.s || 0;
      this.v(P[j][i], [nx / l * sgn, ny / l * sgn, nz / l * sgn], o.uv ? o.uv(u, v, P[j][i]) : [u, 1 - v], c, s);
    }
    const w = nu + 1; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = base + j * w + i, b = a + 1, c = a + w, d = c + 1; if (o.flip) this.i.push(a, b, c, b, d, c); else this.i.push(a, c, b, b, c, d); }
    return this;
  }
  ell(x, y, z, rx, ry, rz, c, s = 0, nu = 12, nv = 8) {
    return this.surf(nu, nv, (u, v) => { const a = u * TAU, t = v * Math.PI; return [x + rx * Math.sin(t) * Math.sin(a), y + ry * Math.cos(t), z + rz * Math.sin(t) * Math.cos(a)]; }, { c, s, center: [x, y, z] });
  }
  cyl(x, y0, y1, z, r0, r1, c, n = 10, s = 0, cap = false, uvS = 0) {
    this.surf(n, 1, (u, v) => { const a = u * TAU, r = lerp(r1, r0, v); return [x + r * Math.sin(a), lerp(y1, y0, v), z + r * Math.cos(a)]; }, { c, s, uv: uvS ? (u, v) => [u * TAU * r0 * uvS, (1 - v) * (y1 - y0) * uvS] : null });
    if (cap) this.surf(n, 1, (u, v) => { const a = u * TAU; return [x + r1 * v * Math.sin(a), y1, z + r1 * v * Math.cos(a)]; }, { c, s, uv: uvS ? (u, v, p) => [p[0] * uvS, p[2] * uvS] : null });
    return this;
  }
  /* ống theo đường cong; w = bề rộng, t = bề dày, out(p) = hướng ra ngoài */
  strand(pts, w, t, o = {}) {
    const n = o.n || 10, sd = o.sides || 6, cv = new THREE.CatmullRomCurve3(pts.map(p => V3(...p)), false, 'centripetal'), fr = [];
    const samp = (arr, k) => { const x = k * (arr.length - 1), i = Math.min(arr.length - 2, Math.floor(x)); return lerp(arr[i], arr[i + 1], x - i); };
    for (let j = 0; j <= n; j++) {
      const k = j / n, p = cv.getPoint(k), T = cv.getTangent(k).normalize(); let O = o.out ? V3(...o.out(p, k)) : V3(p.x, 0, p.z); O.addScaledVector(T, -O.dot(T)); if (O.lengthSq() < 1e-8) O.set(0, 0, 1).addScaledVector(T, -T.z); O.normalize();
      fr.push([p, V3().crossVectors(O, T).normalize(), O, samp(w, k), samp(t, k)]);
    }
    const c0 = col(o.c || '#333333'), c1 = col(o.c2 || o.c || '#333333'), hi = o.hi ? col(o.hi) : null, s0 = o.s0 || 0, s1 = o.s1 === undefined ? s0 : o.s1, sp = o.sp || 2;
    return this.surf(sd, n, (u, v) => { const f = fr[Math.round(v * n)], a = u * TAU, x = Math.sin(a) * f[3], y = Math.cos(a) * f[4]; return [f[0].x + f[1].x * x + f[2].x * y, f[0].y + f[1].y * x + f[2].y * y, f[0].z + f[1].z * x + f[2].z * y]; },
      { c: (u, v) => { let c = mixc(c0, c1, v); if (hi) { const h = Math.exp(-Math.pow((v - (o.hp || .28)) / .1, 2)) * .5 * Math.max(0, Math.cos(u * TAU)); c = mixc(c, hi, h); } return c; }, s: (u, v) => s0 + (s1 - s0) * Math.pow(v, sp) });
  }
  box(x, y, z, w, h, d, c, ry = 0, uvS = 0, s = 0) {
    const q = [[[1, 0, 0], [0, 0, -1], [0, 1, 0], w, d, h], [[-1, 0, 0], [0, 0, 1], [0, 1, 0], w, d, h], [[0, 1, 0], [1, 0, 0], [0, 0, -1], h, w, d], [[0, -1, 0], [1, 0, 0], [0, 0, 1], h, w, d], [[0, 0, 1], [1, 0, 0], [0, 1, 0], d, w, h], [[0, 0, -1], [-1, 0, 0], [0, 1, 0], d, w, h]];
    const cs = Math.cos(ry), sn = Math.sin(ry), C = col(c);
    for (const [n, a, b, dn, da, db] of q) {
      const k = this.p.length / 3; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const px = n[0] * dn / 2 + a[0] * i * da / 2 + b[0] * j * db / 2, py = n[1] * dn / 2 + a[1] * i * da / 2 + b[1] * j * db / 2, pz = n[2] * dn / 2 + a[2] * i * da / 2 + b[2] * j * db / 2;
        this.v([x + px * cs + pz * sn, y + py, z - px * sn + pz * cs], [n[0] * cs + n[2] * sn, n[1], -n[0] * sn + n[2] * cs], uvS ? [(i + 1) / 2 * da * uvS, (j + 1) / 2 * db * uvS] : [(i + 1) / 2, (j + 1) / 2], C, s);
      } this.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
    } return this;
  }
  quad(a, b, c, d, n, C, uv = [0, 0, 1, 1], s = [0, 0, 0, 0]) { const k = this.v(a, n, [uv[0], uv[1]], C, s[0]); this.v(b, n, [uv[2], uv[1]], C, s[1]); this.v(c, n, [uv[2], uv[3]], C, s[2]); this.v(d, n, [uv[0], uv[3]], C, s[3]); this.i.push(k, k + 1, k + 2, k, k + 2, k + 3); return this; }
  build() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('aSw', new THREE.Float32BufferAttribute(this.s, 1));
    g.setIndex(this.p.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(this.i, 1) : new THREE.Uint16BufferAttribute(this.i, 1)); g.computeBoundingSphere(); return g;
  }
}

/* ---------- vật liệu nhân vật ---------- */
const SWAY_GLSL = `
attribute float aSw; uniform vec3 uSway; uniform float uT,uPhase,uStride;
vec4 swayPos(vec3 p){
  float w=aSw;
  #ifdef SKIRT
  float sd=clamp(p.x*8.,-1.,1.);
  p.z+=sd*sin(uPhase)*uStride*w*.20; p.y+=abs(sin(uPhase))*uStride*w*.03;
  #endif
  vec4 q=modelMatrix*vec4(p,1.);
  q.xyz+=uSway*w;
  q.x+=sin(uT*1.6+p.y*6.+p.z*5.)*.014*w; q.z+=cos(uT*1.25+p.y*5.+p.x*6.)*.014*w;
  return q;
}`;
function toonMat(U, o = {}) {
  const def = {}; if (o.map) def.MAP = 1; if (o.skirt) def.SKIRT = 1; if (o.face) def.FACE = 1; if (o.glow) def.GLOW = 1;
  return new THREE.ShaderMaterial({
    defines: def, side: o.side === undefined ? THREE.DoubleSide : o.side, transparent: !!o.transparent, depthWrite: o.depthWrite !== false,
    uniforms: { map: { value: o.map || null }, uSway: U.sway, uPhase: U.phase, uStride: U.stride, uFlash: U.flash, uOp: U.op, uTint: U.tint, uKey: U.key, uT: GU.t, uSun: GU.sun, uLit: GU.lit, uShade: GU.shade, uRim: GU.rim, uFogC: GU.fogC, uFogD: GU.fogD, uLamp: GU.lamp, uLampC: GU.lampC },
    vertexShader: `${SWAY_GLSL}
    attribute vec3 color; varying vec3 vN,vW,vC; varying vec2 vUv;
    void main(){ vC=color; vUv=uv; vec4 w=swayPos(position); vW=w.xyz; vN=mat3(modelMatrix)*normal; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `
    uniform sampler2D map; uniform vec3 uSun,uLit,uShade,uRim,uFogC,uLampC,uTint; uniform vec4 uLamp; uniform float uFogD,uFlash,uOp,uKey;
    varying vec3 vN,vW,vC; varying vec2 vUv;
    void main(){
      vec3 N=normalize(vN); if(!gl_FrontFacing) N=-N;
      vec3 base=vC;
      #ifdef MAP
      base*=texture2D(map,vUv).rgb;
      #endif
      vec3 V=normalize(cameraPosition-vW); float nl=dot(N,uSun);
      #ifdef FACE
      nl=nl*.6+.38;
      #endif
      float lit=smoothstep(-.06,.14,nl); float rim=pow(1.-max(dot(N,V),0.),3.);
      vec3 c=base*mix(uShade,uLit,lit);
      vec3 L=uLamp.xyz-vW; float d=length(L); c+=base*uLampC*uLamp.w*(.4+.6*max(dot(N,L/d),0.))/(1.+d*d*.07);
      c+=base*uKey*(.55+.45*dot(N,V))*vec3(1.,.93,.88);
      #ifndef FACE
      c+=uRim*rim*(.35+.65*lit)*(base*.6+.4);
      #endif
      #ifdef GLOW
      c+=base*.35;
      #endif
      c=mix(c*uTint,vec3(1.,.9,.86),uFlash);
      float dz=length(cameraPosition-vW)*uFogD; c=mix(uFogC,c,exp(-dz*dz));
      gl_FragColor=vec4(c,uOp);
      #include <colorspace_fragment>
    }`
  });
}
function outlineMat(U, hex = '#3a2230', skirt) {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide, defines: skirt ? { SKIRT: 1 } : {},
    uniforms: { uSway: U.sway, uPhase: U.phase, uStride: U.stride, uT: GU.t, uC: { value: new THREE.Color(hex) }, uLit: GU.lit, uFogC: GU.fogC, uFogD: GU.fogD, uW: { value: .0016 } },
    vertexShader: `${SWAY_GLSL} varying float vD; uniform float uW;
    void main(){ vec4 w=swayPos(position); vec3 n=normalize(mat3(modelMatrix)*normal); vec4 mv=viewMatrix*w; float d=-mv.z; vD=d; w.xyz+=n*uW*clamp(d,.9,7.); gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform vec3 uC,uFogC,uLit; uniform float uFogD; varying float vD; void main(){ float z=vD*uFogD; gl_FragColor=vec4(mix(uFogC,uC*(.25+.75*uLit),exp(-z*z)),1.);
    #include <colorspace_fragment>
    }`
  });
}

/* ---------- kết cấu canvas ---------- */
function canvasTex(w, h, draw, o = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d', { willReadFrequently: true }), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = o.linear ? THREE.NoColorSpace : THREE.SRGBColorSpace; if (o.repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = o.aniso || 2; return t;
}
function noiseTexture() {
  const n = 256, d = new Uint8Array(n * n * 4);
  const tile = (x, y, f, seed) => { let s = 0, a = .55, m = 0; for (let o = 0; o < 4; o++) { const F = f * (1 << o), X = x * F, Y = y * F, xi = Math.floor(X), yi = Math.floor(Y), fx = X - xi, fy = Y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), h = (i, j) => NP[(((i % F + F) % F * 57 + (j % F + F) % F * 131 + seed * 977 + o * 331) * 7919) & 65535]; s += a * lerp(lerp(h(xi, yi), h(xi + 1, yi), u), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), u), v); m += a; a *= .5; } return s / m * .5 + .5; };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4; d[i] = clamp(tile(x / n, y / n, 4, 1)) * 255; d[i + 1] = clamp(tile(x / n, y / n, 8, 2)) * 255; d[i + 2] = clamp(tile(x / n, y / n, 16, 3)) * 255; d[i + 3] = clamp(tile(x / n, y / n, 32, 4)) * 255; }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
const glowTex = () => canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.5)'); r.addColorStop(.6, 'rgba(255,255,255,.12)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });

/* Bản lưới thưa để nhìn xa: gộp dần các đỉnh mà mặt lưới lệch không quá err mét.
   Chỉ đổi bảng nối tam giác, bộ đỉnh dùng chung với bản gốc nên gần như không tốn thêm bộ nhớ. */
function* thinSteps(P, idx0, err, nho = 0, NV = null, gn = .9, AT = null, at = 0) {
  const n = P.length / 3, idx = Uint32Array.from(idx0), acc = new Float32Array(n), lock = new Uint8Array(n), st = new Uint32Array(n + 1), mark = new Uint8Array(n), to = new Uint32Array(n), nb = [], nc = []; let m = idx.length;
  { const H = new Map(), seen = new Uint8Array(n), par = nho ? new Int32Array(n).map((_, i) => i) : null, fd = i => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; }; for (let i = 0; i < m; i++) { if ((i & 8191) === 8191) yield; const v = idx[i]; if (seen[v]) continue; seen[v] = 1; const k = Math.round(P[v * 3] * 2e4) + 6e4 + (Math.round(P[v * 3 + 1] * 2e4) + 6e4) * 131072 + (Math.round(P[v * 3 + 2] * 2e4) + 6e4) * 17179869184, o = H.get(k); if (o === undefined) H.set(k, v); else { lock[v] = lock[o] = 1; if (par) par[fd(v)] = fd(o); } }
    /* mảnh rời nhỏ hơn một điểm ảnh (hạt cườm, nhuỵ hoa) thì bỏ hẳn */
    if (par) { for (let t = 0; t < m; t += 3) { const a = fd(idx[t]); par[fd(idx[t + 1])] = a; par[fd(idx[t + 2])] = fd(a); } const B = new Map(); for (let i = 0; i < m; i++) { const v = idx[i], r = fd(v), x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2], b = B.get(r); if (!b) B.set(r, [x, y, z, x, y, z]); else { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.min(b[2], z); b[3] = Math.max(b[3], x); b[4] = Math.max(b[4], y); b[5] = Math.max(b[5], z); } } yield; let w = 0; for (let t = 0; t < m; t += 3) { const b = B.get(fd(idx[t])); if (hyp(b[3] - b[0], b[4] - b[1], b[5] - b[2]) >= nho) { idx[w++] = idx[t]; idx[w++] = idx[t + 1]; idx[w++] = idx[t + 2]; } } m = w; } }
  for (let ps = 0; ps < 8; ps++) {
    const N = new Float32Array(m); for (let t = 0; t < m; t += 3) { const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.sqrt(x * x + y * y + z * z) || 1; N[t] = x / l; N[t + 1] = y / l; N[t + 2] = z / l; }
    yield; st.fill(0); for (let i = 0; i < m; i++) st[idx[i] + 1]++; for (let i = 0; i < n; i++) st[i + 1] += st[i]; const cur = st.slice(), adj = new Uint32Array(m); for (let i = 0; i < m; i++) adj[cur[idx[i]]++] = i - i % 3; mark.fill(0); for (let i = 0; i < n; i++) to[i] = i; let got = 0;
    yield; for (let v = 0; v < n; v++) { if ((v & 511) === 511) yield;
      const a = st[v], b = st[v + 1]; if (a === b || lock[v] || mark[v] || b - a > 20 || acc[v] >= err) continue; nb.length = nc.length = 0; let bad = false;
      for (let i = a; i < b && !bad; i++) for (let k = 0; k < 3; k++) { const u = idx[adj[i] + k]; if (u === v) continue; if (mark[u]) { bad = true; break; } const j = nb.indexOf(u); if (j < 0) { nb.push(u); nc.push(1); } else nc[j]++; } if (bad) continue;
      let e0 = -1, e1 = -1, ne = 0; for (let j = 0; j < nb.length; j++) { if (nc[j] > 2) bad = true; else if (nc[j] === 1) { ne++; if (e0 < 0) e0 = nb[j]; else e1 = nb[j]; } } if (bad || (ne && ne !== 2)) continue; const vx = P[v * 3], vy = P[v * 3 + 1], vz = P[v * 3 + 2]; let base = acc[v];
      if (ne) { const ax = P[e0 * 3], ay = P[e0 * 3 + 1], az = P[e0 * 3 + 2], dx = P[e1 * 3] - ax, dy = P[e1 * 3 + 1] - ay, dz = P[e1 * 3 + 2] - az, q = dx * dx + dy * dy + dz * dz || 1e-12, s = Math.max(0, Math.min(1, ((vx - ax) * dx + (vy - ay) * dy + (vz - az) * dz) / q)); base += hyp(vx - ax - dx * s, vy - ay - dy * s, vz - az - dz * s); if (base > err) continue; }
      let best = -1, bc = err, bl = 1e9; for (let j = 0; j < nb.length; j++) {
        if (ne && nc[j] !== 1) continue; const u = nb[j]; if (NV && NV[v * 3] * NV[u * 3] + NV[v * 3 + 1] * NV[u * 3 + 1] + NV[v * 3 + 2] * NV[u * 3 + 2] < gn) continue; const ux = P[u * 3], uy = P[u * 3 + 1], uz = P[u * 3 + 2]; let c = base, ok = true; for (let i = a; i < b; i++) { const t = adj[i]; c = Math.max(c, acc[v] + Math.abs(N[t] * (ux - vx) + N[t + 1] * (uy - vy) + N[t + 2] * (uz - vz))); if (c > bc) { ok = false; break; } } if (!ok) continue; const l = (ux - vx) ** 2 + (uy - vy) ** 2 + (uz - vz) ** 2; if (c > bc * .98 && l >= bl) continue;
        for (let i = a; i < b && ok; i++) { const t = adj[i], p = idx[t], q = idx[t + 1], r = idx[t + 2]; if (p === u || q === u || r === u) continue; const A = (p === v ? u : p) * 3, B = (q === v ? u : q) * 3, C = (r === v ? u : r) * 3, x1 = P[B] - P[A], y1 = P[B + 1] - P[A + 1], z1 = P[B + 2] - P[A + 2], x2 = P[C] - P[A], y2 = P[C + 1] - P[A + 1], z2 = P[C + 2] - P[A + 2], x = y1 * z2 - z1 * y2, y = z1 * x2 - x1 * z2, z = x1 * y2 - y1 * x2, l2 = Math.sqrt(x * x + y * y + z * z); if (l2 < 1e-10 || (x * N[t] + y * N[t + 1] + z * N[t + 2]) / l2 < .55) { ok = false; break; }
          /* chỗ đỉnh cũ sẽ được nội suy từ ba đỉnh này: màu, hoa văn, nếp vải ở đó không được lệch */
          if (AT) { const q2 = l2 * l2, bx = P[B] - vx, by = P[B + 1] - vy, bz = P[B + 2] - vz, cx = P[C] - vx, cy = P[C + 1] - vy, cz = P[C + 2] - vz, ax = P[A] - vx, ay = P[A + 1] - vy, az = P[A + 2] - vz, w0 = ((by * cz - bz * cy) * x + (bz * cx - bx * cz) * y + (bx * cy - by * cx) * z) / q2, w1 = ((cy * az - cz * ay) * x + (cz * ax - cx * az) * y + (cx * ay - cy * ax) * z) / q2, w2 = 1 - w0 - w1;
            if (w0 > -.03 && w1 > -.03 && w2 > -.03) for (const T of AT) for (let c = 0, n0 = T.n; c < n0 && ok; c++) if (T.s[c] && Math.abs(T.a[A / 3 * n0 + c] * w0 + T.a[B / 3 * n0 + c] * w1 + T.a[C / 3 * n0 + c] * w2 - T.a[v * n0 + c]) * T.s[c] > at) ok = false; } }
        if (ok) { best = u; bc = c; bl = l; }
      }
      if (best >= 0) { to[v] = best; mark[v] = 1; for (const u of nb) mark[u] = 1; acc[best] = Math.max(acc[best], bc); got++; }
    }
    let w = 0; for (let t = 0; t < m; t += 3) { const p = to[idx[t]], q = to[idx[t + 1]], r = to[idx[t + 2]]; if (p !== q && q !== r && p !== r) { idx[w++] = p; idx[w++] = q; idx[w++] = r; } } m = w; if (got < n * .004) break;
  }
  return n < 65536 ? Uint16Array.from(idx.subarray(0, m)) : idx.slice(0, m);
}
const thinWrap = (g0, ix) => { const g = new THREE.BufferGeometry(); for (const k in g0.attributes) g.setAttribute(k, g0.attributes[k]); g.setIndex(new THREE.BufferAttribute(ix, 1)); g.boundingSphere = g0.boundingSphere; return g; };
/* làm một mạch (chỉ dùng lúc tải cho lưới nhỏ) */
const thinIt = (g0, from, err, nho, gn) => { const N = gn && g0.attributes.normal && g0.attributes.normal.array; return thinSteps(g0.attributes.position.array, from.index.array, err, nho, N instanceof Float32Array ? N : null, gn, gn ? thinAttr(g0) : null, err < .005 ? .012 : err < .01 ? .035 : .08); };
const thinAttr = g => { if (g.userData.at) return g.userData.at; const L = []; for (const k in g.attributes) { if (k === 'position' || k === 'normal' || k === 'aB') continue; const { array: a, itemSize: n } = g.attributes[k], s = []; for (let c = 0; c < n; c++) { let lo = 1e9, hi = -1e9; for (let i = c; i < a.length; i += n) { if (a[i] < lo) lo = a[i]; if (a[i] > hi) hi = a[i]; } s.push(hi - lo > 1e-6 ? 1 / (hi - lo) : 0); } L.push({ a, n, s }); } return g.userData.at = L; };
const thinGeo = (g0, from, err, nho) => { const it = thinIt(g0, from, err, nho); let r; do r = it.next(); while (!r.done); return thinWrap(g0, r.value); };
/* làm dần, mỗi khung hình một ít, để không bao giờ khựng */
const Thin = { L: [], add(g0, from, err, nho, gn, dead, done) { this.L.push({ g0, it: thinIt(g0, from, err, nho, gn), dead, done }); }, run(ms) { const t0 = performance.now(); while (this.L.length && performance.now() - t0 < ms) { const j = this.L[0]; if (j.dead()) { this.L.shift(); continue; } const r = j.it.next(); if (r.done) { this.L.shift(); j.done(thinWrap(j.g0, r.value)); } } } };
