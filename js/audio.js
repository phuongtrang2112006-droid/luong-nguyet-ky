/* Âm thanh tổng hợp trực tiếp: đàn cầm, sáo, trống, hiệu ứng. Không dùng tệp ngoài. */
const Au = {
  ctx: null, mode: 'calm', next: 0, bar: 0, zone: 'tran', on: false,
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { this.ctx = new AC(); } catch (e) { return; }
    const c = this.ctx;
    this.master = c.createGain(); this.master.gain.value = SET.vol;
    const comp = c.createDynamicsCompressor(); this.master.connect(comp); comp.connect(c.destination);
    this.mus = c.createGain(); this.mus.gain.value = SET.mus; this.mus.connect(this.master);
    this.sfx = c.createGain(); this.sfx.gain.value = .8; this.sfx.connect(this.master);
    /* vang */
    const len = c.sampleRate * 2.4, ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    this.rev = c.createConvolver(); this.rev.buffer = ir; const rg = c.createGain(); rg.gain.value = .34; this.rev.connect(rg); rg.connect(this.master);
    /* tiếng gảy dây (Karplus–Strong) */
    this.pl = this.string(220, 3, .996, .5); this.zh = this.string(440, 2.2, .9945, .85);
    const nb = c.createBuffer(1, c.sampleRate, c.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1; this.noise = nb;
    this.on = true; this.next = c.currentTime + .3;
    this.timer = setInterval(() => this.tick(), 180);
  },
  string(f, dur, decay, bright) {
    const c = this.ctx, sr = c.sampleRate, n = Math.floor(sr * dur), b = c.createBuffer(1, n, sr), d = b.getChannelData(0), p = Math.round(sr / f), ring = new Float32Array(p);
    let last = 0; for (let i = 0; i < p; i++) { const w = Math.random() * 2 - 1; last = lerp(last, w, bright); ring[i] = last; }
    let k = 0; for (let i = 0; i < n; i++) { const a = ring[k], nx = ring[(k + 1) % p]; ring[k] = (a + nx) * .5 * decay; d[i] = a * Math.min(1, i / 30) * Math.min(1, (n - i) / 2000); k = (k + 1) % p; }
    b.base = sr / p; return b;
  },
  vols() { if (!this.ctx) return; this.master.gain.value = SET.vol; this.mus.gain.value = SET.mus; },
  freq: m => 440 * Math.pow(2, (m - 69) / 12),
  pluck(m, t = 0, v = .5, bus, bright) {
    if (!this.on) return; const c = this.ctx, s = c.createBufferSource(), g = c.createGain(), b = bright ? this.zh : this.pl;
    s.buffer = b; s.playbackRate.value = this.freq(m) / b.base; g.gain.value = v; s.connect(g); g.connect(bus || this.mus); g.connect(this.rev);
    s.start(Math.max(c.currentTime, t || c.currentTime));
  },
  flute(m, t, dur, v = .12) {
    if (!this.on) return; const c = this.ctx, o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain(), f = c.createBiquadFilter();
    const fr = this.freq(m); o.type = 'triangle'; o2.type = 'sine'; o.frequency.setValueAtTime(fr * .975, t); o.frequency.linearRampToValueAtTime(fr, t + .09); o2.frequency.value = fr * 2;
    l.frequency.value = 5.2; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(fr * .008, t + Math.min(.5, dur * .6)); l.connect(lg); lg.connect(o.frequency);
    f.type = 'lowpass'; f.frequency.value = 2400; const g2 = c.createGain(); g2.gain.value = .16; o2.connect(g2); g2.connect(f); o.connect(f); f.connect(g); g.connect(this.mus); g.connect(this.rev);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .1); g.gain.setValueAtTime(v * .85, t + Math.max(.12, dur - .12)); g.gain.linearRampToValueAtTime(0, t + dur + .16);
    for (const x of [o, o2, l]) { x.start(t); x.stop(t + dur + .3); }
  },
  drum(t, v = .5, f = 72) {
    if (!this.on) return; const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(f * 1.9, t); o.frequency.exponentialRampToValueAtTime(f, t + .09);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .42); o.connect(g); g.connect(this.mus); o.start(t); o.stop(t + .45); this.hiss(t, .05, 900, v * .3, this.mus);
  },
  hiss(t, dur, f, v, bus, f2, q = 1) {
    if (!this.on) return; const c = this.ctx, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + dur * .2); g.gain.exponentialRampToValueAtTime(.0008, t + dur); s.connect(b); b.connect(g); g.connect(bus || this.sfx); s.start(t, Math.random() * .5, dur + .05);
  },
  tone(m, dur, v, type = 'sine', at = 0) { if (!this.on) return; const c = this.ctx, t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = this.freq(m); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g); g.connect(this.sfx); g.connect(this.rev); o.start(t); o.stop(t + dur); },

  /* Khúc "Vọng Nguyệt": [nốt MIDI, số phách]. Đoạn C là phần kết bị thất truyền. */
  A: [[76, 1.5], [74, .5], [71, 1], [69, 1], [67, 1], [69, .5], [71, .5], [74, 2], [76, 1.5], [79, .5], [76, 1], [74, 1], [71, .5], [74, .5], [69, 3]],
  B: [[71, 1], [74, 1], [76, 1.5], [74, .5], [79, 1], [76, 1], [74, 2], [71, .5], [69, .5], [67, 1], [69, 1], [71, 1], [69, 1], [67, 3]],
  C: [[74, .5], [76, .5], [79, 1], [81, 2], [79, 1], [76, 1], [74, 1], [71, 1], [69, .5], [71, .5], [74, 1], [71, 1], [67, 4]],
  chords: [[43, 50, 55, 59], [40, 47, 52, 55], [48, 52, 55, 60], [38, 50, 54, 57]],
  tick() {
    const c = this.ctx; if (!c || c.state !== 'running') return;
    if (this.next < c.currentTime - 1) this.next = c.currentTime + .1;
    while (this.next < c.currentTime + .9) { this.next += this.mode === 'fight' ? this.fightBar(this.next) : this.calmBar(this.next); this.bar++; }
  },
  calmBar(t) {
    if (this.mode === 'mute') return .5;
    const cfg = { tran: [74, 0, .5], ho: [60, 0, .8], dao: [66, 0, .6], truc: [58, -5, .9], tuyet: [54, 0, .7], mo: [50, -7, .3], thap: [60, -2, .5], nha: [62, 0, .7] }[this.zone] || [64, 0, .5];
    const bt = 60 / cfg[0], sh = cfg[1], ch = this.chords[this.bar % 4];
    const arp = [0, 1, 2, 3, 2, 1, 3, 2];
    for (let i = 0; i < 8; i++) if (i % 2 === 0 || Math.random() < .55) this.pluck(ch[arp[i]] + sh, t + i * bt / 2 + Math.random() * .02, .2 + (i ? 0 : .12));
    if (this.bar % 16 === 0) { /* mở một câu nhạc mới */
      const parts = [this.A, this.B]; if (S.flags.fullTune) parts.push(this.C); this.phrase = [].concat(...parts); this.pi = 0; this.pt = t; this.inst = Math.random() < cfg[2] ? 'flute' : 'zither'; this.rest = Math.random() < .25;
    }
    if (this.phrase && this.pt < t + bt * 4) while (this.pi < this.phrase.length && this.pt < t + bt * 4) {
      const [m, d] = this.phrase[this.pi++]; if (!this.rest) { if (this.inst === 'flute') this.flute(m + sh, this.pt, d * bt, .075); else { this.pluck(m + sh, this.pt, .3, null, 1); if (d >= 2) this.pluck(m + sh - 12, this.pt + bt, .16, null, 1); } } this.pt += d * bt;
    }
    return bt * 4;
  },
  fightBar(t) {
    const bt = 60 / 126, r = [40, 40, 43, 38][this.bar % 4];
    for (let i = 0; i < 8; i++) { this.pluck(r + (i % 4 === 3 ? 12 : i % 2 ? 7 : 0), t + i * bt / 2, .3); if ([0, 3, 4, 6].includes(i)) this.drum(t + i * bt / 2, i ? .35 : .6, i === 6 ? 96 : 70); }
    const sc = [64, 67, 69, 71, 74, 76]; let k = Math.floor(Math.random() * 6);
    for (let i = 0; i < 8; i++) if (Math.random() < .62) { k = clamp(k + Math.floor(Math.random() * 3) - 1, 0, 5); this.pluck(sc[k], t + i * bt / 2, .24, null, 1); }
    return bt * 4;
  },
  set(mode) { if (this.mode === mode) return; this.mode = mode; this.phrase = null; this.bar = 0; if (this.ctx) this.next = this.ctx.currentTime + .15; },

  play(n) {
    if (!this.on) return; const t = this.ctx.currentTime;
    switch (n) {
      case 'slash': this.hiss(t, .18, 1400, .34, null, 5200, 1.6); break;
      case 'hit': this.hiss(t, .1, 700, .5, null, 240); this.tone(45, .14, .4); break;
      case 'crit': this.hiss(t, .16, 900, .6, null, 200); this.tone(40, .22, .5); this.tone(88, .3, .08); break;
      case 'hurt': this.tone(52, .2, .3, 'triangle'); this.hiss(t, .12, 300, .4); break;
      case 'step': this.hiss(t, .06, 340 + Math.random() * 160, .06); break;
      case 'splash': this.hiss(t, .16, 1500, .07, null, 700); break;
      case 'jump': this.hiss(t, .22, 500, .16, null, 1800); break;
      case 'click': this.pluck(83, t, .16, this.sfx, 1); break;
      case 'open': this.pluck(74, t, .18, this.sfx, 1); this.pluck(79, t + .06, .16, this.sfx, 1); break;
      case 'item': [76, 79, 83].forEach((m, i) => this.pluck(m, t + i * .07, .24, this.sfx, 1)); break;
      case 'quest': [67, 71, 74, 79, 83].forEach((m, i) => this.pluck(m, t + i * .09, .3, this.sfx, 1)); break;
      case 'level': [62, 67, 71, 74, 79, 86].forEach((m, i) => { this.pluck(m, t + i * .08, .34, this.sfx, 1); }); this.drum(t, .5); break;
      case 'shard': [88, 83, 79, 76, 71].forEach((m, i) => this.tone(m, 1.4, .06, 'sine', i * .12)); break;
      case 'heart': this.tone(79, .5, .12); this.tone(83, .7, .12, 'sine', .14); break;
      case 'snap': this.pluck(90, t, .7, this.sfx, 1); this.hiss(t, .08, 3000, .4); break;
      case 'boom': this.drum(t, .9, 46); this.hiss(t, .5, 260, .6, null, 80); break;
      case 'ice': [91, 95, 98].forEach((m, i) => this.tone(m, .5, .07, 'triangle', i * .04)); this.hiss(t, .3, 5200, .12); break;
      case 'bad': this.tone(50, .25, .2, 'triangle'); break;
    }
  }
};
