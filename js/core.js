/* Lưỡng Nguyệt Ký — tiện ích chung, trạng thái người chơi, lưu game */
const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const dampAng = (a, b, k, dt) => a + angDiff(a, b) * (1 - Math.exp(-k * dt));
const hyp = (a, b, c = 0) => Math.sqrt(a * a + b * b + c * c);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const wait = ms => new Promise(r => setTimeout(r, ms));

function rng(seed) {
  let a = seed >>> 0;
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const pick = (arr, r = Math.random) => arr[Math.floor(r() * arr.length) % arr.length];

/* nhiễu giá trị 2D */
const NP = (() => { const r = rng(77), p = new Float32Array(65536); for (let i = 0; i < 65536; i++) p[i] = r() * 2 - 1; return p; })();
function noise2(x, z) {
  const xi = Math.floor(x), zi = Math.floor(z), fx = x - xi, fz = z - zi;
  const u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
  const h = (a, b) => NP[((a & 255) << 8) | (b & 255)];
  return lerp(lerp(h(xi, zi), h(xi + 1, zi), u), lerp(h(xi, zi + 1), h(xi + 1, zi + 1), u), v);
}
function fbm(x, z, o = 4) { let s = 0, a = .5, f = 1; for (let i = 0; i < o; i++) { s += noise2(x * f, z * f) * a; a *= .5; f *= 2.03; } return s; }

/* ---------- trạng thái ---------- */
const SAVE_KEY = 'luongnguyet.save.v1', SET_KEY = 'luongnguyet.settings.v1';
const newState = () => ({
  v: 1, lv: 1, xp: 0, hp: 130, gold: 60, heart: 0, hearts: [], talkDay: 0, giftDay: 0, gifts: 0,
  step: 0, prog: 0, got: [], side: {}, items: { banhbao: 3 }, shards: [],
  outfits: { dao: ['lan', 'hong', 'hongy'], han: ['bang'] }, wear: { dao: 'lan', han: 'bang' },
  sword: 1, sk: { q: 1, e: 1, r: 1, h: 1 }, sp: 0, time: 21, day: 1,
  garden: [null, null, null, null, null, null], daily: { day: 0, list: [] }, tower: 0, dailyDone: 0,
  pos: [0, 74], shrines: ['ben'], flags: {}, endings: [], songs: {}, fish: {}, kills: 0, played: 0, at: 0
});
let S = newState();
let SET = { q: 'auto', vol: .7, mus: .6, auto: false, text: 1, sens: 1 };
try { Object.assign(SET, JSON.parse(localStorage.getItem(SET_KEY) || '{}')); } catch (e) { /* không có bộ nhớ */ }
const saveSettings = () => { try { localStorage.setItem(SET_KEY, JSON.stringify(SET)); } catch (e) { /* bỏ qua */ } };

const Save = {
  db: null, lastCloud: 0, cloudBusy: false,
  read() { try { const t = localStorage.getItem(SAVE_KEY); return t ? JSON.parse(t) : null; } catch (e) { return null; } },
  fill(o) { const n = newState(); for (const k in n) if (o[k] === undefined) o[k] = n[k]; for (const k of ['sk', 'outfits', 'wear', 'flags']) o[k] = Object.assign({}, n[k], o[k]); delete o.nan; if (!o.outfits.dao.includes('lan')) { o.outfits.dao = [...new Set(['lan', 'hong', 'hongy', ...o.outfits.dao])]; if (o.wear.dao === 'hong') o.wear.dao = 'lan'; } return o; },
  write(force) {
    if (!S.flags.started) return;
    S.at = Date.now();
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* bỏ qua */ }
    if (force || Date.now() - this.lastCloud > 90000) this.cloud();
  },
  async cloud() {
    if (!this.db || this.cloudBusy) return; this.cloudBusy = true; this.lastCloud = Date.now();
    try { await this.db.set({ save: JSON.stringify(S), at: S.at }); } catch (e) { /* vẫn còn bản lưu trên máy */ }
    this.cloudBusy = false;
  },
  /* khi chạy dưới dạng artifact: đồng bộ bản lưu riêng của người chơi giữa các thiết bị */
  async connect(onNewer) {
    if (!window.claude || !window.claude.use) return;
    try {
      const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !user) return;
      const id = await user.id(); if (!id) return;
      const doc = db.doc('data/users/' + id + '/save1'), snap = await doc.get(), local = this.read();
      if (snap.exists) { const d = snap.data(); if (d.save && (!local || (d.at || 0) > (local.at || 0) + 2000)) onNewer(JSON.parse(d.save)); }
      this.db = doc;
    } catch (e) { /* không có đám mây */ }
  },  code() { return btoa(unescape(encodeURIComponent(JSON.stringify(S)))); },
  fromCode(c) { const o = JSON.parse(decodeURIComponent(escape(atob(c.trim())))); if (!o || o.v !== 1) throw new Error('sai mã'); return this.fill(o); }
};

/* chỉ số */
const xpNeed = lv => Math.round(70 * Math.pow(lv, 1.42));
const maxHp = () => 110 + S.lv * 22 + (S.sk.h - 1) * 40;
const atk = () => 9 + S.lv * 3 + (S.sword - 1) * 5;
const HEART_NEED = [0, 20, 50, 90, 140, 200, 270, 350, 440, 540, 660];
const HEART_NAME = ['Người lạ', 'Quen mặt', 'Bạn trà', 'Tri âm', 'Vấn vương', 'Tâm động', 'Tương tư', 'Lưỡng tình', 'Khắc cốt', 'Kết tóc', 'Bạch đầu'];
const heartLv = (h = S.heart) => { let l = 0; for (let i = 0; i < HEART_NEED.length; i++) if (h >= HEART_NEED[i]) l = i; return l; };
const itemN = id => S.items[id] || 0;
const addItem = (id, n = 1) => { S.items[id] = Math.max(0, itemN(id) + n); if (!S.items[id]) delete S.items[id]; };

/* biểu tượng nét vẽ dùng cho giao diện */
const ICONS = {
  bag: 'M6 8h12l1.2 12H4.8zM9 8V6a3 3 0 0 1 6 0v2M9 12c1.5 2 4.500 2 6 0',
  book: 'M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14',
  map: 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14',
  robe: 'M9 3l3 4 3-4 5 4-2 5-2-1 1 10H7l1-10-2 1-2-5zM8 13h8M12 7v14',
  gear: 'M12 8.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7zM12 2v3.500M12 18.500V22M2 12h3.500M18.500 12H22M4.900 4.900l2.500 2.500M16.600 16.600l2.500 2.500M4.900 19.100l2.500-2.500M16.600 7.400l2.500-2.500',
  heart: 'M12 20C5 15 3 11.500 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500c0 3-2 6.500-9 11.500z',
  moon: 'M19 14.500A8 8 0 1 1 10 4a6.500 6.500 0 0 0 9 10.500z',
  sword: 'M20 3l-1 5L8.500 18.500l-3-3L16 5zM4 14l6 6M6.500 17.500L3 21',
  wave: 'M3 17c5 1 13-2 17-12-3 4-8 6-12 6 4-1 6-3 7-5-5 4-10 4-12 11z',
  petal: 'M12 12c-2-3-2-6 0-8 2 2 2 5 0 8zM12 12c-3.500-.5-6-2-7-5 3-.5 5.500 1.500 7 5zM12 12c3.500-.5 6-2 7-5-3-.5-5.500 1.500-7 5zM12 12c-1 3.500-3 5.500-6 6 0-3 2.500-5.500 6-6zM12 12c1 3.500 3 5.500 6 6 0-3-2.500-5.500-6-6z',
  twin: 'M10 5a7 7 0 1 0 6 11.500A6 6 0 0 1 10 5zM17 3a4 4 0 1 0 4 6 3.500 3.500 0 0 1-4-6z',
  dash: 'M3 8h9M2 12h11M4 16h8M14 6l6 6-6 6',
  jump: 'M12 20V5M6 11l6-6 6 6M5 21h14',
  talk: 'M4 5h16v11h-9l-5 4v-4H4zM8 9h8M8 12h5',
  walk: 'M13 4.500a1.500 1.500 0 1 0 0-.1zM12 8l-3 4 3 3 1 5M12 8l3 3h3M10 14l-3 6',
  x: 'M6 6l12 12M18 6L6 18',
  gold: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9 9h6v6H9z',
  cam: 'M4 8h3l2-3h6l2 3h3v11H4zM12 10a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z',
  flower: 'M12 9a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM12 9c-3-4 3-4 0 0zM14 11c4-3 4 3 0 0zM12 13c3 4-3 4 0 0zM10 11c-4 3-4-3 0 0zM12 13v8',
  auto: 'M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5'
};
const ico = (n, s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICONS[n] || ''}"/></svg>`;
