/* Con người: da, mắt, mi, biểu cảm cơ mặt. Lưới lấy từ js/nguoi.js (MakeHuman, CC0) */
const HM = (() => {
  const D = window.NGUOI, b = Uint8Array.from(atob(D.bin), c => c.charCodeAt(0)); NGUOI.bin = null;
  const get = k => { const [o, n, t] = D[k]; return t === 'i2' ? new Int16Array(b.buffer, o, n) : t === 'u2' ? new Uint16Array(b.buffer, o, n) : new Uint8Array(b.buffer, o, n); };
  const n0 = D.n, sq = get('sq'), suv = get('suv'), dup = [], map = new Map(), quads = new Uint32Array(sq);
  /* đường nối phía sau gáy: nhân đôi đỉnh để toạ độ tô không chạy ngược qua mặt */
  const uv = Array.from(suv, x => x / 65535);
  for (let f = 0; f < quads.length; f += 4) { let lo = 1, hi = 0; for (let k = 0; k < 4; k++) { const u = uv[quads[f + k] * 2]; lo = Math.min(lo, u); hi = Math.max(hi, u); } if (hi - lo > .5) for (let k = 0; k < 4; k++) { const v = quads[f + k]; if (uv[v * 2] < .5) { if (!map.has(v)) { map.set(v, n0 + dup.length); dup.push(v); uv.push(1, uv[v * 2 + 1]); } quads[f + k] = map.get(v); } } }
  const n = n0 + dup.length, ix = []; for (let f = 0; f < quads.length; f += 4) { const [a, b2, c, d] = quads.subarray(f, f + 4); ix.push(a, b2, c); if (d !== c) ix.push(a, c, d); }
  const ext = (a, s) => { const r = new a.constructor(n * s); r.set(a); dup.forEach((v, i) => { for (let k = 0; k < s; k++) r[(n0 + i) * s + k] = a[v * s + k]; }); return r; };
  const R = {}; for (const k in D) if (k.startsWith('r_')) R[k.slice(2)] = get(k);
  const M = {}; for (const k in D) { const m = k.match(/^m_(\w+)_i$/); if (m) M[m[1]] = [get(k), get(`m_${m[1]}_d`)]; }
  const ref = Float32Array.from(get('ref'), x => x / 3000), kind = ext(get('skind'), 1); let nh = 0; for (let i = 0; i < n0; i++) if (kind[i] !== 3) nh = Math.max(nh, 0);
  const tq = get('tq'), tix = []; for (let f = 0; f < tq.length; f += 4) { tix.push(tq[f], tq[f + 1], tq[f + 2]); if (tq[f + 3] !== tq[f + 2]) tix.push(tq[f], tq[f + 2], tq[f + 3]); }
  return { D, get, n0, n, dup, uv: new Float32Array(uv), ix: new Uint32Array(ix), quads, ao: ext(get('sao'), 1), kind, bw: ext(get('sbw'), 3), ring: R, morph: M, ref, tq, tix, tbw: get('tbw'), nt: D.nt, gi: get('gi') };
})();
const V = (a, i) => [a[i * 3], a[i * 3 + 1], a[i * 3 + 2]];

/* ================= TÔ DA ================= */
function paintSkin(L, N) {
  const cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d', { willReadFrequently: true }), K = N / 1024, r = rng(77), H = HM, X = i => H.uv[i * 2] * N, Y = i => (1 - H.uv[i * 2 + 1]) * N, ref = H.ref;
  const front = []; for (let i = 0; i < H.n0; i++) if (ref[i * 3 + 2] > .75 && H.kind[i] === 0 && ref[i * 3 + 1] > 4.6) front.push(i);
  const at = (x, y) => { let b = [], w = 0, u = 0, v = 0; for (const i of front) { const d = (ref[i * 3] - x) ** 2 + (ref[i * 3 + 1] - y) ** 2; if (b.length < 5 || d < b[4][0]) { b.push([d, i]); b.sort((p, q) => p[0] - q[0]); if (b.length > 5) b.pop(); } } for (const [d, i] of b) { const q = 1 / (d + 1e-5); w += q; u += q * X(i); v += q * Y(i); } return [u / w, v / w]; };
  const hex = (h, a) => { const c = new THREE.Color(h).getHex(THREE.SRGBColorSpace); return `rgba(${c >> 16 & 255},${c >> 8 & 255},${c & 255},${a})`; };
  const blob = (x, y, rx, ry, c, a, rot = 0) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(1, ry / rx); const q = g.createRadialGradient(0, 0, 0, 0, 0, rx); for (let i = 0; i <= 6; i++) { const t = i / 6; q.addColorStop(t, hex(c, a * (1 - t * t * (3 - 2 * t)))); } g.fillStyle = q; g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore(); };
  const poly = (P, close) => { g.beginPath(); const n = P.length; if (close) { g.moveTo((P[n - 1][0] + P[0][0]) / 2, (P[n - 1][1] + P[0][1]) / 2); for (let i = 0; i < n; i++) { const q = P[(i + 1) % n]; g.quadraticCurveTo(P[i][0], P[i][1], (P[i][0] + q[0]) / 2, (P[i][1] + q[1]) / 2); } } else { g.moveTo(...P[0]); for (let i = 1; i < n - 1; i++) g.quadraticCurveTo(P[i][0], P[i][1], (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2); g.lineTo(...P[n - 1]); } };
  const old = L.old || 0;
  /* nền da: loang rất nhẹ để không như nhựa */
  const doll = L.doll === undefined ? 1 - old : L.doll; g.fillStyle = L.skin; g.fillRect(0, 0, N, N); for (let i = 0; i < 260; i++) blob(r() * N, r() * N, (24 + r() * 60) * K, (24 + r() * 60) * K, r() < .5 ? '#ee9a90' : r() < .5 ? '#fff4ec' : '#d9a89c', (.028 + r() * .03) * (1 - doll * .5));
  { const vk = L.van === undefined ? .35 : L.van; if (doll && vk > .01) { /* vân da: lỗ chân lông li ti, mảng hồng dưới da */ for (let i = 0; i < 300; i++) blob(r() * N, r() * N, (5 + r() * 16) * K, (5 + r() * 16) * K, r() < .6 ? '#d9655c' : '#fff2e8', (.03 + r() * .05) * vk); for (let i = 0; i < 9000; i++) { g.fillStyle = r() < .55 ? hex('#a8554a', (.07 + r() * .08) * vk) : hex('#fff4ee', .12 * vk); const s = (.6 + r() * .9) * K; g.fillRect(r() * N, r() * N, s, s); } } }
  if (doll < 1) for (let i = 0; i < 9000; i++) { g.fillStyle = r() < .55 ? hex('#a8604a', .05 + r() * .05) : hex('#fff4e6', .06); const s = (.5 + r() * .8) * K; g.fillRect(r() * N, r() * N, s, s); }
  /* nét mềm: chồng nhiều nét rộng dần, mép nhoè */
  const soft = (P, c, w, a, w0 = 0) => { g.lineCap = g.lineJoin = 'round'; for (let i = 0; i < 7; i++) { poly(P); g.strokeStyle = hex(c, a / 4.2); g.lineWidth = (w0 + (w - w0) * (i + 1) / 7) * K; g.stroke(); } };
  const eL = [...H.ring.eL].map(i => V(ref, i)), eyL = eL.reduce((a, p) => [a[0] + p[0] / eL.length, a[1] + p[1] / eL.length], [0, 0]), xi = Math.min(...eL.map(p => p[0])), xo = Math.max(...eL.map(p => p[0])), ey = eyL[1], lipP = [...H.ring.lip].map(i => V(ref, i)), ly = lipP.reduce((a, p) => a + p[1] / lipP.length, 0), dm = 283 * K, tY = t => ey - (ey - ly) * t;
  if (doll) { /* bóng tóc phủ lên trán, thái dương và viền mặt */ const y0 = at(0, ey + .30)[1], y1 = at(0, ey + .66)[1], G1 = g.createLinearGradient(0, y0, 0, y1); G1.addColorStop(0, hex('#a05a58', 0)); G1.addColorStop(.6, hex('#9a5452', .20)); G1.addColorStop(1, hex('#7a3c40', .50)); g.fillStyle = G1; g.fillRect(0, 0, N, y0); for (const s of [-1, 1]) { const a0 = N * (.5 + s * .175), a1 = N * (.5 + s * .335), G2 = g.createLinearGradient(a0, 0, a1, 0); G2.addColorStop(0, hex('#a85c5a', 0)); G2.addColorStop(.55, hex('#a05452', .16)); G2.addColorStop(1, hex('#84464a', .42)); g.fillStyle = G2; g.fillRect(s < 0 ? 0 : a0, 0, s < 0 ? a0 : N - a0, N); } /* bóng tóc không phủ xuống cổ */ const y2 = at(0, ly)[1], y3 = Y(732), G3 = g.createLinearGradient(0, y2, 0, y3 + 26 * K); G3.addColorStop(0, hex(L.skin, 0)); G3.addColorStop(.6, hex(L.skin, .35)); G3.addColorStop(1, hex(L.skin, .96)); g.fillStyle = G3; g.fillRect(0, y2, N, N - y2); }
  const [nx, ny] = at(0, tY(.50)); blob(nx, ny, 40 * K, 30 * K, '#ee7a70', .16 + doll * .06); blob(nx, ny - .32 * dm, 14 * K, 60 * K, '#fffaf4', .22); if (doll) { const mg = i => [X(i), Y(i)]; for (let i = 0; i < 12; i++) { const P = [136, 134, 131, 164, 201].map(mg), q = i / 11 * 4, j = Math.min(3, Math.floor(q)); blob(lerp(P[j][0], P[j + 1][0], q - j), lerp(P[j][1], P[j + 1][1], q - j), 8 * K, 9 * K, '#fff8f2', .16 * Math.sin((i + .5) / 12 * Math.PI)); } const tp = mg(3423); blob(tp[0], tp[1], 9 * K, 9 * K, '#fffaf6', .55); }
  for (const s of [-1, 1]) {
    const [cx, cy] = at(s * .45, tY(.42)); blob(cx + s * 6 * K, cy - 16 * K, 108 * K, 70 * K, L.blush || '#f4686a', Math.min(.6, (L.blushA === undefined ? .15 + doll * .01 : L.blushA) * (L.hongK === undefined ? 1 : L.hongK)), s * -.25); if (doll) blob(cx - s * 26 * K, cy - 30 * K, 84 * K, 40 * K, L.blush || '#f4686a', Math.min(.5, .12 * (L.hongK === undefined ? 1 : L.hongK)), s * -.1); (cv.cheek = cv.cheek || []).push(new THREE.Vector2(cx / N, 1 - cy / N));
    const mv = i => [s > 0 ? X(i) : N - X(i), Y(i)]; if (doll) { /* khối mũi: bóng hai bên sống, rãnh cánh mũi, bóng dưới đầu mũi */ const mem = (P, c, r0, a) => { const n = 18; for (let i = 0; i <= n; i++) { const q = i / n * (P.length - 1), j = Math.min(P.length - 2, Math.floor(q)), f = q - j; blob(lerp(P[j][0], P[j + 1][0], f), lerp(P[j][1], P[j + 1][1], f), r0 * K, r0 * K, c, a * Math.sin((i + .5) / (n + 1) * Math.PI)); } }; mem([4238, 4204, 4293, 7510, 4354].map(mv), '#c0685f', 17, .085); mem([4282, 7333, 7401].map(mv), '#b05a54', 9, .05); mem([4403, 4385, 4431, 4348, 4369].map(mv), '#a85650', 9, .05); } else blob(...at(s * .105, tY(.56)), 11 * K, 14 * K, '#c8605a', .13); const [ux, uy] = at(s * .27, tY(.24)); blob(ux, uy, 40 * K, 13 * K, '#a86a78', .05 + old * .28);
    blob(N * (.5 + s * .41), Y(H.ring.eL[0]) + 26 * K, 50 * K, 66 * K, '#e2705c', .22);
  }
  const [chx, chy] = at(0, ly - .38); blob(chx, chy, 46 * K, 26 * K, '#f08a84', .15); blob(chx, chy - .13 * dm, 34 * K, 9 * K, '#a85a54', .16);
  /* mắt */
  const [M1, M2] = L.eyeC || ['#c8554e', '#7a2e2e'], mk = L.makeup === undefined ? 1 : L.makeup, lash = L.lash || '#1c1012';
  for (const s of ['L', 'R']) {
    const sg = s === 'L' ? 1 : -1, ring = k => { const a = [...H.ring['e' + s + k]], P = a.map(i => [X(i), Y(i), ref[i * 3] * sg]), n = P.length; let i0 = 0, i1 = 0; P.forEach((p, i) => { if (p[2] < P[i0][2]) i0 = i; if (p[2] > P[i1][2]) i1 = i; }); const arc = (a, b) => { const o = []; for (let i = a; ; i = (i + 1) % n) { o.push(P[i]); if (i === b) break; } return o; }; const p = arc(i0, i1), q = arc(i1, i0).reverse(), my = A => A.reduce((t, e) => t + e[1], 0) / A.length; return my(p) < my(q) ? { up: p, lo: q, all: P } : { up: q, lo: p, all: P }; };
    const rim = ring(''), out = ring('o'), cr = ring('c'), fd = ring('d'), oc = rim.up.at(-1), ic = rim.up[0], mid = rim.up[rim.up.length >> 1]; (cv.eye = cv.eye || []).push(new THREE.Vector2(mid[0] / N, 1 - mid[1] / N));
    if (mk && doll) { const cm = cr.up[cr.up.length >> 1][1]; blob(mid[0] + sg * 10 * K, cm - 2 * K, 70 * K, 26 * K, M1, .36 * mk); blob(oc[0] - sg * 2 * K, oc[1] - 8 * K, 44 * K, 26 * K, M1, .46 * mk, -sg * .4); blob(oc[0] - sg * 16 * K, oc[1] + 14 * K, 46 * K, 15 * K, M1, .26 * mk, -sg * .25); blob(ic[0] + sg * 2 * K, ic[1] - 2 * K, 18 * K, 14 * K, '#ffeade', .40 * mk); blob(mid[0], (cm + mid[1]) / 2, 22 * K, 7 * K, '#ffe9de', .40 * mk);
      /* bọng cười: dải sáng rồi bóng nhẹ dưới mi dưới */ const lo = rim.lo, off = (d, a, b) => lo.slice(a, b).map(p => [p[0], p[1] + d * K]); soft(off(9, 3, -3), '#ffeae4', 13, .13, 3); soft(off(19, 3, -3), '#cf7672', 16, .07, 2); }
    else if (mk) { blob(mid[0], cr.up[cr.up.length >> 1][1] + 2 * K, 58 * K, 21 * K, M1, .30 * mk); blob(oc[0] - sg * 4 * K, oc[1] - 7 * K, 34 * K, 21 * K, M1, .55 * mk, -sg * .5); blob(oc[0] - sg * 6 * K, oc[1] + 5 * K, 26 * K, 10 * K, M1, .3 * mk, -sg * .3); blob(ic[0] + sg * 7 * K, ic[1] - 5 * K, 13 * K, 9 * K, '#fff2e2', .35 * mk); blob(mid[0], rim.up[rim.up.length >> 1][1] - 11 * K, 18 * K, 7 * K, '#ffe2cc', .32 * mk); }
    else blob(mid[0], mid[1] - 8 * K, 46 * K, 18 * K, '#b06a58', .2);
    /* nếp mí */ g.lineCap = 'round'; for (const [w, a] of doll ? [[9, .10], [4.5, .18], [2, .34]] : [[5, .10], [2.6, .20], [1.3, .34]]) { poly(doll ? cr.up.slice(1, -2) : cr.up.slice(1)); g.strokeStyle = hex('#7a3530', a); g.lineWidth = w * K; g.stroke(); }
    if (old) for (let j = 0; j < 4; j++) { const y0 = oc[1] - 6 * K + j * 6 * K; g.strokeStyle = hex('#8a5444', .16 * old); g.lineWidth = 1.6 * K; g.beginPath(); g.moveTo(oc[0] + sg * 8 * K, y0); g.quadraticCurveTo(oc[0] + sg * 22 * K, y0 + (j - 1) * 3 * K, oc[0] + sg * (32 + j * 3) * K, y0 + (j - 1.2) * 7 * K); g.stroke(); }
    /* bờ mi hồng ướt */ poly(rim.all, true); g.strokeStyle = hex(doll ? '#e08f8c' : '#d98a7e', .75); g.lineWidth = 4 * K; g.stroke();
    /* kẻ mắt: dày dần ra đuôi, có vệt hất */
    const U = out.up, nU = U.length; const vk = L.vienK === undefined ? 1 : L.vienK; if (doll && mk) for (const [q, w, a] of [[.22, 12, .36 * vk], [.40, 20, .42 * vk], [.62, 26, .42 * vk]]) soft(U.slice(Math.round(nU * q)).map((p, i) => [p[0], p[1] - (1 + 4 * i / nU) * K]), '#451a1c', w, a, 3); g.fillStyle = hex(lash, Math.min(.96, .30 + .64 * vk)); g.beginPath(); g.moveTo(U[1][0], U[1][1] + 1.5 * K); for (let i = 1; i < nU; i++) g.lineTo(U[i][0], U[i][1] + 2.4 * K); const wx = oc[0] + sg * (mk ? (doll ? 19 : 13) : 3) * K, wy = oc[1] - (mk ? (doll ? 6 : 7) : 0) * K; g.quadraticCurveTo(oc[0] + sg * 6 * K, oc[1] + 1 * K, wx, wy); for (let i = nU - 1; i > 0; i--) { const t = i / nU; g.lineTo(U[i][0], U[i][1] - (mk ? (doll ? .2 + 4.8 * vk * smooth(.02, .62, t) : 1.2 + 4.6 * t * t) : .5 + t) * K); } g.closePath(); g.fill();
    poly(out.up.slice(1)); g.strokeStyle = hex(lash, .28); g.lineWidth = 6 * K; g.stroke(); if (doll && mk) { soft(out.lo.slice(4), '#b05a56', 7, .18, 2); soft(out.lo.slice(-7), '#5a2422', 8, .40, 1); } else { poly(out.lo.slice(3)); g.strokeStyle = hex(mk ? M2 : '#7a4438', .30); g.lineWidth = 3 * K; g.stroke(); } if (mk && !doll) { poly(out.lo.slice(-6)); g.strokeStyle = hex(lash, .4); g.lineWidth = 1.8 * K; g.stroke(); }
    /* lông mày từng sợi */
    const bs = L.browS || {}, xb0 = xi - .008, xb1 = xo + .045 + (bs.dai || 0), by = ey + (doll ? .163 : .205) + (bs.y || 0), arch = bs.arch === undefined ? (doll ? .014 : .036) : bs.arch, th = (bs.th || (doll ? .050 : .042)), bc = t => { const x = lerp(xb0, xb1, t), y = by + arch * Math.sin(Math.min(1, t / .66) * Math.PI / 2) - (t > .62 ? Math.pow((t - .62) / .38, 1.6) * ((doll ? .020 : .050) + arch * .5) : 0) + (bs.tilt === undefined ? (doll ? .012 : .02) : bs.tilt) * (t - .4); return [x, y]; };
    const C = []; for (let i = 0; i <= 12; i++) C.push(at(sg * bc(i / 12)[0], bc(i / 12)[1])); const cp = t => { const q = clamp(t, 0, .999) * 12, i = Math.floor(q); return [lerp(C[i][0], C[i + 1][0], q - i), lerp(C[i][1], C[i + 1][1], q - i)]; }; for (let k = 0; k < 3; k++) for (let i = 1; i < 12; i++) for (const j of [0, 1]) C[i][j] = C[i][j] * .5 + (C[i - 1][j] + C[i + 1][j]) * .25;
    const wd = t => th * dm * (t < .12 ? .55 + t * 3.75 : 1 - Math.pow((t - .12) / .88, 1.5) * .86) * .5; for (let i = 0; i < 26; i++) { const t = i / 26, p = cp(t); blob(p[0], p[1], wd(t) * 1.7 + 3 * K, wd(t) * 1.25 + 1.5 * K, L.brow, Math.min(.8, (.15 + doll * .16) * (t < .15 ? .5 : 1) * (bs.dam === undefined ? 1 : bs.dam))); }
    for (let i = 0; i < (doll ? 260 : 420); i++) { const t = Math.pow(r(), .95), p = cp(t), q = cp(t + .05), w = wd(t), o = (r() * 2 - 1), dx = q[0] - p[0], dy = q[1] - p[1], l = hyp(dx, dy) || 1, len = (7 + r() * 7) * K * (1 - t * .25), up = t < .2 ? lerp(1.15, .55, t / .2) : lerp(.5, .06, t), sgn = o > 0 ? 1 : -.4; const px = p[0], py = p[1] + o * w, ex = px + dx / l * len, eyy = py + dy / l * len - up * len * (o > -.2 ? 1 : sgn); g.strokeStyle = hex(L.brow, Math.min(.9, (.20 + r() * .32) * (1 - doll * .45) * (bs.dam === undefined ? 1 : bs.dam))); g.lineWidth = (.6 + r() * .8) * K; g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo((px + ex) / 2 + dx / l, (py + eyy) / 2, ex, eyy); g.stroke(); }
  }
  /* môi */
  const LP = [...H.ring.lip].map(i => [X(i), Y(i)]), LO = [...H.ring.lipO].map(i => [X(i), Y(i)]), LI = [...H.ring.lipI].map(i => [X(i), Y(i)]), lx0 = Math.min(...LP.map(p => p[0])), lx1 = Math.max(...LP.map(p => p[0])), ly0 = Math.min(...LP.map(p => p[1])), ly1 = Math.max(...LP.map(p => p[1])), lcx = (lx0 + lx1) / 2, liy = LI.reduce((a, p) => a + p[1], 0) / LI.length;
  const lw = lx1 - lx0, lh = ly1 - ly0; if (doll) { const sk = L.sonK === undefined ? 1 : L.sonK, D = L.lipD || '#b0263c'; soft([...LP, LP[0]], L.lip, 7, .14 * sk, 1); poly(LP, true); g.fillStyle = hex(L.lip, Math.min(.95, .60 * sk)); g.fill(); g.save(); poly(LP, true); g.clip();
    /* môi ombre: đậm ở lòng môi, nhạt ra viền */ for (const [y, h, a] of [[liy, .50, .50], [liy, .30, .55], [liy, .13, .75]]) blob(lcx, y, lw * .52, lh * h, D, Math.min(.95, a * sk)); for (const s of [-1, 1]) blob(s < 0 ? lx0 : lx1, liy, lw * .10, lh * .16, D, .12); blob(lcx - lw * .05, liy + (ly1 - liy) * .52, lw * .20, lh * .085, '#fff0ea', .75); blob(lcx, ly0 + (liy - ly0) * .42, lw * .16, lh * .06, '#ffe4de', .40); g.restore(); blob(lcx, ly1 + 8 * K, lw * .30, 9 * K, '#b4605a', .24);
    poly(LI, true); g.fillStyle = hex(D, .55); g.fill(); /* khe môi: nét mảnh, đậm giữa, tan dần về khóe */ for (let i = 0; i <= 40; i++) { const q = i / 40 * 2 - 1, x = lcx + q * lw * .40; blob(x, liy + Math.pow(Math.abs(q), 2) * -1.5 * K, 7 * K, 3.2 * K, '#4a0f1a', .34 * (1 - Math.pow(Math.abs(q), 2.2))); } }
  else { poly(LO, true); g.fillStyle = hex(L.lip, .16); g.fill(); poly(LP, true); g.fillStyle = hex(L.lip, L.lipA || .74); g.fill(); g.save(); poly(LP, true); g.clip();
  const lg = g.createLinearGradient(0, ly0, 0, ly1); lg.addColorStop(0, hex(L.lipD || '#7e1f2a', .18)); lg.addColorStop(.35, hex(L.lipD || '#7e1f2a', .5)); lg.addColorStop(.5, hex(L.lipD || '#7e1f2a', .42)); lg.addColorStop(.62, hex('#ffb0a4', .20)); lg.addColorStop(1, hex(L.lipD || '#7e1f2a', .12)); g.fillStyle = lg; g.fillRect(lx0, ly0, lx1 - lx0, ly1 - ly0); blob(lcx, liy + (ly1 - liy) * .5, 26 * K, 8 * K, '#ffd6cc', .3); for (const s of [-1, 1]) blob(s < 0 ? lx0 : lx1, liy, 20 * K, 14 * K, L.lipD || '#7e1f2a', .3);
  for (let i = 0; i < 90; i++) { const x = lerp(lx0, lx1, r()), y = lerp(ly0, ly1, r()), b = (x - lcx) * .07; g.strokeStyle = r() < .6 ? hex('#5e1620', .10) : hex('#ffe0d8', .10); g.lineWidth = (.6 + r() * .8) * K; g.beginPath(); g.moveTo(x, y - 5 * K); g.quadraticCurveTo(x + b * .3, y, x + b, y + 6 * K); g.stroke(); } g.restore();
  poly(LI, true); g.fillStyle = hex('#5a1a20', .55); g.fill(); }
  /* nếp nhăn tuổi già */
  if (old) { g.lineCap = 'round'; for (const s of [-1, 1]) for (const [w, a] of [[7, .06], [3, .10], [1.4, .16]]) { const A = at(s * .19, tY(.55)), B = at(s * .33, tY(.8)), C2 = at(s * .34, tY(1.15)); g.strokeStyle = hex('#7a4232', a * old); g.lineWidth = w * K; g.beginPath(); g.moveTo(...A); g.quadraticCurveTo(...B, ...C2); g.stroke(); } for (let j = 0; j < 3; j++) { const y = ey + .42 + j * .1; for (const [w, a] of [[5, .06], [1.6, .14]]) { g.strokeStyle = hex('#7a4232', a * old); g.lineWidth = w * K; const A = at(-.4 + j * .05, y), B = at(0, y + .03), C2 = at(.4 - j * .05, y); g.beginPath(); g.moveTo(...A); g.quadraticCurveTo(...B, ...C2); g.stroke(); } } for (let i = 0; i < 26; i++) blob(...at((r() - .5) * 1.3, ly + r() * 1.1), (3 + r() * 5) * K, (3 + r() * 5) * K, '#8a5a40', .14); }
  if (L.style === 'tran') { /* chân râu lún phún để râu mọc ra từ da */ g.lineCap = 'round'; const vung = (x, q) => q > .74 && q < .92 && x > .015 && x < .27 ? 1 : x < .30 && q > 1.17 && q < 1.62 ? 1 : x >= .24 && x < .60 && q > 1.30 - (x - .24) * 1.55 && q < 1.80 - (x - .24) * 1.3 ? .8 : 0; for (let i = 0; i < 5200; i++) { const x = r() * .72, q = .4 + r() * 1.4, v = vung(x, q); if (!v || r() > v) continue; const s = r() < .5 ? -1 : 1, [px, py] = at(s * x, tY(q)), l = (7 + r() * 9) * K; g.strokeStyle = hex(r() < .6 ? '#a39c92' : r() < .5 ? '#d6d1c8' : '#6f675e', .22 + r() * .26); g.lineWidth = (.8 + r() * .9) * K; g.beginPath(); g.moveTo(px, py); g.lineTo(px + s * (q < 1 ? l * .7 : (r() - .4) * l * .4), py + l); g.stroke(); } }
  /* hoa điền giữa trán */
  const [fx, fy] = at(0, ey + .40), petal = (a, w, h, c) => { g.save(); g.translate(fx, fy); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(w, -h * .3, w * .7, -h * .75, 0, -h); g.bezierCurveTo(-w * .7, -h * .75, -w, -h * .3, 0, 0); g.fill(); g.restore(); };
  if (L.mark === 'flame') { const c = L.markC || '#c4202e'; petal(0, 7.500 * K, 32 * K, c); petal(-.62, 5.500 * K, 21 * K, c); petal(.62, 5.500 * K, 21 * K, c); petal(Math.PI, 3 * K, 10 * K, c); g.fillStyle = '#f2cf7a'; g.beginPath(); g.arc(fx, fy - 3 * K, 1.8 * K, 0, TAU); g.fill(); }
  if (L.mark === 'moon') { g.fillStyle = L.markC || '#6f93cc'; g.beginPath(); g.arc(fx, fy - 8 * K, 12 * K, .25, Math.PI - .25); g.arc(fx, fy - 14.500 * K, 12.6 * K, Math.PI - .62, .62, true); g.fill(); g.beginPath(); g.arc(fx, fy - 13 * K, 2.4 * K, 0, TAU); g.fill(); for (const s of [-1, 1]) { g.beginPath(); g.arc(fx + s * 19 * K, fy - 9 * K, 1.6 * K, 0, TAU); g.fill(); } }
  if (L.mark === 'dot') { g.fillStyle = L.markC || '#c4202e'; g.beginPath(); g.arc(fx, fy - 6 * K, 4.6 * K, 0, TAU); g.fill(); }
  if (L.mole) { const [mx, my] = at(L.mole[0], L.mole[1]); blob(mx, my, 2.6 * K, 2.6 * K, '#3a1a14', .85); }
  return cv;
}

/* ================= VẬT LIỆU ================= */
const BONE_GLSL = `uniform mat4 uB[9]; attribute vec3 aB; mat4 boneM(){ float w=aB.z/255.; return uB[int(aB.x+.5)]*w+uB[int(aB.y+.5)]*(1.-w); }`;
const LIT_GLSL = `uniform vec3 uSun,uLit,uShade,uRim,uFogC,uLampC,uTint; uniform vec4 uLamp; uniform float uFogD,uFlash,uOp,uKey;
vec3 fin(vec3 c,vec3 W){ c=mix(c*uTint,vec3(1.,.9,.86),uFlash); float z=length(cameraPosition-W)*uFogD; return mix(uFogC,c,exp(-z*z)); }
float bayer(vec2 p){ return fract(52.9829189*fract(dot(floor(p),vec2(.06711056,.00583715)))); }`;
const litU = U => ({ uFlash: U.flash, uOp: U.op, uTint: U.tint, uKey: U.key, uSun: GU.sun, uLit: GU.lit, uShade: GU.shade, uRim: GU.rim, uFogC: GU.fogC, uFogD: GU.fogD, uLamp: GU.lamp, uLampC: GU.lampC, uB: U.B, uT: GU.t });
function skinMat(U, map) {
  return new THREE.ShaderMaterial({
    uniforms: Object.assign(litU(U), { map: { value: map }, uMouth: { value: new THREE.Color('#7a2a2e') }, uTe: U.te, uGl: { value: 1 }, uBl: U.blush, uCh: { value: map.image.cheek }, uCl: { value: 0 }, uEy: { value: map.image.eye }, uWe: U.wet }),
    vertexShader: `${BONE_GLSL} attribute float aAo,aKind; varying vec3 vN,vW; varying vec2 vUv; varying float vA,vK; void main(){ mat4 M=modelMatrix*boneM(); vec4 w=M*vec4(position,1.); vW=w.xyz; vN=mat3(M)*normal; vUv=uv; vA=aAo; vK=aKind; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `${LIT_GLSL} uniform sampler2D map; uniform vec3 uMouth; uniform float uTe,uBl,uGl,uCl,uWe,uT; uniform vec2 uCh[2],uEy[2]; varying vec3 vN,vW; varying vec2 vUv; varying float vA,vK;
    void main(){ vec3 N=normalize(vN),V=normalize(cameraPosition-vW); vec3 b=texture2D(map,vUv).rgb; float gl=1.;
      if(vK>.90&&vK<1.10){ float lu=step(.97,vUv.y); b=mix(uMouth*(.62+.38*vA),vec3(.40,.14,.15),lu); gl=.3+.8*lu; } else if(vK>1.5&&vK<2.5){ /* tung chiec rang: rong, do lui cua mep can, do bo goc */ float q=abs(vUv.x-.5)/.49,lo=step(.5,vUv.y),v=mix(vUv.y,vUv.y-.52,lo)/.48,a,c; vec3 T;
        if(lo<.5){ if(q<.212){a=0.;c=.212;T=vec3(0.,.045,6.);} else if(q<.350){a=.212;c=.350;T=vec3(.060+.014*step(.5,vUv.x),.055,3.6);} else if(q<.468){a=.350;c=.468;T=vec3(.018,.095,1.9);} else if(q<.56){a=.468;c=.56;T=vec3(.055,.07,2.2);} else {a=.56;c=.65;T=vec3(.07,.06,2.4);} }
        else { if(q<.128){a=0.;c=.128;T=vec3(.03,.05,5.);} else if(q<.262){a=.128;c=.262;T=vec3(.045,.06,4.);} else if(q<.392){a=.262;c=.392;T=vec3(.01,.12,1.9);} else if(q<.50){a=.392;c=.50;T=vec3(.05,.09,2.2);} else {a=.50;c=.60;T=vec3(.06,.07,2.4);} }
        float t=min(abs((q-a)/(c-a)*2.-1.),1.),e=T.x+T.y*pow(t,T.z),r=smoothstep(e-.015,e+.045,v); vec3 m=vec3(.95,.91,.875)*mix(1.,.93,t*t); m=mix(m,vec3(.62,.44,.41),.42*smoothstep(.84,1.,t)); float fd=smoothstep(.36-.18*lo,.60-.02*lo,q)*(.88+.12*lo); m=mix(m,mix(vec3(.17,.05,.05),vec3(.05,.012,.015),lo),fd)*mix(1.,.84,smoothstep(.30,.75,v))*mix(vec3(1.),vec3(.86,.79,.77),lo);
        b=mix(vec3(.16,.04,.05),m,uTe*r); gl=1.6*uTe*r*(1.-fd); }
      if(uCl>.05&&vK<.5){ float lm=dot(b,vec3(.3,.5,.2)),e=smoothstep(.085,.055,min(length(vUv-uEy[0]),length(vUv-uEy[1]))); b=mix(b,vec3(.56,.25,.22),uCl*e*.86*(1.-smoothstep(.12,.42,lm))); }
      if(uBl>.01){ vec2 q0=(vUv-uCh[0])*vec2(1.,1.35),q1=(vUv-uCh[1])*vec2(1.,1.35); b*=mix(vec3(1.),vec3(1.02,.70,.68),uBl*(exp(-dot(q0,q0)*190.)+exp(-dot(q1,q1)*190.))); }
      float le=0.; if(uWe>.01&&vK<.5){ /* khóc: viền mắt, chóp mũi ửng đỏ; vệt nước mắt chảy dài dần */ vec2 e0=vUv-uEy[0],e1=vUv-uEy[1],ee=dot(e0,e0)<dot(e1,e1)?e0:e1; float sd=sign(vUv.x-(uEy[0].x+uEy[1].x)*.5),re=length(ee*vec2(1.,1.25)); vec2 nn=vUv-(uCh[0]+uCh[1])*.5+vec2(0.,.012);
        b*=mix(vec3(1.),vec3(1.03,.66,.64),uWe*(.62*smoothstep(.078,.048,re)+.55*exp(-dot(nn,nn)*1100.)));
        for(int i=0;i<2;i++){ float f=float(i),x0=mix(-.012,.030,f)*sd,y1=-.040-mix(.155,.085,f)*uWe,dx=ee.x-x0-sd*.10*max(-ee.y-.04,0.)-.0012*sin(ee.y*90.+f*3.),w=.0034-.0010*f; float bd=-.045-fract(uT*mix(.17,.13,f)+f*.4)*mix(.15,.08,f); le+=exp(-dx*dx/(w*w))*smoothstep(-.036,-.046,ee.y)*smoothstep(y1,y1+.03,ee.y)*(.55+.9*exp(-pow((ee.y-bd)/.008,2.)))*uWe; } }
      float nl=dot(N,uSun),d=smoothstep(0.,1.,clamp((nl+.72)/1.72,0.,1.)); vec3 ao=pow(vec3(max(vA,vK>.90&&vK<1.10?.34:.02)),vec3(.62,.95,1.08));
      vec3 c=b*mix(uShade*vec3(1.14,1.0,.97),uLit,d)*ao; float t=(nl-.06)/.42; c+=b*uLit*vec3(.13,.030,.022)*exp(-t*t)*ao;
      vec3 H=normalize(uSun+V); float nh=max(dot(N,H),0.),nv=max(dot(N,V),0.),F=.035+.5*pow(1.-nv,5.); vec3 sp=uLit*(pow(nh,9.)*.30+pow(nh,42.)*.22)*smoothstep(-.05,.35,nl);
      vec3 L=uLamp.xyz-vW; float dl=length(L); L/=dl; float ll=uLamp.w/(1.+dl*dl*.07); c+=b*uLampC*ll*(.35+.65*max((dot(N,L)+.35)/1.35,0.))*ao; sp+=uLampC*ll*pow(max(dot(N,normalize(L+V)),0.),24.)*.7;
      vec3 KL=normalize(V+vec3(0.,.55,0.)); c+=b*uKey*(.45+.6*max(dot(N,KL),0.))*vec3(1.,.93,.88)*ao; sp+=vec3(1.,.96,.92)*(uKey*.8+.03)*pow(max(dot(N,normalize(KL+V)),0.),34.);
      c+=sp*F*3.2*vA*gl*uGl; c+=(uRim*.6+uLit*.10)*pow(1.-nv,2.8)*(.3+.7*d)*vA*b*vec3(1.15,.92,.88); c=mix(c,c*1.06+(uLit+uKey*2.)*vec3(.17,.18,.20),min(le,1.)*.82); float mx=max(c.r,max(c.g,c.b)); if(mx>.72) c*=(.72+.27*(1.-exp(-(mx-.72)/.27)))/mx;
      gl_FragColor=vec4(fin(c,vW),uOp);
      #include <colorspace_fragment>
    }`
  });
}
function eyeMat(U, L) {
  const C = h => ({ value: new THREE.Color(h) });
  return new THREE.ShaderMaterial({
    uniforms: Object.assign(litU(U), { uI0: C(L.iris[0]), uI1: C(L.iris[1]), uIr: { value: L.irisR || .49 }, uG: U.gaze, uWet: U.wet }),
    vertexShader: `${BONE_GLSL} attribute vec3 aDir; varying vec3 vD,vN,vW,vVw; void main(){ mat4 M=modelMatrix*boneM(); vec4 w=M*vec4(position,1.); vW=w.xyz; vD=aDir; vN=mat3(M)*aDir; vVw=(cameraPosition-vW)*mat3(M); gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `${LIT_GLSL} uniform vec3 uI0,uI1; uniform vec2 uG; uniform float uWet,uIr; varying vec3 vD,vN,vW,vVw;
    float h1(float x){ return fract(sin(x*127.1)*43758.5); } float ns(float x){ float i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(h1(i),h1(i+1.),f); }
    void main(){ vec3 D=normalize(vD),V=normalize(cameraPosition-vW),vl=normalize(vVw); vec3 g=normalize(vec3(uG,1.)); vec3 rt=normalize(cross(vec3(0.,1.,0.),g)),up=cross(g,rt);
      vec2 p=vec2(dot(D,rt),dot(D,up))/uIr; float r0=length(p); vec2 pv=vec2(dot(vl,rt),dot(vl,up)); vec2 q=p+pv*.16*max(0.,1.-r0*r0)-pv*.0; float r=length(q),a=atan(q.y,q.x);
      vec3 sc=vec3(.70,.615,.625); sc=mix(sc,vec3(.52,.29,.30),smoothstep(.38,.92,abs(D.x))*.75);
      float fb=ns(a*13.+7.)*.6+ns(a*30.+r*3.)*.4; vec3 ir=mix(uI1,uI0,smoothstep(.30,1.0,r)); ir*=.80+.40*fb; ir*=mix(1.05,.22,smoothstep(-.65,.35,q.y)); ir+=uI1*1.15*smoothstep(-.05,-.70,q.y)*smoothstep(1.,.62,r)*(.7+.5*fb); ir*=1.-.80*smoothstep(.78,1.0,r); ir*=smoothstep(.26,.50,r)*.93+.07;
      float m=smoothstep(1.03,.95,r0); vec3 b=mix(sc,ir,m);
      float lid=mix(.10,1.,smoothstep(.42,-.10,D.y))*mix(.72,1.,smoothstep(-.42,-.18,D.y)); vec3 N=normalize(vN); float d=clamp(dot(N,uSun)*.5+.6,0.,1.);
      vec3 c=b*mix(uShade,uLit,d)*lid*.98; vec3 L=uLamp.xyz-vW; float dl=length(L); c+=b*uLampC*uLamp.w*(.4+.6*max(dot(N,L/dl),0.))/(1.+dl*dl*.07)*lid; c+=b*uKey*.95*lid;
      mat3 iv=transpose(mat3(viewMatrix)); vec3 Nc=normalize(N+ (N-V*dot(N,V))*.0); vec3 R=reflect(-V,Nc); vec3 k1=iv*normalize(vec3(-.36,.56,.80)),k2=iv*normalize(vec3(.46,-.42,.86)),k3=iv*normalize(vec3(.40,.44,.86)); float bright=.45+.55*max(uLit.g,uKey*2.);
      float s1=smoothstep(.976,.988,dot(R,k1)),s2=smoothstep(.978,.997,dot(R,k2)),s3=smoothstep(.994,.998,dot(R,k3)); c+=vec3(1.,.97,.94)*(s1*.92+s2*.26+s3*.45)*bright*smoothstep(.48,.30,D.y)*mix(.35,1.,m); c+=uLit*pow(max(dot(R,uSun),0.),180.)*.8; c+=vec3(.9,.95,1.)*uWet*smoothstep(-.20,-.34,D.y)*.5; c+=(uRim+uLit*.2)*.10*pow(1.-max(dot(N,V),0.),3.);
      gl_FragColor=vec4(fin(c,vW),uOp);
      #include <colorspace_fragment>
    }`
  });
}
function flatMat(U, c) { return new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: Object.assign(litU(U), { uC: { value: new THREE.Color(c) } }), vertexShader: `${BONE_GLSL} varying vec3 vW; void main(){ vec4 w=modelMatrix*boneM()*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`, fragmentShader: `${LIT_GLSL} uniform vec3 uC; varying vec3 vW; void main(){ gl_FragColor=vec4(fin(uC*(uShade*.5+uLit*.5+uKey),vW),uOp);
  #include <colorspace_fragment>
  }` }); }
function depthMat(U, vs) { const m = new THREE.ShaderMaterial({ uniforms: { uB: U.B, uT: GU.t }, vertexShader: vs || `${BONE_GLSL} void main(){ gl_Position=projectionMatrix*viewMatrix*modelMatrix*boneM()*vec4(position,1.); }`, fragmentShader: `#include <packing>
  void main(){ gl_FragColor=packDepthToRGBA(gl_FragCoord.z); }`, side: THREE.DoubleSide }); return m; }

/* ================= BIỂU CẢM ================= */
const EXPR = { /* mày và mí diễn chính, miệng chỉ phụ */
  neutral: { smile: .13 }, calm: { blink: .06, smile: .12 }, smile: { mim: .85, mcuoi: .50, bUp: .14 }, joy: { cuoi: 1, mcuoi: .80, bUp: .32, mbuon: .10 }, tender: { mim: .70, mcuoi: .34, blink: .16, mbuon: .26, gy: -.05 }, shy: { mim: .62, mcuoi: .36, blink: .30, mbuon: .42, gx: .22, gy: -.22, bl: 1 },
  sly: { mim: .95, mcuoi: .42, slit: .30, bOut: .55, blink: .10, gx: -.10 }, sad: { khoc: .65, mbuon: .80, blink: .15, gy: -.16 }, cry: { khoc: 1, mbuon: 1.15, mcuoi: .30, blink: .15, gy: -.10, tear: 1 }, angry: { mgian: 1.3, khoc: .34, slit: .30 }, shock: { wide: .70, bUp: .95, mbuon: .20, tron: 1 },
  laugh: { toe: 1, mcuoi: .78, bUp: .20, mbuon: .15 }, closed: { blink: 1, mim: .40 }, kiss: { blink: 1, purse: .34, mim: .25 }
};

const HF = (() => { /* tam giác của phần đầu / tay, đỉnh gốc của đỉnh nhân đôi */
  const src = new Uint32Array(HM.n); for (let i = 0; i < HM.n0; i++) src[i] = i; HM.dup.forEach((v, i) => src[HM.n0 + i] = v); const h = [], t = []; for (let i = 0; i < HM.ix.length; i += 3) (HM.kind[HM.ix[i]] === 3 ? t : h).push(HM.ix[i], HM.ix[i + 1], HM.ix[i + 2]); let hv = 0; for (let i = 0; i < HM.n0; i++) if (HM.kind[i] !== 3) hv = i; return { src, h: new Uint32Array(h), t: new Uint32Array(t) };
})();
function calcNormals(P, N, tri, ids) {
  const s = HF.src; for (const i of ids) { N[i * 3] = N[i * 3 + 1] = N[i * 3 + 2] = 0; }
  for (let f = 0; f < tri.length; f += 3) { const a = s[tri[f]] * 3, b = s[tri[f + 1]] * 3, c = s[tri[f + 2]] * 3, ax = P[b] - P[a], ay = P[b + 1] - P[a + 1], az = P[b + 2] - P[a + 2], bx = P[c] - P[a], by = P[c + 1] - P[a + 1], bz = P[c + 2] - P[a + 2], x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx; N[a] += x; N[a + 1] += y; N[a + 2] += z; N[b] += x; N[b + 1] += y; N[b + 2] += z; N[c] += x; N[c + 1] += y; N[c + 2] += z; }
  for (const i of ids) { const k = i * 3, j = s[i] * 3; if (j !== k) { N[k] = N[j]; N[k + 1] = N[j + 1]; N[k + 2] = N[j + 2]; } else { const l = hyp(N[k], N[k + 1], N[k + 2]) || 1; N[k] /= l; N[k + 1] /= l; N[k + 2] /= l; } }
}
const HIDS = (() => { const h = [], t = []; for (let i = 0; i < HM.n; i++) (HM.kind[i] === 3 ? t : h).push(i); return { h, t }; })();
const ringArc = (P, ids, up) => { const Q = [...ids], n = Q.length; let a = 0, b = 0; for (let i = 0; i < n; i++) { const x = Math.abs(HM.ref[Q[i] * 3]); if (x < Math.abs(HM.ref[Q[a] * 3])) a = i; if (x > Math.abs(HM.ref[Q[b] * 3])) b = i; } const arc = (i, j) => { const o = []; for (; ; i = (i + 1) % n) { o.push(Q[i]); if (i === j) return o; } }, p = arc(a, b), q = arc(b, a).reverse(), y = A => A.reduce((s, i) => s + HM.ref[i * 3 + 1], 0) / A.length; return (y(p) > y(q)) === up ? p : q; };
const EYER = { L: { up: ringArc(0, HM.ring.eL, true), lo: ringArc(0, HM.ring.eL, false) }, R: { up: ringArc(0, HM.ring.eR, true), lo: ringArc(0, HM.ring.eR, false) } };

class Face {
  constructor(id, L, U) {
    const c = this.c = HM.D.chars[id], B = this.B = HM.D.bodies[c.b], raw = HM.get(id + '_p'), hc = B.j.head, n = HM.n, P0 = this.P0 = new Float32Array(n * 3); this.L = L; this.U = U;
    for (let i = 0; i < HM.n; i++) { const s = HF.src[i] * 3, k = i * 3; if (HM.kind[i] === 3) { P0[k] = raw[s] / 40000; P0[k + 1] = raw[s + 1] / 40000 + 1.1; P0[k + 2] = raw[s + 2] / 40000; } else { P0[k] = hc[0] + raw[s] / 1e5; P0[k + 1] = hc[1] + raw[s + 1] / 1e5; P0[k + 2] = hc[2] + raw[s + 2] / 1e5; } }
    this.N0 = new Float32Array(n * 3); calcNormals(P0, this.N0, HM.ix, Array.from({ length: n }, (_, i) => i));
    const g = this.geo = new THREE.BufferGeometry(), at = (a, s, nm) => new THREE.BufferAttribute(a, s, nm); this.pa = at(P0.slice(), 3); this.na = at(this.N0.slice(), 3); this.pa.setUsage(THREE.DynamicDrawUsage); this.na.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', this.pa); g.setAttribute('normal', this.na); g.setAttribute('uv', at(HM.uv, 2)); this.ao = at(HM.ao.slice(), 1, true); g.setAttribute('aAo', this.ao); g.setAttribute('aKind', at(new Uint8Array(HM.kind), 1)); g.setAttribute('aB', at(new Uint8Array(HM.bw), 3)); g.setIndex(at(HM.ix, 1));
    this.w = {}; this.tw = {}; for (const k in HM.morph) this.w[k] = 0; this.grip = [0, 0]; this.gd = HM.get(c.b + '_gd'); this.sc = B.s; this.e = [V3(...c.eye.slice(0, 3)), V3(...c.eye.slice(4, 7))]; this.er = this.er0 = c.eye[3]; this.e0 = this.e.map(q => q.clone()); this.Pb = P0.slice();
    this.lashGeo(); this.nan(L.nan);
  }
  /* nặn theo thông số rồi tính lại những gì phụ thuộc hình mặt */
  nan(p) {
    nanMat(this, p); this.khoi(); this.khep(); if (this.eg) this.eg.dispose(); this.eyeGeo(); this.apply(true);
  }
  /* bóng dưới hàm đổ xuống cổ cho rõ đường mặt; cánh mũi, khóe miệng không bị xám */
  khoi() {
    const P = this.P0, u = this.sc, ey = this.e0[0].y + (this.ha || 0), A = this.ao.array, S = HM.ao; let cy = -.2, zc = 1; for (let i = 0; i < HM.n0; i++) if (HM.kind[i] === 0 && Math.abs(P[i * 3]) < .012 && P[i * 3 + 2] / u > .92) { const y = (P[i * 3 + 1] - ey) / u; if (y > -1.15 && y < cy) { cy = y; zc = P[i * 3 + 2] / u; } } this.cy = cy;
    for (let i = 0; i < HM.n; i++) { if (HM.kind[i] !== 0) { A[i] = S[i]; continue; } const q = HF.src[i] * 3, x = Math.abs(P[q] / u), y = (P[q + 1] - ey) / u, z = P[q + 2] / u; let a = S[i] / 255; if (S[i] === 204 && x < .13 && y < -.24 && y > -.46 && z > 1.2) { A[i] = 104; continue; } if (y > cy - .1 && z > 1.0) a = lerp(a, Math.max(a, x < .22 && y < -.26 && y > -.52 ? (a < .72 ? .42 : .84) : a < .5 ? a : 1), .95 * Math.exp(-x * x / .22) * smooth(-.12, -.2, y) * smooth(cy, cy + .1, y)); const kc = cy / -.96, yj = z < .69 ? lerp(-.45, -.86, clamp((z - .45) / .24)) * kc : lerp(-.86 * kc, cy, clamp((z - .69) / (zc - .69))), d = yj - y; if (d > 0) { /* cổ cùng tông với mặt: chỉ còn vệt bóng mỏng, mềm ngay dưới hàm */ a = lerp(a, Math.max(a, .90), smooth(.03, .16, d)); a *= 1 - .20 * smooth(0, .08, d) * (1 - smooth(.16, .50, d)); } A[i] = Math.round(clamp(a) * 255); } this.ao.needsUpdate = true;
  }
  khep() { /* chỉnh độ khép để hai mí chạm nhau đúng với cỡ mắt riêng */
    const P0 = this.P0, [bi, bd] = HM.morph.blink, dy = new Map(); bi.forEach((v, j) => dy.set(v, bd[j * 3 + 1] / 1e4 * this.sc)); const u = EYER.L.up, l = EYER.L.lo; let q = 0, m = 0; for (let i = 3; i < u.length - 3; i++) { const a = u[i], b = l[Math.round(i / (u.length - 1) * (l.length - 1))], gap = P0[a * 3 + 1] - P0[b * 3 + 1], cl = (dy.get(b) || 0) - (dy.get(a) || 0); if (cl > .001) { q += gap / cl; m++; } } this.bk = clamp(q / m * 1.04, .6, 3);
  }
  eyeGeo() { const p = [], d = [], b = [], ix = []; this.e.forEach((c, s) => { const o = p.length / 3, nu = 22, nv = 14; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = (i / nu - .5) * 3.0, e = (.5 - j / nv) * 2.6, x = Math.sin(a) * Math.cos(e), y = Math.sin(e), z = Math.cos(a) * Math.cos(e), r = this.er * (.982 + .03 * Math.pow(Math.max(0, z), 10)); p.push(c.x + x * r, c.y + y * r, c.z + z * r); d.push(x, y, z); b.push(2, 2, 255); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = o + j * (nu + 1) + i, q = a + nu + 1; ix.push(a, q, a + 1, a + 1, q, q + 1); } }); const g = this.eg = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aDir', new THREE.Float32BufferAttribute(d, 3)); g.setAttribute('aB', new THREE.Uint8BufferAttribute(b, 3)); g.setIndex(ix); }
  lashGeo() {
    const r = rng(5), H = this.hairs = [], k = this.L.lashK === undefined ? 1 : this.L.lashK; for (const s of ['L', 'R']) { const nU = 48, nL = this.L.old || this.L.makeup === 0 ? 0 : 16; for (let i = 0; i < nU; i++) { const t = .06 + .94 * i / (nU - 1) + (r() - .5) * .02, c = (Math.floor(i / 4) * 4 + 1.5 - i) / 1.5; H.push({ s, up: 1, t: clamp(t, .03, 1), len: k * (.0032 + .0050 * Math.pow(t, 1.1)) * (1 - .34 * smooth(.86, 1, t)) * (.86 + r() * .2), j: c * .30, w: .00042 + r() * .00016 }); } for (let i = 0; i < nL; i++) { const t = .42 + .56 * i / (nL - 1); H.push({ s, up: 0, t, len: k * (.0012 + .0011 * t) * (.7 + r() * .5), j: (r() - .5) * .6, w: .00012 }); } }
    const n = H.length, g = this.lg = new THREE.BufferGeometry(), ix = []; this.lp = new THREE.BufferAttribute(new Float32Array(n * 7 * 3), 3); this.lp.setUsage(THREE.DynamicDrawUsage); const b = new Uint8Array(n * 7 * 3); for (let i = 0; i < n * 7; i++) { b[i * 3] = b[i * 3 + 1] = 2; b[i * 3 + 2] = 255; } for (let i = 0; i < n; i++) { const o = i * 7; ix.push(o, o + 1, o + 2, o + 1, o + 3, o + 2, o + 2, o + 3, o + 4, o + 3, o + 5, o + 4, o + 4, o + 5, o + 6); } g.setAttribute('position', this.lp); g.setAttribute('aB', new THREE.BufferAttribute(b, 3)); g.setIndex(ix);
  }
  lashes() {
    const P = this.pa.array, A = this.lp.array, b = clamp(this.w.blink + this.w.slit * .3); let o = 0; for (const h of this.hairs) {
      const ids = EYER[h.s][h.up ? 'up' : 'lo'], q = h.t * (ids.length - 1), i = Math.min(ids.length - 2, Math.floor(q)), f = q - i, a = ids[i] * 3, c = ids[i + 1] * 3, x = lerp(P[a], P[c], f), y = lerp(P[a + 1], P[c + 1], f), z = lerp(P[a + 2], P[c + 2], f), e = this.e[h.s === 'L' ? 0 : 1], sg = h.s === 'L' ? 1 : -1; let nx = x - e.x, ny = (y - e.y) * .5, nz = z - e.z, l = hyp(nx, ny, nz); nx /= l; ny /= l; nz /= l; let tx = P[c] - P[a], ty = P[c + 1] - P[a + 1], tz = P[c + 2] - P[a + 2]; l = hyp(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l;
      const splay = sg * ((h.t - .42) * .95 + h.j * .5), v0 = h.up ? lerp(.02, -.62, b) : -.45, v1 = h.up ? lerp(.86, .22, b) : -.30; for (let k = 0; k < 4; k++) { const s = k / 3, L = h.len, px = x + L * (nx * s * .82 + splay * s * .62), py = y + L * (ny * s * .3 + v0 * s + v1 * s * s), pz = z + L * (nz * s * .86) + .0002, w = h.w * (1 - s) * (1 - s * .3); if (k < 3) { A[o++] = px - tx * w; A[o++] = py - ty * w; A[o++] = pz - tz * w; A[o++] = px + tx * w; A[o++] = py + ty * w; A[o++] = pz + tz * w; } else { A[o++] = px; A[o++] = py; A[o++] = pz; } }
    } this.lp.needsUpdate = true;
  }
  set(name) { this.tw = EXPR[name] || EXPR.neutral; }
  update(dt, extra) { let ch = false; for (const k in this.w) { const x = Math.max(this.tw[k] || 0, 0), t = extra && extra[k] !== undefined ? (k === 'blink' ? Math.max(x, extra[k]) : x * .6 + extra[k]) : x, sp = k === 'blink' ? 26 : extra && extra[k] !== undefined ? 18 : 7, d = t - this.w[k]; if (Math.abs(d) > .004) { this.w[k] += d * (1 - Math.exp(-sp * dt)); ch = true; } } if (ch) this.apply(); }
  apply(all) {
    const P = this.pa.array, P0 = this.P0, s = this.sc / 1e4; P.set(P0); for (const k in this.w) { let w = this.w[k]; if (w < .003) continue; if (k === 'blink') w *= this.bk; const [ix, d] = HM.morph[k]; for (let j = 0; j < ix.length; j++) { const i = ix[j] * 3; P[i] += d[j * 3] * s * w; P[i + 1] += d[j * 3 + 1] * s * w; P[i + 2] += d[j * 3 + 2] * s * w; } }
    /* mí mắt không được lún vào tròng */ const R = this.er * 1.022; for (const m of ['blink', 'wide', 'slit', 'mcuoi']) { const ix = HM.morph[m][0]; for (const v of ix) { if (HM.kind[v] !== 0) continue; const i = v * 3, e = this.e[P0[i] > 0 ? 0 : 1], x = P[i] - e.x, y = P[i + 1] - e.y, z = P[i + 2] - e.z, l = hyp(x, y, z); if (l < R && z > 0) { const q = R / l; P[i] = e.x + x * q; P[i + 1] = e.y + y * q; P[i + 2] = e.z + z * q; } } }
    if (this.grip[0] || this.grip[1]) HM.gi.forEach((v, j) => { const i = v * 3, w = this.grip[P0[i] > 0 ? 0 : 1]; if (w) { P[i] += this.gd[j * 3] / 1e5 * w; P[i + 1] += this.gd[j * 3 + 1] / 1e5 * w; P[i + 2] += this.gd[j * 3 + 2] / 1e5 * w; } });
    HM.dup.forEach((v, i) => { const a = (HM.n0 + i) * 3, b = v * 3; P[a] = P[b]; P[a + 1] = P[b + 1]; P[a + 2] = P[b + 2]; }); calcNormals(P, this.na.array, HF.h, HIDS.h); if (all) calcNormals(P, this.na.array, HF.t, HIDS.t); this.pa.needsUpdate = this.na.needsUpdate = true; this.lashes();
  }
  setGrip(l, r) { if (this.grip[0] === l && this.grip[1] === r) return; this.grip = [l, r]; this.apply(true); }
  dispose() { this.geo.dispose(); this.eg.dispose(); this.lg.dispose(); }
}