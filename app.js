// ===== GRAND SLOTS : UI / reels / audio / effects =====
'use strict';
const $ = s => document.querySelector(s);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const mod = SLOT.mod;
const r2 = v => Math.round(v * 100) / 100;
const IMG = {};
const START = 10000;
const DENOMS = [0.01, 0.02, 0.05, 0.10, 0.25, 1, 2, 5, 10];
const MULTS_DEF = [1, 2, 3, 5, 10];
const MULTS = () => (G.g && G.g.mults) || MULTS_DEF;
const fmt$ = v => '$' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtDen = d => d < 1 ? Math.round(d * 100) + '¢' : '$' + d;
const fmtC = v => Math.round(v).toLocaleString('en-US');

// ---------------- store ----------------
const store = {
  bal: (() => { const v = localStorage.getItem('gs_bal'); return v === null || isNaN(+v) ? START : +v; })(),
  save() { localStorage.setItem('gs_bal', this.bal.toFixed(2)); },
  getBet(id) { try { return JSON.parse(localStorage.getItem('gs_bet2_' + id)) || { d: 5, m: 0 }; } catch (e) { return { d: 5, m: 0 }; } },
  setBet(id, b) { localStorage.setItem('gs_bet2_' + id, JSON.stringify(b)); },
};

// 오링 자동 충전: 이 기계의 가장 작은 베팅도 못 하면 바로 $10,000
function autoRefill(minBet) {
  if (store.bal + 1e-9 >= minBet) return false;
  store.bal = START; store.save(); toast('오링! $10,000를 바로 채워 드렸어요', 2600); return true;
}
const minBet = g => r2(DENOMS[0] * g.base * ((g.mults || MULTS_DEF)[0]));

// ---------------- procedural art fallbacks ----------------
function cityBg() {
  const c = document.createElement('canvas'); c.width = 1600; c.height = 900; const x = c.getContext('2d');
  const sky = x.createLinearGradient(0, 0, 0, 900); sky.addColorStop(0, '#020818'); sky.addColorStop(.55, '#0b2a3a'); sky.addColorStop(.8, '#1d6a52'); sky.addColorStop(1, '#f2c75c');
  x.fillStyle = sky; x.fillRect(0, 0, 1600, 900);
  const R = SLOT.seeded(77);
  for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(255,255,255,${R() * .8})`; x.fillRect(R() * 1600, R() * 450, R() * 2 + .5, R() * 2 + .5); }
  const mg = x.createRadialGradient(1260, 150, 10, 1260, 150, 160); mg.addColorStop(0, 'rgba(255,250,220,1)'); mg.addColorStop(.35, 'rgba(255,240,190,.9)'); mg.addColorStop(.4, 'rgba(255,230,160,.25)'); mg.addColorStop(1, 'rgba(255,230,160,0)');
  x.fillStyle = mg; x.fillRect(1000, 0, 520, 400);
  for (let b = 0; b < 6; b++) { // spotlights
    x.save(); x.translate(200 + b * 260, 900); x.rotate(-0.5 + R()); const lg = x.createLinearGradient(0, 0, 0, -900); lg.addColorStop(0, 'rgba(255,240,180,.25)'); lg.addColorStop(1, 'rgba(255,240,180,0)');
    x.fillStyle = lg; x.beginPath(); x.moveTo(-10, 0); x.lineTo(10, 0); x.lineTo(90, -900); x.lineTo(-90, -900); x.fill(); x.restore();
  }
  const layers = [[0.35, '#0a1f2c', 420, 0.15], [0.6, '#06141d', 300, 0.35], [1, '#02080c', 170, 0.6]];
  for (const [sc, col, base, lit] of layers) {
    let px = -20;
    while (px < 1620) {
      const w = 50 + R() * 110 * sc + 30, h = base * (0.6 + R()) + (R() < .12 ? 260 * sc : 0);
      const top = 900 - h;
      x.fillStyle = col; x.fillRect(px, top, w, h);
      if (R() < .3) { x.beginPath(); x.moveTo(px + w / 2, top - 60 * sc); x.lineTo(px + w * .2, top); x.lineTo(px + w * .8, top); x.fill(); }
      for (let wy = top + 10; wy < 890; wy += 14) for (let wx = px + 6; wx < px + w - 8; wx += 12) {
        if (R() < lit * .5) { x.fillStyle = R() < .8 ? `rgba(255,214,120,${.5 + R() * .5})` : 'rgba(140,255,200,.8)'; x.fillRect(wx, wy, 6, 8); }
      }
      px += w + 2;
    }
  }
  const gl = x.createLinearGradient(0, 820, 0, 900); gl.addColorStop(0, 'rgba(255,200,80,0)'); gl.addColorStop(1, 'rgba(255,200,80,.35)'); x.fillStyle = gl; x.fillRect(0, 820, 1600, 80);
  return c.toDataURL('image/jpeg', .85);
}
function cloudSea(top, mid, bot, line, seed) {
  const c = document.createElement('canvas'); c.width = 1600; c.height = 900; const x = c.getContext('2d');
  let g = x.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, top); g.addColorStop(.55, mid); g.addColorStop(1, bot); x.fillStyle = g; x.fillRect(0, 0, 1600, 900);
  const R = SLOT.seeded(seed);
  // auspicious cloud swirls (upper half)
  x.lineWidth = 5; x.strokeStyle = line;
  for (let i = 0; i < 34; i++) {
    const cx = R() * 1600, cy = R() * 480, r = 26 + R() * 46;
    for (let k = 0; k < 3; k++) { x.beginPath(); x.arc(cx + k * r * 1.1, cy, r * (1 - k * .18), Math.PI * .95, Math.PI * 2.15); x.stroke(); }
    x.beginPath(); x.arc(cx + r * .55, cy + r * .1, r * .45, 0, Math.PI * 1.6); x.stroke();
  }
  // wave scales (lower half)
  x.lineWidth = 4;
  for (let row = 0; row < 9; row++) {
    const y = 520 + row * 46, off = row % 2 ? 46 : 0;
    for (let xx = -92 + off; xx < 1700; xx += 92) { for (let k = 0; k < 3; k++) { x.beginPath(); x.arc(xx, y, 46 - k * 13, Math.PI, Math.PI * 2); x.stroke(); } }
  }
  return c.toDataURL('image/jpeg', .86);
}
function dragonBg() { return cloudSea('#0a1550', '#1a2a8a', '#0a0f40', 'rgba(255,215,110,.28)', 9); }
function dragonFreeBg(img) {
  const P = { b_dred: ['#3a0505', '#8a1010', '#250303'], b_dblue: ['#04103a', '#1450b0', '#030a28'], b_dgreen: ['#03260f', '#11803a', '#021a0a'], b_dpurple: ['#1a0638', '#5a1aa8', '#12042a'], b_dyellow: ['#3a2600', '#a87810', '#2a1a00'] }[img] || ['#1a0638', '#5a1aa8', '#12042a'];
  BG['df_' + img] = BG['df_' + img] || cloudSea(P[0], P[1], P[2], 'rgba(255,230,150,.32)', 31);
  return `url(${BG['df_' + img]})`;
}function tycoonBg() {
  const c = document.createElement('canvas'); c.width = 1600; c.height = 900; const x = c.getContext('2d');
  let g = x.createRadialGradient(800, 450, 100, 800, 450, 1000); g.addColorStop(0, '#1d9a5a'); g.addColorStop(1, '#063a20'); x.fillStyle = g; x.fillRect(0, 0, 1600, 900);
  const R = SLOT.seeded(21);
  // board tiles around the edge
  const cols = ['#8B4513', '#4FC3F7', '#E91E63', '#FF9800', '#F44336', '#FFEB3B', '#4CAF50', '#1E3A8A'];
  const T = 92, n = Math.floor(1600 / T);
  const tile = (tx, ty, w, h, band, side) => {
    x.fillStyle = '#fbf6e4'; x.fillRect(tx + 2, ty + 2, w - 4, h - 4); x.strokeStyle = '#2a2a2a'; x.lineWidth = 2; x.strokeRect(tx + 2, ty + 2, w - 4, h - 4);
    if (band) { x.fillStyle = band; if (side === 'top') x.fillRect(tx + 2, ty + h - 24, w - 4, 22); else if (side === 'bot') x.fillRect(tx + 2, ty + 2, w - 4, 22); else if (side === 'l') x.fillRect(tx + w - 24, ty + 2, 22, h - 4); else x.fillRect(tx + 2, ty + 2, 22, h - 4); }
  };
  for (let i = 0; i < n; i++) { const band = i % 4 === 2 ? null : cols[Math.floor(i / 2) % 8]; tile(i * T + 4, -10, T, 110, band, 'top'); tile(i * T + 4, 800, T, 110, cols[(Math.floor(i / 2) + 4) % 8], 'bot'); }
  for (let j = 1; j < 8; j++) { tile(-10, j * 100, 110, 100, cols[(j + 2) % 8], 'l'); tile(1500, j * 100, 110, 100, cols[(j + 6) % 8], 'r'); }
  // money bills
  for (let i = 0; i < 18; i++) {
    const bx = 130 + R() * 1340, by = 120 + R() * 660; if (bx > 260 && bx < 1340 && by > 140 && by < 760) continue;
    x.save(); x.translate(bx, by); x.rotate((R() - .5) * 1.2);
    const bc = ['#f6f0d8', '#f7d7e4', '#d8f0f7', '#f7efb0', '#d8f7d8'][i % 5]; x.fillStyle = bc; x.fillRect(-60, -30, 120, 60); x.strokeStyle = '#555'; x.strokeRect(-56, -26, 112, 52);
    x.fillStyle = '#333'; x.font = 'bold 26px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(['$500', '$100', '$50', '$20', '$1000'][i % 5], 0, 2); x.restore();
  }
  // houses & hotels
  for (let i = 0; i < 14; i++) {
    const hx = 140 + R() * 1320, hy = 130 + R() * 640; if (hx > 250 && hx < 1350 && hy > 150 && hy < 750) continue;
    const hotel = R() < .35; x.fillStyle = hotel ? '#d81b1b' : '#1aa34a'; const w = hotel ? 46 : 28, h = hotel ? 30 : 24;
    x.fillRect(hx - w / 2, hy - h / 2, w, h); x.beginPath(); x.moveTo(hx - w / 2 - 4, hy - h / 2); x.lineTo(hx, hy - h / 2 - (hotel ? 16 : 18)); x.lineTo(hx + w / 2 + 4, hy - h / 2); x.fill();
  }
  return c.toDataURL('image/jpeg', .88);
}
function tycoonNightBg() {
  const c = document.createElement('canvas'); c.width = 1600; c.height = 900; const x = c.getContext('2d');
  let g = x.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, '#050a1e'); g.addColorStop(.6, '#1a1050'); g.addColorStop(1, '#3a1060'); x.fillStyle = g; x.fillRect(0, 0, 1600, 900);
  const R = SLOT.seeded(77);
  for (let i = 0; i < 160; i++) { x.fillStyle = `rgba(255,255,255,${.3 + R() * .7})`; x.fillRect(R() * 1600, R() * 420, 2, 2); }
  // searchlights
  for (const [sx, a] of [[300, -.35], [1300, .35], [800, .05]]) { x.save(); x.translate(sx, 900); x.rotate(a); const lg = x.createLinearGradient(0, 0, 0, -900); lg.addColorStop(0, 'rgba(0,245,212,.35)'); lg.addColorStop(1, 'rgba(0,245,212,0)'); x.fillStyle = lg; x.beginPath(); x.moveTo(-20, 0); x.lineTo(-160, -950); x.lineTo(160, -950); x.lineTo(20, 0); x.fill(); x.restore(); }
  // skyline layers
  const layer = (base, hmin, hmax, col, win) => {
    let px0 = 0; while (px0 < 1600) {
      const w = 50 + R() * 90, h = hmin + R() * (hmax - hmin); x.fillStyle = col; x.fillRect(px0, base - h, w, h);
      if (R() < .25) { x.fillRect(px0 + w * .4, base - h - 40, w * .2, 40); }
      if (win) for (let yy = base - h + 12; yy < base - 10; yy += 18) for (let xx = px0 + 8; xx < px0 + w - 10; xx += 14) if (R() < .45) { x.fillStyle = R() < .8 ? 'rgba(255,220,120,.85)' : 'rgba(0,245,212,.9)'; x.fillRect(xx, yy, 7, 9); }
      x.fillStyle = col; px0 += w + 4;
    }
  };
  layer(900, 200, 420, '#120a30', false); layer(900, 120, 330, '#0b0620', true);
  // neon signs
  const neon = (tx, ty, txt, col) => { x.font = 'bold 54px Arial'; x.textAlign = 'center'; x.shadowColor = col; x.shadowBlur = 30; x.fillStyle = col; x.fillText(txt, tx, ty); x.shadowBlur = 0; };
  neon(180, 520, '$$$', '#00f5d4'); neon(1420, 500, 'HOTEL', '#ff3bd8'); neon(260, 640, '★', '#ffd23a'); neon(1350, 640, 'BANK', '#ffd23a');
  return c.toDataURL('image/jpeg', .88);
}
const BG = {};
function bgUrl(name) {
  if (name === 'c_bg') { BG.c_bg = BG.c_bg || tycoonBg(); return `url(${BG.c_bg})`; }
  if (name === 'c_bgnight') { BG.c_bgnight = BG.c_bgnight || tycoonNightBg(); return `url(${BG.c_bgnight})`; }
  if (name === 'd_bg') { BG.d_bg = BG.d_bg || dragonBg(); return `url(${BG.d_bg})`; }
  if (ASSETS[name]) return `url(${ASSETS[name]})`;
  return 'none';
}
function logoEl(name, title, ko, cls) {
  if (ASSETS[name]) { const im = new Image(); im.src = ASSETS[name]; im.className = cls || ''; return im; }
  const d = document.createElement('div'); d.className = 'textlogo ' + (cls || '');
  d.innerHTML = `<b>${title}</b>${ko ? `<i>${ko}</i>` : ''}`; return d;
}

// ---------------- AUDIO ----------------
const AU = (() => {
  let ctx = null, master = null, nbuf = null, spinTimer = null;
  let muted = localStorage.getItem('gs_mute') === '1';
  let musicOn = localStorage.getItem('gs_music') !== '0', curSong = null, songTimer = null, bgm = null, baseVol = .06;
  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -12; comp.ratio.value = 6; master = ctx.createGain(); master.gain.value = muted ? 0 : 0.7;
    master.connect(comp); comp.connect(ctx.destination);
    nbuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const ok = () => ctx && !muted;
  function tone(f, t, dur, type = 'sine', vol = .3, f2 = null, attack = .005) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .05); return o;
  }
  function noise(t, dur, vol, freq, type = 'bandpass', q = 1, f2 = null) {
    const s = ctx.createBufferSource(); s.buffer = nbuf; s.loop = true;
    const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(freq, t); fl.Q.value = q;
    if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl); fl.connect(g); g.connect(master); s.start(t, Math.random()); s.stop(t + dur + .05);
  }
  const now = () => ctx.currentTime;

  // ===== music instruments (all routed to a given bus) =====
  const mf = m => 440 * Math.pow(2, (m - 69) / 12);
  function env(bus, t, a, d, v) { const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); g.connect(bus); return g; }
  function osc(type, f, t, end, dest, detune = 0) { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = detune; o.connect(dest); o.start(t); o.stop(end); return o; }
  const I = {
    pluck(bus, m, t, d, v = .25) { const g = env(bus, t, .004, d, v); const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.setValueAtTime(3200, t); fl.frequency.exponentialRampToValueAtTime(500, t + d); fl.connect(g); osc('sawtooth', mf(m), t, t + d + .05, fl); osc('square', mf(m) * 1.003, t, t + d + .05, fl).detune.value = 6; },
    zheng(bus, m, t, d, v = .3) { const g = env(bus, t, .003, d * 1.6, v); const o = osc('triangle', mf(m) * 1.025, t, t + d * 1.6 + .05, g); o.frequency.exponentialRampToValueAtTime(mf(m), t + .06); const g2 = env(bus, t, .002, .25, v * .35); osc('sine', mf(m) * 2, t, t + .3, g2); },
    piano(bus, m, t, d, v = .22) { const g = env(bus, t, .004, Math.max(.35, d), v); osc('triangle', mf(m), t, t + d + .4, g); const g2 = env(bus, t, .003, .3, v * .4); osc('sine', mf(m) * 2, t, t + .35, g2); },
    bass(bus, m, t, d, v = .35) { const g = env(bus, t, .008, d, v); const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 700; fl.connect(g); osc('triangle', mf(m), t, t + d + .05, fl); osc('sine', mf(m), t, t + d + .05, g); },
    whistle(bus, m, t, d, v = .12) { const g = env(bus, t, .05, d, v); const o = osc('sine', mf(m), t, t + d + .1, g); const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 6; lg.gain.value = 6; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + d + .1); },
    pad(bus, ms, t, d, v = .05) { ms.forEach(m => { const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .3); g.gain.setValueAtTime(v, t + d - .3); g.gain.exponentialRampToValueAtTime(0.0001, t + d); g.connect(bus); osc('sawtooth', mf(m), t, t + d + .05, g, -7); osc('sawtooth', mf(m), t, t + d + .05, g, 7); }); },
    kick(bus, t, v = .5) { const g = env(bus, t, .002, .22, v); const o = osc('sine', 130, t, t + .3, g); o.frequency.exponentialRampToValueAtTime(42, t + .18); },
    taiko(bus, t, v = .55) { const g = env(bus, t, .002, .45, v); const o = osc('sine', 95, t, t + .5, g); o.frequency.exponentialRampToValueAtTime(55, t + .3); nz(bus, t, .08, v * .4, 400, 'lowpass'); },
    hat(bus, t, v = .06) { nz(bus, t, .04, v, 7000, 'highpass'); },
    snare(bus, t, v = .14) { nz(bus, t, .12, v, 1800, 'bandpass'); const g = env(bus, t, .002, .08, v * .6); osc('triangle', 190, t, t + .1, g); },
    block(bus, t, v = .14, f = 1100) { const g = env(bus, t, .001, .06, v); osc('sine', f, t, t + .08, g); },
    gong(bus, t, v = .14) { [98, 141, 196, 263, 331].forEach((f, i) => { const g = env(bus, t, .01, 2.6 - i * .3, v / (i + 1)); osc('sine', f, t, t + 3, g); }); nz(bus, t, .6, v * .3, 900, 'bandpass'); },
    chick(bus, ms, t, v = .07) { ms.forEach(m => { const g = env(bus, t, .002, .07, v); osc('square', mf(m), t, t + .1, g); }); },
  };
  function nz(bus, t, d, v, f, type) { const s = ctx.createBufferSource(); s.buffer = nbuf; const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; const g = env(bus, t, .002, d, v); s.connect(fl); fl.connect(g); s.start(t, Math.random() * .5); s.stop(t + d + .05); }
  // seeded melody maker: returns per-bar arrays of [step, midi, lenSteps]
  function melody(seed, bars, chords, scale, rhythms) {
    const R = SLOT.seeded(seed), out = [];
    for (let b = 0; b < bars; b++) {
      const ch = chords[b % chords.length], rh = rhythms[Math.floor(R() * rhythms.length)], notes = [];
      let idx = scale.indexOf(ch[1 + Math.floor(R() * 2)]); if (idx < 0) idx = Math.floor(scale.length / 2);
      rh.forEach(([st, len], k) => {
        if (k > 0) { if (st % 8 === 0) { const ct = ch[Math.floor(R() * ch.length)]; const j = scale.indexOf(ct); if (j >= 0) idx = j; } else idx = Math.max(0, Math.min(scale.length - 1, idx + [-2, -1, -1, 1, 1, 2][Math.floor(R() * 6)])); }
        notes.push([st, scale[idx], len]);
      });
      out.push(notes);
    }
    return out;
  }
  const SONGS = (() => {
    // --- Western (bison) ---
    const wCh = [[57, 69, 72, 76], [57, 69, 72, 76], [55, 67, 71, 74], [55, 67, 71, 74], [53, 65, 69, 72], [53, 65, 69, 72], [52, 64, 68, 71], [52, 64, 68, 71]];
    const wSc = [64, 67, 69, 72, 74, 76, 79, 81, 84];
    const wR = [[[0, 3], [4, 2], [6, 2], [8, 4], [12, 4]], [[0, 2], [2, 2], [4, 4], [10, 2], [12, 4]], [[0, 6], [6, 2], [8, 8]], [[0, 2], [3, 1], [4, 2], [8, 2], [11, 1], [12, 4]]];
    const wM = melody(11, 8, wCh, wSc, wR);
    const western = (fast) => ({
      bpm: fast ? 138 : 108, bar(bus, b, t, s) {
        const ch = wCh[b % 8], root = ch[0] - 12;
        [[0, root], [6, root + 7], [8, root], [14, root + 7]].forEach(([st, m]) => I.bass(bus, m, t + st * s, s * 1.8));
        [4, 12].forEach(st => I.chick(bus, ch.slice(1), t + st * s, .05));
        [0, 3, 4, 8, 11, 12].forEach(st => I.hat(bus, t + st * s, st % 4 === 0 ? .07 : .04));
        if (fast) { [0, 8].forEach(st => I.kick(bus, t + st * s, .4)); [4, 12].forEach(st => I.snare(bus, t + st * s, .1)); }
        if (b % 8 !== 7 || fast) wM[b % 8].forEach(([st, m, l]) => (fast ? I.pluck : (b % 16 < 8 ? I.pluck : I.whistle))(bus, m + (fast ? 12 : 0), t + st * s, l * s * .95, fast ? .16 : .2));
      }
    });
    // --- Oriental (dragon) ---
    const oCh = [[50, 62, 66, 69], [50, 62, 66, 69], [47, 59, 62, 66], [47, 59, 62, 66], [43, 55, 59, 62], [43, 55, 59, 62], [45, 57, 61, 64], [45, 57, 62, 66]];
    const oSc = [62, 64, 66, 69, 71, 74, 76, 78, 81];
    const oR = [[[0, 4], [4, 2], [6, 2], [8, 6], [14, 2]], [[0, 2], [2, 2], [4, 2], [6, 2], [8, 8]], [[0, 6], [6, 1], [7, 1], [8, 4], [12, 4]], [[0, 3], [3, 3], [6, 2], [8, 3], [11, 3], [14, 2]]];
    const oM = melody(23, 8, oCh, oSc, oR);
    const oriental = (fast) => ({
      bpm: fast ? 118 : 90, bar(bus, b, t, s) {
        const ch = oCh[b % 8];
        I.bass(bus, ch[0] - 12, t, s * 7); I.bass(bus, ch[0] - 5, t + 8 * s, s * 7, .25);
        I.taiko(bus, t); I.taiko(bus, t + 10 * s, .35);
        if (fast) { [6, 12, 14].forEach(st => I.taiko(bus, t + st * s, .3)); [2, 6, 10, 14].forEach(st => I.hat(bus, t + st * s, .05)); }
        [4, 12].forEach(st => I.block(bus, t + st * s, .12, 1250)); I.block(bus, t + 14 * s, .07, 900);
        if (b % (fast ? 2 : 4) === 0) I.gong(bus, t, fast ? .12 : .1);
        if (b % 8 === 0) I.pad(bus, [ch[1], ch[2], ch[3]], t, s * 16 * 2, .025);
        oM[b % 8].forEach(([st, m, l]) => {
          I.zheng(bus, m + (fast ? 12 : 0), t + st * s, l * s, .26);
          if (l >= 6) for (let k = 1; k < 4; k++) I.zheng(bus, m + (fast ? 12 : 0), t + (st + l - 2) * s + k * s * .33, s * .4, .08);
        });
      }
    });
    // --- Swing jazz (tycoon) ---
    const jCh = [[53, 57, 60, 62, 65], [50, 54, 57, 60, 62], [55, 58, 62, 65, 67], [48, 52, 55, 58, 60], [53, 57, 60, 64, 65], [50, 54, 57, 60, 62], [55, 58, 62, 65, 67], [48, 52, 55, 58, 64]];
    const jSc = [65, 67, 69, 70, 72, 74, 76, 77, 79, 81];
    const jR = [[[0, 2], [2, 2], [4, 2], [6, 2], [8, 4], [12, 2], [14, 2]], [[0, 3], [3, 1], [4, 4], [10, 2], [12, 4]], [[0, 2], [2, 2], [4, 2], [6, 6], [14, 2]], [[2, 2], [4, 2], [6, 2], [8, 2], [10, 2], [12, 4]]];
    const jM = melody(37, 8, jCh, jSc, jR);
    const sw = (st, s) => (st % 4 === 2 ? st + .55 : st) * s; // swing offbeats
    const jazz = (fast) => ({
      bpm: fast ? 168 : 128, bar(bus, b, t, s) {
        const ch = jCh[b % 8], nx = jCh[(b + 1) % 8], r = ch[0] - 12;
        if (fast) { [0, 8].forEach(st => I.bass(bus, r, t + st * s, s * 3)); [4, 12].forEach(st => ch.slice(1, 4).forEach(m => I.piano(bus, m, t + st * s, s * 2, .08))); [0, 4, 8, 12].forEach(st => I.kick(bus, t + st * s, .2)); }
        else { [r, r + 4, r + 7, nx[0] - 12 + (nx[0] > ch[0] ? -1 : 1)].forEach((m, k) => I.bass(bus, m, t + k * 4 * s, s * 3.6)); [4, 12].forEach(st => ch.slice(1, 4).forEach(m => I.piano(bus, m, t + sw(st, s), s * 1.2, .07))); }
        [0, 6, 8, 14].forEach(st => I.hat(bus, t + sw(st, s), st % 8 === 0 ? .05 : .035));
        [4, 12].forEach(st => I.hat(bus, t + st * s, .06));
        jM[b % 8].forEach(([st, m, l]) => I.piano(bus, m + (fast ? 12 : 0), t + sw(st, s), l * s, fast ? .14 : .17));
      }
    });
    return { bison: western(false), bisonFree: western(true), dragon: oriental(false), dragonFree: oriental(true), tycoon: jazz(false), tycoonFree: jazz(true) };
  })();
  let gid = 'bison', rollN = 0;
  function bell(f, t, d, v) {
    const c = ctx.createOscillator(), m = ctx.createOscillator(), mg = ctx.createGain(), g = ctx.createGain();
    c.frequency.value = f; m.frequency.value = f * 3.5; mg.gain.setValueAtTime(f * 1.5, t); mg.gain.exponentialRampToValueAtTime(1, t + d);
    m.connect(mg); mg.connect(c.frequency); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .005); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    c.connect(g); g.connect(master); c.start(t); m.start(t); c.stop(t + d + .05); m.stop(t + d + .05);
  }
  function brass(fs, t, d, v, type = 'sawtooth', lp = 1800) {
    fs.forEach(f => [-6, 6].forEach(dt => {
      const o = ctx.createOscillator(), g = ctx.createGain(), fl = ctx.createBiquadFilter(); o.type = type; o.frequency.value = f; o.detune.value = dt;
      fl.type = 'lowpass'; fl.frequency.setValueAtTime(lp * .35, t); fl.frequency.exponentialRampToValueAtTime(lp, t + .05);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .025); g.gain.setValueAtTime(v, t + d * .7); g.gain.exponentialRampToValueAtTime(0.0001, t + d + .08);
      o.connect(fl); fl.connect(g); g.connect(master); o.start(t); o.stop(t + d + .12);
    }));
  }
  function suona(f, t, d, v) {
    const o = ctx.createOscillator(), g = ctx.createGain(), fl = ctx.createBiquadFilter(), l = ctx.createOscillator(), lg = ctx.createGain();
    o.type = 'sawtooth'; o.frequency.value = f; l.frequency.value = 6; lg.gain.value = f * .012; l.connect(lg); lg.connect(o.frequency);
    fl.type = 'bandpass'; fl.frequency.value = f * 2.2; fl.Q.value = 1.2;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .03); g.gain.setValueAtTime(v, t + d * .8); g.gain.exponentialRampToValueAtTime(0.0001, t + d + .1);
    o.connect(fl); fl.connect(g); g.connect(master); o.start(t); l.start(t); o.stop(t + d + .15); l.stop(t + d + .15);
  }
  function gongHit(t, v) { [110, 157, 243, 331].forEach((f, i) => tone(f, t, 2 - i * .3, 'sine', v / (i + 1))); noise(t, .5, v * .6, 800, 'bandpass', 1.5); }
  const PENTA = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760, 2093];
  return {
    init,
    get muted() { return muted; },
    toggle() { muted = !muted; localStorage.setItem('gs_mute', muted ? '1' : '0'); if (master) master.gain.value = muted ? 0 : .7; return muted; },
    click() { if (!ok()) return; tone(1400, now(), .05, 'square', .06); },
    reelStop(i) { if (!ok()) return; const t = now(); tone(120, t, .2, 'sine', .75, 38); noise(t, .07, .35, 500, 'lowpass'); noise(t, .02, .2, 4000, 'highpass'); tone(70 + i * 5, t, .12, 'triangle', .25, 45); },
    spinStart() {
      if (!ok()) return; const t = now(); noise(t, .35, .25, 400, 'bandpass', 2, 2600);
      clearInterval(spinTimer); spinTimer = setInterval(() => { if (!ok()) return; noise(now(), .025, .07, 3800, 'highpass'); }, 62);
    },
    spinEnd() { clearInterval(spinTimer); spinTimer = null; },
    setGame(id) { gid = id; },
    scatter(k) {
      if (!ok()) return; const t = now(), j = Math.min(k, 4);
      if (gid === 'dragon') { // gong landing, grows richer
        const f = [261.6, 392, 523.3, 659.3, 784][j], d = [.6, 1, 1.6, 2, 2.4][j];
        [1, 1.44, 2.02, 2.69].forEach((m, i) => tone(f * m, t, d - i * .1, 'sine', .3 / (i + 1)));
        noise(t, .25, .25, 900, 'bandpass', 2); tone(f / 2, t, d, 'sine', .25);
      } else if (gid === 'tycoon') { // dice clack + rising note
        for (let i = 0; i < 3; i++) noise(t + i * .055 * (1 + i * .3), .03, .45 - i * .1, 1200, 'bandpass', 5);
        const f = [587.3, 698.5, 880, 1046.5, 1318.5][j]; tone(f, t + .05, .5, 'triangle', .28); tone(f * 2, t + .05, .25, 'sine', .08);
      } else { // gold coin bell
        const f = [659.3, 830.6, 987.8, 1318.5, 1661][j]; bell(f, t, 1.1, .3); bell(f * 1.5, t + .08, .7, .1); tone(f / 4, t, .5, 'sine', .2);
      }
    },    antic() { // returns stopper
      if (!ok()) return () => { };
      const t = now(); const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), fl = ctx.createBiquadFilter();
      o.type = 'sawtooth'; o2.type = 'square'; o.frequency.setValueAtTime(180, t); o.frequency.exponentialRampToValueAtTime(820, t + 2);
      o2.frequency.setValueAtTime(181.5, t); o2.frequency.exponentialRampToValueAtTime(826, t + 2);
      fl.type = 'bandpass'; fl.frequency.setValueAtTime(600, t); fl.frequency.exponentialRampToValueAtTime(2600, t + 2); fl.Q.value = 3;
      const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 9; lg.gain.value = .06; lfo.connect(lg); lg.connect(g.gain);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(.12, t + .2);
      o.connect(fl); o2.connect(fl); fl.connect(g); g.connect(master); o.start(t); o2.start(t); lfo.start(t);
      return () => { const e = now(); g.gain.cancelScheduledValues(e); g.gain.setValueAtTime(g.gain.value || .1, e); g.gain.exponentialRampToValueAtTime(0.0001, e + .15); o.stop(e + .2); o2.stop(e + .2); lfo.stop(e + .2); };
    },
    win(level) {
      if (!ok()) return; const t = now();
      if (gid === 'dragon') {
        if (level === 0) [72, 74, 76].forEach((m, i) => I.zheng(master, m, t + i * .08, .3, .3));
        else { [72, 76, 79, 81, 84].forEach((m, i) => I.zheng(master, m, t + i * .05, .4, .3)); tone(420, t + .25, .6, 'sine', .14); tone(630, t + .25, .5, 'sine', .08); }
        if (level >= 2) { [84, 86, 88, 91, 93, 96].forEach((m, i) => I.zheng(master, m, t + .3 + i * .05, .5, .22)); gongHit(t + .3, .16); }
        if (level >= 3) [60, 67, 72, 76].forEach(m => I.pad(master, [m], t + .5, 1.6, .03));
      } else if (gid === 'tycoon') {
        if (level === 0) { bell(1568, t, .35, .16); bell(2093, t + .1, .4, .14); }
        else { for (let i = 0; i < 4; i++) noise(t + i * .05, .03, .3, 2500, 'bandpass', 6); [72, 76, 79, 84].forEach((m, i) => { tone(mf(m), t + .2 + i * .07, .35, 'sine', .22); tone(mf(m) * 4, t + .2 + i * .07, .08, 'sine', .05); }); }
        if (level >= 2) { brass([mf(72), mf(76), mf(79)], t + .5, .5, .05, 'square', 2400); bell(2093, t + .5, .8, .12); }
        if (level >= 3) brass([mf(77), mf(81), mf(84)], t + 1, .8, .05, 'square', 2400);
      } else {
        if (level === 0) [69, 73, 76].forEach((m, i) => { I.pluck(master, m, t + i * .07, .2, .16); noise(t + i * .07, .02, .15, 3000, 'highpass'); });
        else { [57, 64, 69, 73, 76].forEach((m, i) => I.pluck(master, m, t + i * .06, .5, .16)); noise(t + .02, .06, .4, 300, 'bandpass', 3); noise(t + .2, .06, .4, 260, 'bandpass', 3); }
        if (level >= 2) brass([mf(62), mf(66), mf(69)], t + .35, .6, .05);
        if (level >= 3) brass([mf(69), mf(73), mf(76), mf(81)], t + .9, .9, .05);
      }
    },
    rollTick(p) { // p: 0..1 progress
      if (!ok()) return; const t = now();
      const f = PENTA[Math.min(PENTA.length - 1, (p * 8 | 0) + (rollN++ % 3))];
      if (gid === 'dragon') { tone(600 + 600 * p, t, .03, 'triangle', .12); tone(f, t, .09, 'sine', .07); if (Math.random() < .5) noise(t, .04, .08, 5000, 'highpass'); }
      else if (gid === 'tycoon') { noise(t, .02, .16, 3000, 'highpass'); tone(f, t, .08, 'sine', .07); }
      else { tone(1200 + 400 * p, t, .03, 'square', .04); tone(f, t, .08, 'triangle', .08); }
    },
    tierUp(k) {
      if (!ok()) return; const t = now();
      if (gid === 'dragon') { [0, .12, .24].forEach(d => tone(120, t + d, .35, 'sine', .55, 65)); [72, 74, 76, 79, 81, 84].forEach((m, i) => I.zheng(master, m + 12, t + .3 + i * .05, .4, .25)); gongHit(t + .3, .2); }
      else if (gid === 'tycoon') { [84, 88, 91].forEach((m, i) => bell(mf(m), t + i * .14, .8, .2)); for (let i = 0; i < 8; i++) noise(t + i * .035, .03, .3, 2500 + Math.random() * 1500, 'bandpass', 4); }
      else { tone(440 + k * 110, t, .4, 'sawtooth', .1, 880 + k * 220); noise(t + .35, .1, .4, 2000, 'highpass', 1, 6000); tone(80, t, .5, 'sine', .6, 40); }
      noise(t, .5, .2, 400, 'bandpass', 1.5, 5000);
    },
    ding() { if (!ok()) return; const t = now(); bell(1046.5, t, 1.2, .25); bell(2093, t + .02, .8, .1); },
    sweep(up = true) { if (!ok()) return; const t = now(); noise(t, 1.1, .35, up ? 300 : 5000, 'bandpass', 1.2, up ? 6000 : 250); tone(up ? 120 : 600, t, 1, 'sawtooth', .07, up ? 900 : 90); tone(55, t + .8, .9, 'sine', .5, 35); },    tick() { if (!ok()) return; tone(1800 + Math.random() * 600, now(), .035, 'square', .035); },
    coin() { if (!ok()) return; const t = now(); tone(2600 + Math.random() * 400, t, .12, 'sine', .07); tone(3600 + Math.random() * 500, t + .03, .1, 'sine', .05); },
    fanfare() {
      if (!ok()) return () => { };
      let alive = true, k = 0;
      const seqs = {
        bison: { ms: 1900, play(t, k) { const ph = k % 2 ? [64, 68, 71, 76] : [62, 66, 69, 74]; ph.forEach((m, i) => brass([mf(m), mf(m - 12)], t + i * .12, i === 3 ? .7 : .14, .045)); [0, .45, .9, 1.35].forEach(d => { tone(60, t + d, .25, 'sine', .45, 40); noise(t + d + .22, .05, .15, 7000, 'highpass'); }); } },
        dragon: { ms: 2000, play(t, k) { gongHit(t, .18); const ph = k % 2 ? [79, 81, 84, 86, 88] : [67, 69, 72, 74, 76]; ph.forEach((m, i) => suona(mf(m), t + .2 + i * .14, i === 4 ? .7 : .16, .07)); [0, .5, 1, 1.5].forEach(d => tone(120, t + d, .3, 'sine', .45, 65)); [.25, .75, 1.25, 1.75].forEach(d => tone(700, t + d, .04, 'triangle', .12)); } },
        tycoon: { ms: 1800, play(t, k) { const ph = k % 2 ? [65, 69, 72, 75, 77] : [60, 64, 67, 70, 72]; ph.forEach((m, i) => brass([mf(m), mf(m + 4)], t + i * .11, i === 4 ? .6 : .1, .035, 'square', 2400)); [0, .45, .9, 1.35].forEach((d, i) => { tone(70, t + d, .2, 'sine', .4, 45); if (i % 2) noise(t + d, .1, .18, 1800, 'bandpass'); }); } },
      };
      const S = seqs[gid] || seqs.bison;
      const loop = () => { if (!alive || !ok()) return; S.play(now() + .02, k++); setTimeout(loop, S.ms); };
      loop(); return () => { alive = false; };
    },    feature() {
      if (!ok()) return; const t = now(); tone(300, t, .9, 'sawtooth', .08, 1600); noise(t, .9, .2, 500, 'bandpass', 2, 5000);
      [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, t + .8 + i * .06, 1.4, 'triangle', .16));
      [262, 392, 523].forEach(f => tone(f, t + .8, 1.6, 'sawtooth', .05));
    },
    whoosh() { if (!ok()) return; noise(now(), .45, .3, 300, 'bandpass', 1.5, 4000); },
    pop() { if (!ok()) return; const t = now(); noise(t, .12, .6, 1200, 'bandpass', .8); tone(120, t, .1, 'sine', .3, 50); },
    chime() { if (!ok()) return; const t = now();[1568, 2093, 2637].forEach((f, i) => tone(f, t + i * .08, .7, 'sine', .14)); },
    dice() { if (!ok()) return; const t = now(); for (let i = 0; i < 9; i++) noise(t + i * .07 + Math.random() * .04, .04, .35, 2500 + Math.random() * 2000, 'bandpass', 4); },
    step() { if (!ok()) return; const t = now(); tone(880, t, .07, 'triangle', .2); tone(1320, t, .05, 'sine', .06); },
    badge() { if (!ok()) return; const t = now(); tone(660, t, .15, 'square', .08, 1320); tone(1760, t + .05, .25, 'sine', .1); },
    hooves(ms) { if (!ok()) return; const t0 = now(), T = ms / 1000; noise(t0, T, .22, 140, 'lowpass', 1, 260); for (let t = 0; t < T - .15; t += .055 + Math.random() * .05) { const v = .12 + .3 * Math.sin(Math.PI * Math.min(1, t / T * 1.1)); tone(70 + Math.random() * 45, t0 + t, .11, 'sine', v, 34); if (Math.random() < .5) noise(t0 + t, .05, v * .4, 500, 'lowpass'); } },
    thud() { if (!ok()) return; const t = now(); tone(90, t, .5, 'sine', .6, 30); noise(t, .3, .3, 200, 'lowpass'); },
    // ---- background music ----
    get musicOn() { return musicOn; },
    suspend(on) { if (!ctx) return; if (on) ctx.suspend(); else ctx.resume(); },
    toggleMusic() { musicOn = !musicOn; localStorage.setItem('gs_music', musicOn ? '1' : '0'); if (!musicOn) this.music(null); else if (curSong) { const s = curSong; curSong = null; this.music(s); } return musicOn; },
    duck(on) { if (bgm) bgm.gain.setTargetAtTime(on ? .03 : baseVol, ctx.currentTime, .25); },
    say(text, pitch = .6, rate = .9) { if (muted || !window.speechSynthesis) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.pitch = pitch; u.rate = rate; u.volume = 1; const v = speechSynthesis.getVoices().find(v => /en-US/i.test(v.lang) && /male|david|guy|mark/i.test(v.name)) || speechSynthesis.getVoices().find(v => /^en/i.test(v.lang)); if (v) u.voice = v; speechSynthesis.speak(u); } catch (e) { } },
    music(name) {
      if (!ctx) return;
      if (name === curSong && songTimer) return;
      clearInterval(songTimer); songTimer = null;
      if (bgm) { const old = bgm; old.gain.setTargetAtTime(0.0001, ctx.currentTime, .15); setTimeout(() => old.disconnect(), 800); bgm = null; }
      curSong = name; if (!name || !musicOn) return;
      baseVol = /Free$/.test(name) ? .24 : .06; bgm = ctx.createGain(); bgm.gain.value = baseVol; bgm.connect(master);
      const song = SONGS[name]; let bar = 0, nextT = ctx.currentTime + .15; const myBgm = bgm;
      songTimer = setInterval(() => {
        if (ctx.state !== 'running') return;
        while (nextT < ctx.currentTime + .35) { song.bar(myBgm, bar, nextT, 60 / song.bpm / 4); nextT += 16 * 60 / song.bpm / 4; bar++; }
      }, 60);
    },
  };
})();

// ---------------- FX particles ----------------
const FX = (() => {
  const cv = $('#fx'), cx = cv.getContext('2d'); let parts = [], fountain = null, last = 0, fTop = false;
  const frames = [];
  for (let i = 0; i < 12; i++) {
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
    const sx = Math.max(.08, Math.abs(Math.cos(i / 12 * Math.PI)));
    x.translate(32, 32); x.scale(sx, 1);
    const g = x.createRadialGradient(-8, -10, 2, 0, 0, 30); g.addColorStop(0, '#fffbe0'); g.addColorStop(.35, '#ffd34a'); g.addColorStop(.8, '#c07a10'); g.addColorStop(1, '#6a3a00');
    x.fillStyle = g; x.beginPath(); x.arc(0, 0, 29, 0, 7); x.fill();
    x.strokeStyle = '#fff2a8'; x.lineWidth = 2.5; x.beginPath(); x.arc(0, 0, 22, 0, 7); x.stroke();
    x.fillStyle = 'rgba(120,60,0,.75)'; x.font = 'bold 30px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('$', 0, 2);
    frames.push(c);
  }
  function resize(w, h) { cv.width = w; cv.height = h; cv.style.width = w + 'px'; cv.style.height = h + 'px'; }
  function coin(x, y, vx, vy, s = 1) { parts.push({ k: 'c', x, y, vx, vy, f: Math.random() * 12, fs: 10 + Math.random() * 14, s: s * (.6 + Math.random() * .7), life: 4 }); }
  function burst(x, y, n = 40, pow = 900) { for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 2.2; const v = pow * (.4 + Math.random() * .8); coin(x, y, Math.cos(a) * v, Math.sin(a) * v); } }
  function sparkle(x, y, n = 20, col = '255,230,120') { for (let i = 0; i < n; i++) { const a = Math.random() * 7, v = 100 + Math.random() * 400; parts.push({ k: 's', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: .5 + Math.random() * .6, col, r: 2 + Math.random() * 4 }); } }
  function confetti(x, y, n = 60, cols = ['#ff3b3b', '#ffd23b', '#3bff7a', '#3bb4ff', '#ff3bd8']) { for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 2.6, v = 500 + Math.random() * 700; parts.push({ k: 'p', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 3, col: cols[i % cols.length], rot: Math.random() * 7, vr: (Math.random() - .5) * 20, w: 10 + Math.random() * 10 }); } }
  function setFountain(rate, top) { fountain = rate; fTop = !!top; }
  function loop(t) {
    const dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
    if (fountain) { const W = cv.width, H = cv.height; for (let i = 0; i < fountain * dt; i++) { if (!fTop && Math.random() < .5) coin(W * (.15 + Math.random() * .7), H + 30, (Math.random() - .5) * 500, -(900 + Math.random() * 700), 1.2); else coin(Math.random() * W, -40, (Math.random() - .5) * 120, 100 + Math.random() * 200, 1); } }
    if (parts.length || fountain) {
      cx.clearRect(0, 0, cv.width, cv.height);
      for (const p of parts) {
        p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.k === 'c') { p.vy += 1500 * dt; p.f += p.fs * dt; const fr = frames[Math.floor(p.f) % 12]; const s = 58 * p.s; cx.drawImage(fr, p.x - s / 2, p.y - s / 2, s, s); }
        else if (p.k === 's') { p.vx *= .94; p.vy *= .94; cx.globalCompositeOperation = 'lighter'; cx.fillStyle = `rgba(${p.col},${Math.max(0, p.life)})`; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 7); cx.fill(); cx.globalCompositeOperation = 'source-over'; }
        else { p.vy += 900 * dt; p.vx *= .98; p.rot += p.vr * dt; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.fillStyle = p.col; cx.fillRect(-p.w / 2, -p.w / 4, p.w, p.w / 2 * Math.abs(Math.cos(p.rot * 2))); cx.restore(); }
      }
      parts = parts.filter(p => p.life > 0 && p.y < cv.height + 100);
      if (!parts.length && !fountain) cx.clearRect(0, 0, cv.width, cv.height);
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  return { resize, burst, sparkle, confetti, setFountain, coin };
})();

// ---------------- layout / scaling ----------------
const stage = $('#stage');
let SW = 1600, SH = 900, portrait = false;
function fit() {
  const W = innerWidth, H = innerHeight; portrait = H > W * 1.05;
  if (portrait) { SW = 900; SH = Math.max(1350, Math.min(2050, 900 * H / W)); }
  else { SW = 1600; SH = Math.max(760, Math.min(1150, 1600 * H / W)); }
  const s = Math.min(W / SW, H / SH);
  stage.style.width = SW + 'px'; stage.style.height = SH + 'px';
  stage.style.transform = `translate(${(W - SW * s) / 2}px,${(H - SH * s) / 2}px) scale(${s})`;
  document.body.classList.toggle('portrait', portrait);
  FX.resize(SW, SH);
  layoutLobby(); if (G.g) layoutGame();
}
const px = (el, l, t, w, h) => { const s = el.style; if (l != null) s.left = l + 'px'; if (t != null) s.top = t + 'px'; if (w != null) s.width = w + 'px'; if (h != null) s.height = h + 'px'; };

// ---------------- LOBBY ----------------
function buildLobby() {
  const lb = $('#lobbyBg');
  if (ASSETS.lobby) lb.style.backgroundImage = bgUrl('lobby');
  else {
    lb.classList.add('bg-velvet');
    const cols = ['#ffcc55', '#ff5577', '#ffaa33', '#fff0aa'];
    for (let i = 0; i < 26; i++) { const b = document.createElement('div'); b.className = 'bokeh'; const s = 20 + Math.random() * 90; b.style.cssText = `width:${s}px;height:${s}px;left:${Math.random() * 100}%;top:${Math.random() * 100}%;background:${cols[i % 4]};animation-delay:${-Math.random() * 9}s`; lb.appendChild(b); }
  }
  const old = $('#lobbyLogo'); const nl = logoEl('lobby_logo', 'GRAND SLOTS', '그랜드 슬롯 카지노', 'lobbyLogo'); nl.id = 'lobbyLogo'; old.replaceWith(nl);
  const cards = $('#cards'); cards.innerHTML = '';
  const info = {
    bison: { hero: 'a_bison', bg: 'a_bg', logo: 'a_logo', desc: '5×4 · 1024 WAYS · 프리게임 와일드 ×2·×3 곱하기' },
    dragon: { hero: 'b_dragon', bg: 'd_bg', logo: 'b_logo', desc: '243 WAYS · 다섯 용 중 선택 · 홍바오 보너스' },
    tycoon: { hero: 'c_tower', bg: 'c_bg', logo: 'c_logo', desc: '20 LINES · 주사위 보드 보너스 · 확장 와일드' },
  };
  for (const id of ['bison', 'dragon', 'tycoon']) {
    const g = GAMES[id], f = info[id];
    const c = document.createElement('div'); c.className = 'card'; c.style.backgroundImage = bgUrl(f.bg);
    c.innerHTML = `<div class="shade"></div><div class="shine"></div><img class="hero" src="${ASSETS[f.hero]}"><div class="name">${g.ko}</div><div class="desc">${f.desc}</div>`;
    const lg = logoEl(f.logo, g.title, '', id === 'tycoon' ? 'tl tycoon' : 'tl'); lg.classList.add('logo'); c.appendChild(lg);
    c.onclick = () => { AU.click(); openGame(id); };
    cards.appendChild(c);
  }
}
function layoutLobby() {
  const lg = $('#lobbyLogo'), cards = $('#cards'), hint = $('#lobbyHint');
  if (portrait) {
    if (lg.tagName === 'IMG') { lg.style.width = '700px'; lg.style.top = '70px'; } else { lg.style.top = '90px'; lg.style.fontSize = '78px'; }
    cards.style.flexDirection = 'column'; cards.style.gap = '26px'; px(cards, 0, 340, SW, SH - 450);
    hint.style.top = (SH - 90) + 'px'; hint.style.fontSize = '18px';
    $('#lobbyBal').style.top = '250px'; $('#lobbyBal').style.right = '40px';
  } else {
    if (lg.tagName === 'IMG') { lg.style.width = '560px'; lg.style.top = '14px'; } else { lg.style.top = '26px'; lg.style.fontSize = '80px'; }
    cards.style.flexDirection = 'row'; cards.style.gap = '34px'; px(cards, 0, 190, SW, SH - 270);
    hint.style.top = (SH - 62) + 'px'; hint.style.fontSize = '22px';
    $('#lobbyBal').style.top = '24px'; $('#lobbyBal').style.right = '70px';
  }
}
function showLobby() {
  $('#game').classList.add('hidden'); $('#lobby').classList.remove('hidden');
  $('#lobbyBalV').textContent = fmt$(store.bal);
  $('#backdrop').style.backgroundImage = ASSETS.lobby ? bgUrl('lobby') : 'none';
  if (G.fs) { G.fs = null; $('#game').classList.remove('fever'); setDragonWild(null); } G.hold = G.waiting = false;
  G.g = null; stopCycle(); AU.music(null);
}

// ---------------- GAME STATE ----------------
const G = { g: null, reels: [], busy: false, spinning: false, auto: false, fs: null, cur: null, hl: null, glow: null, badges: null, override: null, expandShow: null, anticCol: -1, lineShow: null, cycleTok: 0 };
const CH = 200; let CWW = 200;
const rc = $('#reels'), RX = rc.getContext('2d');

function openGame(id) {
  const g = GAMES[id]; G.g = g;
  const b = store.getBet(id); G.di = b.d; G.mi = b.m;
  $('#lobby').classList.add('hidden'); const gm = $('#game'); gm.classList.remove('hidden');
  gm.className = 'screen theme-' + id;
  const bgs = { bison: ['a_bg', 'a_bg'], dragon: ['d_bg', 'd_bg'], tycoon: ['c_bg', 'c_bgnight'] }[id]; AU.setGame(id);
  $('#gameBg').style.backgroundImage = bgUrl(bgs[0]); $('#gameBg2').style.backgroundImage = bgUrl(bgs[1]);
  $('#gameBg2').style.opacity = 0; $('#gameBg2').style.filter = id === 'bison' ? 'saturate(1.8) brightness(1.25) sepia(.25) hue-rotate(-12deg) contrast(1.1)' : '';
  $('#backdrop').style.backgroundImage = bgUrl(bgs[0]);
  const old = $('#gameLogo'); const nl = logoEl({ bison: 'a_logo', dragon: 'b_logo', tycoon: 'c_logo' }[id], g.title, '', id === 'tycoon' ? 'tycoon' : ''); nl.id = 'gameLogo'; old.replaceWith(nl);
  G.reels = g.strips.map((st, c) => ({ strip: st, pos: -Math.floor(Math.random() * st.length), phase: 'stopped', vel: 0 }));
  G.hl = G.glow = G.badges = G.override = null; G.expandShow = null; G.lineShow = null; G.anticCol = -1; G.fs = null; G.auto = false; G.hold = G.waiting = false; setDragonWild(null); $('#bAuto').innerHTML = 'AUTO<small>자동</small>';
  $('#bAuto').classList.remove('on'); $('#fsMeter').classList.add('hidden');
  if (G.mi >= MULTS().length) G.mi = 0;
  buildBetButtons(); updateMeters(); setWin(0); msg(idleMsg()); AU.music(id);
  setSpinBtn();
  layoutGame(); resumeFS(g);
}
function idleMsg() { return { bison: '들소 떼를 깨워라! 금화 3개 = 프리게임', dragon: '금색 징 3개 = 다섯 용의 선택!', tycoon: '주사위 3개 = 보드 보너스!' }[G.g.id]; }

function layoutGame() {
  const g = G.g; if (!g) return;
  const logo = $('#gameLogo'), box = $('#reelBox'), msgE = $('#msg'), bar = $('#bar'), pl = $('#panelL'), pr = $('#panelR');
  const fev = !!G.fs, ft = fsTopEl();
  let cw, chh, top, availH, availW;
  pl.classList.add('strip'); pr.classList.add('strip'); $('#fsMeter').classList.add('hidden');
  if (!portrait) {
    const barH = SH < 860 ? 96 : 108, barTop = SH - barH; px(bar, 0, barTop, SW, barH); bar.style.flexWrap = 'nowrap';
    const stripH = 94, stripTop = barTop - stripH - 6;
    pl.style.flexDirection = pr.style.flexDirection = 'row';
    px(pl, 14, stripTop, 860, stripH); px(pr, 886, stripTop, SW - 900, stripH);
    const msgTop = stripTop - 44; px(msgE, 0, msgTop, SW, 42);
    top = 62; availH = msgTop - 16 - top; availW = SW - 70;
    chh = availH / g.rows; cw = Math.min(availW / g.cols, chh * 1.75);
    if (logo.tagName === 'IMG') { logo.style.height = '74px'; logo.style.width = 'auto'; logo.style.top = '2px'; }
    else { logo.style.top = '8px'; logo.style.fontSize = '46px'; }
  } else {
    const barH = 250, barTop = SH - barH; px(bar, 0, barTop, SW, barH); bar.style.flexWrap = 'wrap';
    const winTop = barTop - 112; px(pr, 16, winTop, SW - 32, 104);
    const metTop = winTop - 96; px(pl, 16, metTop, SW - 32, 88);
    pl.style.flexDirection = 'row'; pr.style.flexDirection = 'row';
    const msgTop = metTop - 50; px(msgE, 0, msgTop, SW, 44);
    top = 150; availH = msgTop - 20 - top; availW = SW - 44;
    cw = availW / g.cols; chh = Math.min(availH / g.rows, cw * 1.12);
    if (logo.tagName === 'IMG') { logo.style.height = '130px'; logo.style.width = 'auto'; logo.style.top = '10px'; }
    else { logo.style.top = '40px'; logo.style.fontSize = '64px'; }
  }
  let rTop = top, rH = availH, sideW = 0; const hd = headsEl(), useHd = fev && g.id === 'bison'; hd.style.display = useHd ? 'flex' : 'none';
  if (fev) { // fever: shrink reels so the fever scene shows, big FREE GAMES board on top
    const ftH = Math.round(portrait ? Math.min(190, Math.max(150, availH * .16)) : Math.max(110, availH * .17));
    px(ft, 0, 4, SW, top + ftH - 14); ft.style.setProperty('--k', Math.min(1.4, ftH / 150).toFixed(2));
    rTop = top + ftH; rH = availH - ftH;
    if (useHd) { // 동물 네 칸: 릴이 더 크게 나오는 쪽(오른쪽/아래)을 고름. 폴드 펼친 화면은 오른쪽
      const asp = (cw * g.cols) / (chh * g.rows), side = Math.min(availW - 250, rH * asp), under = Math.min(availW, (rH - 176) * asp);
      const row = portrait && under > side; hd.classList.toggle('row', row); if (row) rH -= 176; else { sideW = 250; availW -= sideW; }
    }
    const k = Math.min(.92, rH / (chh * g.rows), (availW * .9) / (cw * g.cols)); cw *= k; chh *= k;
  }
  cw = Math.floor(cw); chh = Math.floor(chh);
  const w = cw * g.cols, h = chh * g.rows, rx = (SW - sideW - w) / 2, ry = rTop + (rH - h) / 2;
  px(box, rx, ry, w, h);
  if (useHd) { if (hd.classList.contains('row')) px(hd, 16, rTop + rH + 14, SW - 32, 156); else px(hd, Math.min(SW - 238, rx + w + 32), Math.max(rTop, ry - 20), 230, Math.min(rH, h + 40)); }
  [...pl.children, ...pr.children].forEach(m => m.style.flex = '');
  G.cellW = cw; G.cellH = chh; G.reelRect = { x: rx, y: ry, w, h };
  const nw = Math.round(CH * cw / chh); if (nw !== CWW || rc.width !== g.cols * nw || rc.height !== g.rows * CH) { CWW = nw; rc.width = g.cols * CWW; rc.height = g.rows * CH; }
  buildBulbs();
}
function fsTopEl() {
  let e = $('#fsTop'); if (e) return e;
  e = document.createElement('div'); e.id = 'fsTop';
  e.innerHTML = `<div class="t">FREE GAMES</div><div class="row"><div class="n" id="ftN">0 / 0</div><div class="x" id="ftX"></div><div class="tw" id="ftW">$0.00</div></div>`;
  $('#reelBox').parentElement.appendChild(e); return e;
}
const DCOL = { b_dred: ['#ff3030', 'rgba(200,20,20,.55)'], b_dblue: ['#3a8cff', 'rgba(30,90,220,.55)'], b_dgreen: ['#2ee86a', 'rgba(20,160,70,.55)'], b_dpurple: ['#b44cff', 'rgba(120,30,200,.6)'], b_dyellow: ['#ffd23a', 'rgba(220,160,20,.5)'] };
function flash(col = '#fff', ms = 700) { const d = document.createElement('div'); d.className = 'flashFx'; d.style.background = col; d.style.animationDuration = ms + 'ms'; $('#overlay').appendChild(d); setTimeout(() => d.remove(), ms + 50); }
async function setFever(on) {
  AU.sweep(on); flash(on ? '#fff' : '#000', 900); await sleep(260);
  const gm = $('#game'); gm.classList.toggle('fever', on);
  if (on && G.fs && G.fs.choice && DCOL[G.fs.choice.img]) { gm.style.setProperty('--fcol', DCOL[G.fs.choice.img][0]); gm.style.setProperty('--fcolA', DCOL[G.fs.choice.img][1]); }
  if (on && G.g.id === 'dragon' && G.fs && G.fs.choice) $('#gameBg2').style.backgroundImage = dragonFreeBg(G.fs.choice.img);
  $('#gameBg2').style.opacity = on ? 1 : 0;
  layoutGame(); updateMeters();
  if (on) { await sleep(500); const R = G.reelRect; FX.sparkle(R.x, R.y, 40); FX.sparkle(R.x + R.w, R.y, 40); FX.sparkle(R.x, R.y + R.h, 40); FX.sparkle(R.x + R.w, R.y + R.h, 40); }
  await sleep(500);
}function buildBulbs() {
  const b = $('#bulbs'); b.innerHTML = ''; const r = G.reelRect; const W = r.w + 44, H = r.h + 44; const per = 2 * (W + H); const n = Math.round(per / 46);
  for (let i = 0; i < n; i++) {
    let d = i / n * per, x, y;
    if (d < W) { x = d; y = 0; } else if ((d -= W) < H) { x = W; y = d; } else if ((d -= H) < W) { x = W - d; y = H; } else { d -= W; x = 0; y = H - d; }
    const e = document.createElement('i'); e.className = 'bulb'; e.style.left = (x / W * 100) + '%'; e.style.top = (y / H * 100) + '%'; b.appendChild(e);
  }
}

// ---------------- bet / meters ----------------
function cur() { const g = G.g; const d = DENOMS[G.di], m = MULTS()[G.mi]; return { denom: d, mult: m, bet: r2(d * g.base * m), credits: g.base * m }; }
function buildBetButtons() {
  const box = $('#betBtns'); box.innerHTML = ''; const g = G.g;
  MULTS().forEach((m, i) => {
    const b = document.createElement('button'); b.className = 'bet' + (i === G.mi ? ' on' : '');
    b.innerHTML = `<b>${fmtC(g.base * m)}</b><small>${fmt$(DENOMS[G.di] * g.base * m)}</small>`;
    b.onclick = () => { if (G.busy || G.fs) return; AU.click(); G.mi = i; store.setBet(g.id, { d: G.di, m: G.mi }); buildBetButtons(); updateMeters(); };
    box.appendChild(b);
  });
  $('#denomV').textContent = fmtDen(DENOMS[G.di]);
}
function updateMeters() {
  const c = G.fs ? G.fs.cur : cur();
  $('#mCredit').textContent = fmt$(store.bal); $('#mCreditC').textContent = fmtC(store.bal / c.denom) + ' CREDITS';
  $('#mBet').textContent = fmt$(c.bet); $('#mBetC').textContent = fmtC(c.credits) + ' CR × ' + fmtDen(c.denom);
  if (G.fs && $('#ftN')) { $('#ftN').textContent = `${G.fs.done} / ${G.fs.done + G.fs.left}`; $('#ftX').textContent = $('#mFSsub').textContent; $('#ftW').textContent = 'TOTAL ' + fmt$(G.fs.total); }
  if (G.fs) { $('#mFS').textContent = `${G.fs.done} / ${G.fs.done + G.fs.left}`; }
}
let winShown = 0;
function setWin(v) { winShown = v; $('#mWin').textContent = fmt$(v); }
function msg(t, flash) { const m = $('#msg'); m.textContent = t; if (flash) { m.classList.remove('flash'); void m.offsetWidth; m.classList.add('flash'); } }
function toast(t, ms = 1600) { const e = $('#toast'); e.innerHTML = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), ms); }
function setSpinBtn() {
  const b = $('#bSpin'), t = $('#spinTxt'); b.classList.toggle('stop', G.spinning); b.classList.toggle('free', !!G.fs && !G.spinning);
  t.textContent = G.spinning ? 'STOP' : G.waiting ? '계속' : G.fs ? 'FREE' : 'SPIN';
}

// ---------------- reel render loop ----------------
let V = 28; const TB = 260; let DB = V * TB / 1000 / 4.7;
const easeOutBack = (u) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
let lastT = 0;
function frame(now) {
  const dt = Math.min(.05, (now - lastT) / 1000 || 0); lastT = now;
  if (G.g && !$('#game').classList.contains('hidden')) { updateReels(now, dt); drawReels(now); }
  requestAnimationFrame(frame);
}
function updateReels(now, dt) {
  G.reels.forEach((rl, c) => {
    if (rl.phase === 'spin') {
      const t = now - rl.t0;
      if (t < 0) { rl.vel = 0; return; }
      rl.vel = V * Math.min(1, t / 90); rl.pos += rl.vel * dt;
      if (now >= rl.tStop) {
        const L = rl.strip.length, want = Math.ceil(rl.pos + DB);
        rl.Pf = want + mod(-rl.target - want, L); rl.P0 = rl.Pf - DB; rl.pos = rl.P0; rl.ts = now; rl.phase = 'stopping';
      }
    } else if (rl.phase === 'stopping') {
      const u = Math.min(1, (now - rl.ts) / TB); const p = rl.P0 + DB * easeOutBack(u); rl.vel = (p - rl.pos) / (dt || .016); rl.pos = p;
      if (u >= 1) { rl.pos = rl.Pf; rl.vel = 0; rl.phase = 'stopped'; onReelStop(c); }
    }
  });
}
function drawReels(now) {
  const g = G.g, W = rc.width, H = rc.height; RX.clearRect(0, 0, W, H);
  const pulse = (Math.sin(now / 110) + 1) / 2;
  G.ps = (Math.sin(now / 175) + 1) / 2;
  for (let c = 0; c < g.cols; c++) {
    const rl = G.reels[c], st = rl.strip, L = st.length, x0 = c * CWW;
    if (c > 0) drawDivider(g.id, x0, H);
    if (G.expandShow && G.expandShow[c]) {
      const gr = RX.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(255,215,90,.55)'); gr.addColorStop(.5, 'rgba(255,170,30,.25)'); gr.addColorStop(1, 'rgba(255,215,90,.55)');
      RX.fillStyle = gr; RX.fillRect(x0, 0, CWW, H);
    }
    const fl = Math.floor(rl.pos), f = rl.pos - fl, sp = Math.abs(rl.vel), stopped = rl.phase === 'stopped';
    RX.save(); RX.beginPath(); RX.rect(x0, 0, CWW, H); RX.clip();
    for (let r = -1; r < g.rows; r++) {
      let s = st[mod(-fl + r, L)];
      if (stopped && r >= 0 && G.override && G.override[c] && G.override[c][r]) s = G.override[c][r];
      drawSym(s, x0, (r + f) * CH, sp, c, r, stopped, pulse, now);
    }
    RX.restore();
    if (G.anticCol === c) {
      RX.save(); RX.strokeStyle = `rgba(255,${180 + 70 * pulse | 0},60,${.6 + .4 * pulse})`; RX.lineWidth = 10; RX.shadowColor = '#ffb400'; RX.shadowBlur = 30; RX.strokeRect(x0 + 6, 6, CWW - 12, H - 12); RX.restore();
    }
  }
  if (G.lineShow != null && g.lines) {
    const ln = g.lines[G.lineShow]; RX.save(); RX.lineCap = RX.lineJoin = 'round';
    for (const [w, col] of [[18, 'rgba(0,0,0,.5)'], [10, `hsl(${G.lineShow * 37 % 360},100%,60%)`], [3, '#fff']]) {
      RX.strokeStyle = col; RX.lineWidth = w; RX.beginPath();
      ln.forEach((r, c) => { const x = c * CWW + CWW / 2, y = r * CH + CH / 2; if (c === 0) RX.moveTo(0, y); RX.lineTo(x, y); }); RX.lineTo(W, ln[4] * CH + CH / 2); RX.stroke();
    }
    RX.restore();
  }
}
const LOWSYM = new Set(['A', 'K', 'Q', 'J', 'T', 'N']);
function drawDivider(id, x0, H) {
  if (id === 'bison') { // rope divider like the real cabinet
    RX.fillStyle = '#6a3410'; RX.fillRect(x0 - 5, 0, 10, H);
    RX.strokeStyle = '#d9a35a'; RX.lineWidth = 3; RX.beginPath(); for (let y = -10; y < H + 10; y += 14) { RX.moveTo(x0 - 5, y); RX.lineTo(x0 + 5, y + 10); } RX.stroke();
    RX.fillStyle = 'rgba(0,0,0,.25)'; RX.fillRect(x0 + 5, 0, 3, H);
  } else if (id === 'dragon') {
    const g = RX.createLinearGradient(x0 - 5, 0, x0 + 5, 0); g.addColorStop(0, '#7a4a00'); g.addColorStop(.5, '#ffe28a'); g.addColorStop(1, '#7a4a00'); RX.fillStyle = g; RX.fillRect(x0 - 5, 0, 10, H);
  } else { RX.fillStyle = '#fff'; RX.fillRect(x0 - 3, 0, 6, H); RX.fillStyle = 'rgba(0,0,0,.3)'; RX.fillRect(x0 + 3, 0, 2, H); }
}
function drawSym(s, x, y, sp, c, r, stopped, pulse, now) {
  const sym = G.g.sym[s]; const im = stopped && s === 'BI' && G.golds && G.golds.has(c + ',' + r) && GOLDIM || sym && IMG[sym.img]; if (!im) return;
  const SC = { bison: [.8, .93], dragon: [.62, 1], tycoon: [.56, .84] }[G.g.id] || [.72, .97];
  const low = LOWSYM.has(s), k = low ? SC[0] : SC[1];   // real cabinets: low cards small & flat, premiums fill the cell
  const size = Math.min(CH, CWW) * k, ox = x + (CWW - size) / 2, oy = y + (CH - size) / 2, key = c + ',' + r, cx = x + CWW / 2, cy = y + CH / 2, ps = G.ps || 0;
  if (sp > 5) { // strong vertical motion blur (stretched copies)
    RX.globalAlpha = .22; RX.drawImage(im, ox, oy - CH * .3, size, size * 1.5);
    RX.globalAlpha = .55; RX.drawImage(im, ox, oy - CH * .12, size, size * 1.3); RX.globalAlpha = 1; return;
  }
  const hl = stopped && G.hl && G.hl.has(key), dim = stopped && G.hl && !hl && !(G.golds && G.golds.has(key));
  const isScat = s === G.g.scatter && stopped && G.glow && G.glow.has(key);
  if (stopped && G.glow && G.glow.has(key)) {
    const gr = RX.createRadialGradient(cx, cy, 10, cx, cy, CH * .62);
    gr.addColorStop(0, `rgba(255,240,150,${.55 + .35 * pulse})`); gr.addColorStop(1, 'rgba(255,160,0,0)'); RX.fillStyle = gr; RX.fillRect(x, y, CWW, CH);
  }
  if (isScat && !hl) { // coin spins in place
    const sx = Math.max(.12, Math.abs(Math.cos(now / 260))); RX.drawImage(im, cx - size * sx / 2, oy, size * sx, size);
  } else if (hl) {
    const gr = RX.createRadialGradient(cx, cy, 20, cx, cy, CH * .75);
    gr.addColorStop(0, `rgba(255,230,120,${.3 + .35 * ps})`); gr.addColorStop(1, 'rgba(255,140,0,0)'); RX.fillStyle = gr; RX.fillRect(x, y, CWW, CH);
    const sz = size * (1 + .12 * ps); RX.drawImage(im, cx - sz / 2, cy - sz / 2 - 4 * ps, sz, sz);
    RX.save(); RX.strokeStyle = `rgba(255,${200 + 55 * ps | 0},80,1)`; RX.lineWidth = 6; RX.shadowColor = '#ffb400'; RX.shadowBlur = 18 * ps; RX.strokeRect(x + 5, y + 5, CWW - 10, CH - 10); RX.restore();
  } else RX.drawImage(im, ox, oy, size, size);
  if (dim) { RX.fillStyle = 'rgba(0,0,0,.6)'; RX.fillRect(x, y, CWW, CH); }
  if (stopped && G.badges && G.badges[key]) {
    const t = G.badges[key], bx = cx + CH * .45 - 40, by = y + CH - 48;
    const gr = RX.createRadialGradient(bx - 8, by - 8, 4, bx, by, 40); gr.addColorStop(0, '#fff6b0'); gr.addColorStop(.5, '#ffb800'); gr.addColorStop(1, '#a04a00');
    RX.fillStyle = gr; RX.beginPath(); RX.arc(bx, by, 38 + 3 * pulse, 0, 7); RX.fill(); RX.lineWidth = 4; RX.strokeStyle = '#fff'; RX.stroke();
    RX.fillStyle = '#5a0a00'; RX.font = '900 36px Orbitron, Arial'; RX.textAlign = 'center'; RX.textBaseline = 'middle'; RX.fillText(t, bx, by + 2);
  }
}
// ---------------- spinning ----------------
let spinDone = null, stopAntic = null, scatSoFar = 0, curGrid = null, anticPlan = [];
function spinReels(stops, grid) {
  const g = G.g, now = performance.now(); scatSoFar = 0; curGrid = grid;
  // 손으로 돌리면 천천히(한 번 더 누르면 slam으로 바로 멈춤), 오토는 원래 속도. 보너스도 똑같이
  const slow = !G.auto; V = slow ? 20 : 28; DB = V * TB / 1000 / 4.7;
  const conv = G.fs && G.fs.conv || [];
  const strips = G.fs && g.freeStrips ? g.freeStrips : g.strips;
  const scPer = grid.map(col => col.filter(x => x === g.scatter).length);
  anticPlan = []; let acc = 0, t = slow ? 1500 : 520;
  for (let c = 0; c < g.cols; c++) {
    let antic = acc >= 2 && acc < 5;
    if (g.id === 'dragon' && !G.fs && c === 4 && grid[0].includes('E')) antic = true;
    anticPlan[c] = antic;
    if (c > 0) t += antic ? 1300 : slow ? 420 : 200;
    const rl = G.reels[c]; rl.strip = conv.length ? strips[c].map(s => conv.includes(s) ? 'BI' : s) : strips[c]; rl.target = stops[c]; rl.t0 = now + c * 85; rl.tStop = now + t; rl.base = rl.pos; rl.phase = 'spin';
    acc += scPer[c];
  }
  AU.spinStart(); $('#game').classList.add('fast');
  return new Promise(res => { spinDone = res; });
}
function slam() {
  const now = performance.now(); let k = 0;
  G.reels.forEach(rl => { if (rl.phase === 'spin') { rl.tStop = Math.max(now - 1, rl.t0 + 140) + (k++) * 18; } });
  anticPlan = anticPlan.map(() => false);
}
function onReelStop(c) {
  const g = G.g; AU.reelStop(c);
  const col = curGrid[c];
  col.forEach((x, r) => {
    if (x === g.scatter) { scatSoFar++; AU.scatter(scatSoFar - 1); (G.glow = G.glow || new Set()).add(c + ',' + r); const p = cellCenter(c, r); FX.sparkle(p.x, p.y, 16); }
    if (x === 'E' && g.id === 'dragon' && !G.fs) { (G.glow = G.glow || new Set()).add(c + ',' + r); AU.chime(); }
  });
  if (stopAntic) { stopAntic(); stopAntic = null; }
  $('#game').classList.remove('antic'); G.anticCol = -1;
  const nxt = c + 1;
  if (nxt < g.cols && anticPlan[nxt] && G.reels[nxt].phase === 'spin') { G.anticCol = nxt; $('#game').classList.add('antic'); stopAntic = AU.antic(); }
  if (G.reels.every(r => r.phase === 'stopped')) { AU.spinEnd(); $('#game').classList.remove('fast'); const d = spinDone; spinDone = null; d && d(); }
}
function cellCenter(c, r) { const R = G.reelRect; return { x: R.x + (c + .5) * G.cellW, y: R.y + (r + .5) * G.cellH }; }


// ---------------- 들소 떼 돌진 (들소 4개 이상 · 큰 당첨 · 보너스 진입 · 동물 변신) ----------------
let GOLDIM = null, DUST = null;
function herdArt() {
  if (!DUST) {
    DUST = document.createElement('canvas'); DUST.width = DUST.height = 128; const x = DUST.getContext('2d');
    const g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(226,166,98,.75)'); g.addColorStop(.5, 'rgba(190,120,62,.38)'); g.addColorStop(1, 'rgba(150,80,40,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  }
  if (!GOLDIM && IMG.a_bison && IMG.a_bison.width) { // 황금 소 = 들소 그림을 금색으로
    GOLDIM = document.createElement('canvas'); GOLDIM.width = GOLDIM.height = 256; const x = GOLDIM.getContext('2d'); x.drawImage(IMG.a_bison, 0, 0, 256, 256);
    const d = x.getImageData(0, 0, 256, 256), p = d.data;
    for (let i = 0; i < p.length; i += 4) { const l = Math.min(1, Math.pow((p[i] * .4 + p[i + 1] * .4 + p[i + 2] * .2) / 255, .62) * 1.15); p[i] = 95 + 160 * l; p[i + 1] = 45 + 190 * l; p[i + 2] = 150 * l * l * l; }
    x.putImageData(d, 0, 0); GOLDIM.url = GOLDIM.toDataURL('image/webp', .85);
  }
}
function stampede(ms = 2600, count = 22) {
  herdArt(); AU.hooves(ms); shakeStage(2, ms * .8);
  const cv = document.createElement('canvas'), k = .6, W = cv.width = SW * k | 0, H = cv.height = SH * k | 0, x = cv.getContext('2d');
  cv.className = 'herdFx'; $('#overlay').appendChild(cv);
  const im = IMG.a_herd, sz = Math.min(W * .5, H * .85), hor = H * .3, T = ms / 1000;
  const B = Array.from({ length: count }, (_, i) => ({ x: (Math.random() * 2 - 1) * 1.25, z: 1.6 + i / count * 5.4 + Math.random() * .5, f: Math.random() < .5 ? -1 : 1, p: Math.random() * 6.28, s: .85 + Math.random() * .3 }));
  const speed = 7.4 / (T * .86), puffs = [];
  return new Promise(res => {
    const t0 = performance.now(); let last = t0, done = false;
    G.skip = () => { done = true; };
    const step = now => {
      const t = (now - t0) / 1000, dt = Math.min(.05, (now - last) / 1000); last = now;
      const a = done ? 0 : Math.min(1, t / .25, (T - t) / .35);
      if (a <= 0 && t > .05) { cv.remove(); G.skip = null; res(); return; }
      x.clearRect(0, 0, W, H); x.globalAlpha = Math.max(0, a);
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(60,16,0,.25)'); g.addColorStop(.35, 'rgba(230,120,30,.42)'); g.addColorStop(1, 'rgba(50,18,4,.7)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      B.sort((p, q) => q.z - p.z);
      for (const b of B) {
        b.z -= speed * dt; if (b.z < .42 || b.z > 5.6) continue;
        const s = b.s / b.z, w = sz * s, gx = W / 2 + b.x * W * .5 / Math.pow(b.z, .75), gy = hor + (H * .62) / b.z, ph = t * 15 + b.p, up = Math.abs(Math.sin(ph)) * w * .13;
        if (Math.random() < .55) puffs.push({ x: gx + (Math.random() - .5) * w * .8, y: gy, r: w * (.25 + Math.random() * .25), l: 1 });
        x.save(); x.globalAlpha = Math.max(0, a * Math.min(1, (5.6 - b.z) / .8, (b.z - .42) / .22)); x.translate(gx, gy - up); x.rotate(Math.sin(ph) * .06 * b.f); x.scale(b.f, 1 + Math.cos(ph * 2) * .035); x.drawImage(im, -w / 2, -w * 1.06, w, w * 1.09); x.restore();
        x.globalAlpha = Math.max(0, a * .8); x.drawImage(DUST, gx - w * .6, gy - w * .3, w * 1.2, w * .5);
      }
      for (let i = puffs.length - 1; i >= 0; i--) { const p = puffs[i]; p.l -= dt * 1.5; p.r *= 1 + dt * 1.3; p.y -= dt * 26; if (p.l <= 0) { puffs.splice(i, 1); continue; } x.globalAlpha = Math.max(0, a * p.l * .5); x.drawImage(DUST, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}
// 황금 소 모으기: 오른쪽 동물 네 칸. 황금 소가 날아가 칸을 채우고, 다 차면 그 동물이 들소로 바뀜
function headsEl() {
  let e = $('#heads'); if (e) return e;
  e = document.createElement('div'); e.id = 'heads'; $('#reelBox').parentElement.appendChild(e); return e;
}
function buildHeads() {
  herdArt(); const g = G.g;
  headsEl().innerHTML = g.headSteps.map(([k, a]) => `<div class="hd" data-a="${a}"><div class="flip"><img class="h1" src="${ASSETS[g.sym[a].img]}"><img class="h2" src="${ASSETS.a_bison}"></div><img class="was" src="${ASSETS[g.sym[a].img]}"><div class="pips">${'<i></i>'.repeat(k)}</div><div class="hn"></div></div>`).join('');
  updateHeads();
}
function updateHeads() {
  if (!G.fs || !G.fs.conv) return; const h = G.fs.heads; let next = true;
  headsEl().querySelectorAll('.hd').forEach((d, i) => {
    const k = G.g.headSteps[i][0], n = Math.min(h, k), done = G.fs.conv.includes(d.dataset.a);
    d.classList.toggle('done', done); d.classList.toggle('next', !done && next); if (!done) next = false;
    d.querySelectorAll('.pips i').forEach((x, q) => x.classList.toggle('on', q < n)); d.querySelector('.hn').textContent = done ? '들소!' : `${k - n}개 남음`;
  });
}
function flyHead(c, r, el) { // 릴의 황금 소가 동물 칸으로 날아감
  const from = cellCenter(c, r), to = { x: el.offsetParent === null ? SW / 2 : headsEl().offsetLeft + el.offsetLeft + el.offsetWidth / 2, y: headsEl().offsetTop + el.offsetTop + el.offsetHeight / 2 };
  const m = document.createElement('img'); m.src = GOLDIM ? GOLDIM.url : ASSETS.a_bison; m.className = 'flyHead'; $('#overlay').appendChild(m);
  const a = m.animate([{ transform: `translate(${from.x - 60}px,${from.y - 60}px) scale(1)` }, { transform: `translate(${(from.x + to.x) / 2 - 60}px,${Math.min(from.y, to.y) - 150}px) scale(1.35)`, offset: .45 }, { transform: `translate(${to.x - 60}px,${to.y - 60}px) scale(.45)` }], { duration: 560, easing: 'ease-in' });
  return new Promise(res => { let d = 0; const f = () => { if (d) return; d = 1; m.remove(); res(to); }; a.onfinish = f; setTimeout(f, 900); });
}
async function collectHeads(golds) {
  if (!golds || !golds.length) return;
  const g = G.g; AU.chime();
  for (const [c, r] of golds) {
    const el = headsEl().querySelector('.hd.next') || headsEl().querySelector('.hd:last-child'); const p = cellCenter(c, r); FX.sparkle(p.x, p.y, 24, '255,215,60');
    const to = await flyHead(c, r, el); G.fs.heads++; AU.coin(); AU.badge(); FX.sparkle(to.x, to.y, 26, '255,215,60'); updateHeads(); el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); await sleep(120);
    for (const [k, a] of g.headSteps) if (G.fs.heads >= k && !G.fs.conv.includes(a)) await morphHead(a);
  }
}
async function morphHead(a) {
  const el = headsEl().querySelector(`.hd[data-a="${a}"]`), g = G.g; el.classList.add('full'); AU.feature(); await sleep(650);
  const x = headsEl().offsetLeft + el.offsetLeft + el.offsetWidth / 2, y = headsEl().offsetTop + el.offsetTop + el.offsetHeight / 2;
  el.classList.add('turn'); AU.whoosh(); await sleep(380); AU.thud(); flash('#ffd23b', 450); FX.burst(x, y, 60, 1100); shakeStage(1, 400); AU.say('Buffalo!', .1, .75);
  // 지금 릴에 보이는 그 동물도 바로 들소로
  G.fs.conv.push(a); G.override = G.override || curGrid.map(() => null);
  for (let c = 0; c < g.cols; c++) for (let r = 0; r < g.rows; r++) if (curGrid[c][r] === a) { G.override[c] = G.override[c] || curGrid[c].slice(); G.override[c][r] = 'BI'; const p = cellCenter(c, r); FX.sparkle(p.x, p.y, 30, '255,190,60'); }
  await sleep(700); await stampede(1900, 18); el.classList.remove('full'); updateHeads();
}
// 보너스 바로 사기: 베팅의 N배를 내고 보너스로 바로 입장
function openBuy() {
  if (G.busy || G.fs) { toast('게임이 끝난 뒤에 살 수 있어요'); return; }
  AU.click(); setAuto(false); const g = G.g, c = cur(), price = r2(c.bet * g.buyX);
  const what = { bison: '프리게임 8회 + 황금 소 모으기', dragon: '용 고르기 + 프리게임', tycoon: '보드 보너스 주사위 4회' }[g.id];
  const d = overlay(`<div class="sheet" style="width:min(720px,92%);text-align:center"><button class="closeX">✕</button><h2>보너스 바로 사기</h2><p style="font-size:26px">${what}</p><p style="font-size:44px;color:#ffe36b;margin:14px 0">${fmt$(price)}</p><p>지금 베팅 ${fmt$(c.bet)}의 ${g.buyX}배 · 잔액 ${fmt$(store.bal)}</p><button class="menuBtn" id="buyGo" style="background:linear-gradient(#ffd23b,#d2691e);color:#2a0a00">사고 바로 들어가기</button></div>`);
  d.querySelector('.closeX').onclick = () => closeOv(d);
  d.querySelector('#buyGo').onclick = async () => {
    if (d.dataset.done) return;
    if (store.bal + 1e-9 < price) { toast('잔액이 부족해요. 베팅을 낮춰 보세요', 2200); return; }
    d.dataset.done = 1; G.busy = true; G.hold = false; store.bal = r2(store.bal - price); store.save(); setWin(0); updateMeters(); stopCycle(); G.hl = null; G.glow = null; G.golds = null;
    await closeOv(d); await afterSpin({ scat: [0, 0, 0], wins: [], extra: {} }, false, c, 0);
  };
}

// ---------------- main spin flow ----------------
async function doSpin() {
  AU.init();
  if (G.spinning) { slam(); return; }
  if (G.busy) { if (G.skip) G.skip(); return; }
  const g = G.g; const free = !!G.fs;
  let c = free ? G.fs.cur : cur();
  if (!free) {
    if (store.bal + 1e-9 < c.bet && autoRefill(minBet(g))) updateMeters();
    if (store.bal + 1e-9 < c.bet) { toast('잔액이 부족해요<br><small>베팅을 낮추거나 메뉴에서 충전하세요</small>', 2200); setAuto(false); return; }
    store.bal = r2(store.bal - c.bet); store.save(); setWin(0);
  } else { G.fs.left--; G.fs.done++; }
  G.waiting = false; stopCycle(); G.busy = true; G.spinning = true; G.hl = null; G.glow = null; G.badges = null; G.override = null; G.expandShow = null; G.lineShow = null;
  setSpinBtn(); updateMeters(); AU.click();
  msg(free ? `FREE GAME ${G.fs.done} / ${G.fs.done + G.fs.left}` : '행운을 빕니다!');
  const { stops, grid, golds } = free ? SLOT.spinGrid(g, true, G.fs.conv) : LOGIC.rollBase(g);
  G.golds = new Set(golds.map(p => p.join(',')));
  const ev = LOGIC.evaluate(g, grid, { free, choice: free && G.fs.choice, conv: free && G.fs.conv.length });
  await spinReels(stops, grid);
  G.spinning = false; setSpinBtn();
  const win = await present(ev, free, c);
  if (free && g.id === 'bison') await collectHeads(golds);
  await afterSpin(ev, free, c, win);
}

function symName(s) { const S = G.g.sym[s]; return S.name || ({ T: '10', N: '9' }[s] || s); }

async function present(ev, free, c) {
  const g = G.g, unit = c.denom * c.mult, baseBet = g.base * unit;
  // --- pre-win reveal animations ---
  if (free && g.id === 'bison' && ev.extra.wm) {
    const cells = SLOT.countSym(curGrid, 'W');
    if (cells.length) { G.badges = {}; for (const [cc, r] of cells) { G.badges[cc + ',' + r] = '×' + ev.extra.wm[cc][r]; AU.badge(); const p = cellCenter(cc, r); FX.sparkle(p.x, p.y, 24); await sleep(260); } await sleep(200); }
  }
  if (free && g.id === 'dragon' && ev.extra.mult) { // 배수는 화면 가운데 하나만: 합계 × 배수
    const m = ev.extra.mult, R = G.reelRect; G.hl = new Set(); ev.wins.forEach(w => w.cells.forEach(([cc, r]) => G.hl.add(cc + ',' + r)));
    for (const [cc, r] of SLOT.countSym(curGrid, 'W')) { const p = cellCenter(cc, r); FX.sparkle(p.x, p.y, 24, '255,120,80'); }
    const e = document.createElement('div'); e.className = 'midWin mw-dragon'; e.innerHTML = `<b style="font-size:110px">×${m}</b><span>${fmt$(r2(ev.credits / m * unit))} × ${m} = ${fmt$(r2(ev.credits * unit))}</span>`;
    e.style.left = (R.x + R.w / 2) + 'px'; e.style.top = (R.y + R.h / 2) + 'px'; $('#overlay').appendChild(e); AU.badge(); AU.thud(); shakeStage(1, 350);
    await sleep(1500); e.classList.add('out'); setTimeout(() => e.remove(), 400);
  }
  if (free && g.id === 'tycoon' && ev.extra.expanded.some(Boolean)) {
    G.override = curGrid.map(() => null); G.expandShow = curGrid.map(() => false);
    for (let cc = 0; cc < g.cols; cc++) if (ev.extra.expanded[cc]) {
      G.expandShow[cc] = true; AU.whoosh();
      for (let r = 0; r < g.rows; r++) { G.override[cc] = G.override[cc] || curGrid[cc].slice(); G.override[cc][r] = 'W'; await sleep(90); }
      const p = cellCenter(cc, 1); FX.sparkle(p.x, p.y, 40); await sleep(150);
    }
  }
  const lineWin = r2(ev.credits * unit), scatWin = r2((ev.scatterX || 0) * baseBet);
  const win = r2(lineWin + scatWin);
  if (win <= 0) { if (!free) msg(ev.scat.length >= 2 ? '아깝다! 조금만 더…' : idleMsg()); return 0; }
  const hl = new Set(); ev.wins.forEach(w => w.cells.forEach(([cc, r]) => hl.add(cc + ',' + r)));
  if (scatWin > 0) ev.scat.forEach(([cc, r]) => hl.add(cc + ',' + r));
  G.hl = hl;
  const ratio = win / baseBet;
  const best = ev.wins.slice().sort((a, b) => b.credits - a.credits)[0];
  msg(best ? `${symName(best.s)} ×${best.n}${best.line != null ? ` · LINE ${best.line + 1}` : ` · ${best.ways} WAYS`}${ev.wins.length > 1 ? ` 외 ${ev.wins.length - 1}개` : ''} · ${fmt$(win)}` : `BONUS 스캐터 · ${fmt$(win)}`, true);
  const from = free ? G.fs.total : 0, to = r2(from + win);
  if (free) G.fs.total = to;
  store.bal = r2(store.bal + win); store.save();
  if (g.id === 'bison') { const bi = ev.wins.find(w => w.s === 'BI'); if (bi && bi.n >= 4 || ratio >= 10) { AU.say('Buffalo!', .1, .75); await stampede(bi && bi.n === 5 || ratio >= 25 ? 3000 : 2200, bi && bi.n === 5 || ratio >= 25 ? 30 : 18); } }
  if (ratio >= 10) { await bigWin(win, baseBet); setWin(to); }
  else {
    AU.win(ratio < 1 ? 0 : ratio < 3 ? 1 : ratio < 6 ? 2 : 3);
    if (ratio >= 3) { const R = G.reelRect; FX.burst(R.x + R.w / 2, R.y + R.h, Math.min(70, ratio * 7 | 0), 1100); midWin(win, ratio); }
    await countUp(from, to, Math.min(2600, 500 + ratio * 260));
  }
  updateMeters();
  if (!free && !G.auto && ev.wins.length) startCycle(ev, unit);
  return win;
}
function countUp(from, to, dur) {
  return new Promise(res => {
    const t0 = performance.now(); let lastTick = 0; const el = $('#mWin').parentElement; let done = false; el.classList.add('rolling');
    G.skip = () => { done = true; };
    const step = (t) => {
      const u = done ? 1 : Math.min(1, (t - t0) / dur); setWin(r2(from + (to - from) * u));
      if (t - lastTick > 60 && u < 1) { AU.rollTick(u); lastTick = t; }
      if (u < 1) requestAnimationFrame(step); else { el.classList.remove('rolling'); AU.ding(); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); G.skip = null; res(); }
    };
    requestAnimationFrame(step);
  });
}
function startCycle(ev, unit) {
  const tok = ++G.cycleTok; const wins = ev.wins.slice(); if (wins.length < 1) return;
  let i = 0; const all = G.hl;
  const run = async () => {
    await sleep(1600);
    while (tok === G.cycleTok) {
      const w = wins[i % wins.length];
      G.hl = new Set(w.cells.map(([c, r]) => c + ',' + r)); G.lineShow = w.line != null ? w.line : null;
      msg(`${symName(w.s)} ×${w.n}${w.line != null ? ` · LINE ${w.line + 1}` : ` · ${w.ways} WAYS${w.eff !== w.ways ? ' (배수 적용)' : ''}`} = ${fmt$(r2(w.credits * unit))}`);
      i++; await sleep(1500);
      if (tok !== G.cycleTok) break;
      if (i % wins.length === 0) { G.hl = all; G.lineShow = null; await sleep(1200); }
    }
  };
  run();
}
function stopCycle() { G.cycleTok++; G.lineShow = null; }

async function afterSpin(ev, free, c, win) {
  const g = G.g, unit = c.denom * c.mult, baseBet = g.base * unit; const n = ev.scat.length;
  // dragon red envelope
  if (g.id === 'dragon' && !free && ev.extra.env) await envFeature(ev.extra.env, baseBet);
  // triggers
  if (g.id === 'bison') {
    if (!free && g.fsAward[n]) await startFS(g.fsAward[n], null, c);
    else if (free && n >= 2) { const add = n >= 3 ? g.fsAward[n] : g.retrig2; G.fs.left += add; await retrigger(add); }
  } else if (g.id === 'dragon') {
    if (!free && n >= 3) { const ch = await dragonChoice(); await startFS(ch.spins, ch, c); }
    else if (free && n >= 3) { G.fs.left += G.fs.choice.spins; await retrigger(G.fs.choice.spins); }
    else if (free && n === 2) { G.fs.left += g.retrig2; await retrigger(g.retrig2); }
  } else if (g.id === 'tycoon') {
    if (!free && n >= 3) { const b = await boardBonus(n, c); if (b.free > 0) await startFS(b.free, null, c, '확장 와일드! 와일드가 릴 전체를 덮어요'); }
    else if (free && n >= 2) { const add = n >= 3 ? g.retrig3 : g.retrig2; G.fs.left += add; await retrigger(add); }
  }
  G.busy = false; G.skip = null;
  if (G.fs) {
    updateMeters();
    if (G.fs.left > 0) {
      saveFS(); if (!G.hold) await sleep(win > 0 ? 900 : 450);
      if (G.g !== g) return;
      if (G.hold) { G.hold = false; G.waiting = true; setSpinBtn(); msg(`멈췄어요 · 남은 보너스 ${G.fs.left}회 · 누르면 이어서 돌아요`); return; }
      doSpin(); return;
    }
    await endFS();
  }
  G.hold = false; if (autoRefill(minBet(g))) updateMeters();
  setSpinBtn();
  if (G.auto && G.g === g) { await sleep(win > 0 ? 700 : 320); if (G.auto && !G.busy && G.g === g) doSpin(); }
}

// ---------------- overlays ----------------
function overlay(html, cls = '') { const d = document.createElement('div'); d.className = 'ov ' + cls; d.innerHTML = html; $('#overlay').appendChild(d); return d; }
async function closeOv(d) { d.classList.add('out'); await sleep(330); d.remove(); }
function waitTap(el, ms) { return new Promise(res => { let t = ms ? setTimeout(res, ms) : null; el.addEventListener('pointerdown', () => { clearTimeout(t); res(); }, { once: true }); }); }

const GCOL = { bison: ['#ff6b00', '#ffd23b', '#ff3b1e', '#fff1b8', '#c8902a'], dragon: ['#ff2a2a', '#ffd700', '#ff8a00', '#fff3b0', '#c62828'], tycoon: ['#00f5d4', '#ffd23b', '#3bff7a', '#ffffff', '#ff3bd8'] };
function shakeStage(lv, ms) { const s = $('#game'); s.classList.remove('shake', 'shake2'); void s.offsetWidth; s.classList.add(lv > 1 ? 'shake2' : 'shake'); clearTimeout(shakeStage.t); shakeStage.t = setTimeout(() => s.classList.remove('shake', 'shake2'), ms); }
async function bigWin(amount, baseBet) {
  const tiers = [['BIG WIN', 10], ['HUGE WIN', 25], ['MASSIVE WIN', 50], ['STUNNING WIN', 100]];
  let top = 0; tiers.forEach((t, i) => { if (amount >= t[1] * baseBet) top = i; });
  const gid = G.g.id, cols = GCOL[gid];
  const dur = 3400 + top * 3000;
  const d = overlay(`<div class="rays"></div><div class="rays r2"></div><div class="bwRing"></div><div class="bwTitle">BIG WIN</div><div class="bwAmt">$0.00</div><div class="bwSub">화면을 터치하면 건너뜁니다</div>`, 'bw bw-' + gid);
  const title = d.querySelector('.bwTitle'), amt = d.querySelector('.bwAmt'), ring = d.querySelector('.bwRing');
  flash('#fff', 500); setTimeout(() => flash('#fff', 400), 220); shakeStage(1, 500);
  AU.duck(true); AU.tierUp(0); const stopF = AU.fanfare(); if (gid === 'bison') setTimeout(() => AU.say('Buffalo!', .1, .75), 400); if (gid === 'tycoon') setTimeout(() => AU.say('Big win, tycoon!', .5, .95), 400); FX.setFountain(22, true); FX.confetti(SW / 2, SH * .55, 100, cols); FX.burst(SW / 2, SH * .7, 50, 1300);
  let skip = false; d.addEventListener('pointerdown', () => { skip = true; });
  const t0 = performance.now(); let tier = 0, lastC = 0;
  await new Promise(res => {
    const step = (t) => {
      const u = skip ? 1 : Math.min(1, (t - t0) / dur); const e = 1 - Math.pow(1 - u, 1.8); const v = amount * e;
      amt.textContent = fmt$(v); setWin(v);
      while (tier < top && v >= tiers[tier + 1][1] * baseBet) {
        tier++; title.textContent = tiers[tier][0]; title.classList.remove('up'); void title.offsetWidth; title.classList.add('up');
        ring.classList.remove('go'); void ring.offsetWidth; ring.classList.add('go');
        AU.tierUp(tier); flash(cols[0], 600); shakeStage(2, 700); FX.confetti(SW / 2, SH * .5, 90 + tier * 30, cols); FX.burst(SW / 2, SH * .75, 40 + tier * 20, 1500); FX.setFountain(22 + tier * 16, true);
        d.dataset.tier = tier;
      }
      if (t - lastC > 70 - 25 * u) { AU.rollTick(u); if (Math.random() < .4) AU.coin(); lastC = t; }
      if (u < 1) requestAnimationFrame(step); else res();
    };
    requestAnimationFrame(step);
  });
  title.textContent = tiers[top][0]; amt.textContent = fmt$(amount); amt.classList.add('final');
  stopF(); AU.ding(); AU.win(3); FX.setFountain(top >= 2 ? 40 : 20, true); FX.burst(SW / 2, SH * .6, 90, 1500); flash('#fff', 350);
  setTimeout(() => FX.setFountain(0), 1500);
  d.querySelector('.bwSub').textContent = '터치해서 계속';
  await sleep(300); await waitTap(d, 2800 + top * 600); AU.duck(false); await closeOv(d);
}
function midWin(amount, ratio) {
  const R = G.reelRect, cols = GCOL[G.g.id];
  const e = document.createElement('div'); e.className = 'midWin mw-' + G.g.id;
  e.innerHTML = `<b>${ratio >= 6 ? 'GREAT WIN' : 'NICE WIN'}</b><span>${fmt$(amount)}</span>`;
  e.style.left = (R.x + R.w / 2) + 'px'; e.style.top = (R.y + R.h / 2) + 'px';
  $('#overlay').appendChild(e); FX.confetti(R.x + R.w / 2, R.y + R.h * .6, 30 + ratio * 4 | 0, cols); if (ratio >= 6) shakeStage(1, 350);
  setTimeout(() => { e.classList.add('out'); setTimeout(() => e.remove(), 400); }, 1700);
}async function banner(title, sub, ms = 2600, extra = '') {
  const d = overlay(`<div class="rays"></div><div class="fTitle">${title}</div><div class="fSub">${sub}</div>${extra}<div class="fHint">터치해서 계속</div>`);
  FX.confetti(SW / 2, SH * .5, 70); await sleep(300); await waitTap(d, ms); await closeOv(d);
}
async function startFS(spins, choice, c, note) {
  AU.feature(); stopCycle(); if (G.g.id === 'bison') AU.say('Buffalo!', .1, .75);
  const R = G.reelRect; FX.burst(R.x + R.w / 2, R.y + R.h / 2, 60, 1200);
  await sleep(500);
  if (G.g.id === 'bison') await stampede(2600, 26);
  if (choice && DCOL[choice.img]) { const m = document.createElement('div'); m.className = 'mistFx'; m.style.setProperty('--mc', DCOL[choice.img][0]); $('#overlay').appendChild(m); AU.sweep(true); await sleep(1900); m.remove(); }
  await ovalBanner(spins, choice);
  if (false) await banner('FREE GAMES', `${spins}회 무료 게임!${choice ? `<br><small style="font-size:30px">${choice.ko} · 와일드 배수 ×${choice.mults.join(' ×')}</small>` : ''}${note ? `<br><small style="font-size:30px">${note}</small>` : ''}`, 3200);
  if (G.g.id === 'dragon') setDragonWild(choice);
  G.fs = { left: spins, done: 0, total: 0, choice, cur: c, heads: 0, conv: [] }; saveFS(); AU.music(G.g.id + 'Free');
  $('#mFSsub').textContent = choice ? `${choice.ko} ×${choice.mults.join('/')}` : G.g.id === 'bison' ? '와일드 ×2·×3 곱하기' : '확장 와일드';
  if (G.g.id === 'bison') buildHeads();
  setWin(0); await setFever(true); setSpinBtn();
}
async function ovalBanner(spins, choice) {
  const id = G.g.id, img = choice ? choice.img : { bison: 'a_bison', dragon: 'b_dragon', tycoon: 'c_token' }[id];
  const d = overlay(`<div class="rays"></div><div class="oval ov-${id}"><img src="${ASSETS[img]}"><div class="o1">${spins} FREE GAMES WON!</div>${choice ? `<div class="o2">${choice.ko} · 용 배수 ×${choice.mults.join(' ×')}</div>` : `<div class="o2">${id === 'bison' ? '와일드 ×2·×3 곱하기' : '확장 와일드'}</div>`}<div class="o3">터치해서 시작</div></div>`, 'ovalWrap');
  FX.confetti(SW / 2, SH * .5, 90, GCOL[id]); await sleep(400); await waitTap(d, 3000); await closeOv(d);
}
async function retrigger(add) {
  AU.feature(); flash('#ffd23b', 500); updateMeters(); FX.confetti(SW / 2, SH * .4, 90, GCOL[G.g.id]); FX.burst(SW / 2, SH / 2, 60, 1200);
  const d = overlay(`<div class="rays"></div><div class="fTitle">보너스 연장!</div><div class="bwAmt">+${add} FREE GAMES</div><div class="fSub">남은 횟수 ${G.fs.left}회</div>`);
  AU.win(2); await sleep(300); await waitTap(d, 2000); await closeOv(d);
}
async function endFS() {
  const fs = G.fs; const baseBet = G.g.base * fs.cur.denom * fs.cur.mult;
  await sleep(600);
  const d = overlay(`<div class="rays"></div><div class="oval ov-${G.g.id}"><div class="o2">FREE GAMES 완료 · ${fs.done}회</div><div class="o1">TOTAL WIN</div><div class="bwAmt" style="margin:4px 0 0;font-size:96px">${fmt$(fs.total)}</div><div class="o2">베팅의 ${(fs.total / baseBet).toFixed(1)}배</div><div class="o3">터치해서 계속</div></div>`, 'ovalWrap'); if (G.g.id === 'tycoon') AU.say('Well done, tycoon!', .5, .95);
  if (fs.total > 0) { AU.win(3); FX.setFountain(30); setTimeout(() => FX.setFountain(0), 1800); }
  await sleep(400); await waitTap(d, 4000); await closeOv(d);
  clearFS(G.g.id); G.fs = null; G.hold = G.waiting = false; AU.music(G.g.id); await setFever(false); setDragonWild(null); setWin(fs.total); updateMeters(); setSpinBtn(); msg(idleMsg());
}

// ---- dragon: choice ----
function dragonChoice() {
  return new Promise(res => {
    const g = G.g; AU.feature();
    const d = overlay(`<div class="chTitle">CHOOSE YOUR FEATURE<br>용을 선택하세요<br><small style="font-size:30px;font-family:'Black Han Sans'">많이 돌릴까, 크게 곱할까?</small></div><div class="chRow">${g.choices.map((ch, i) => `
      <div class="ch ch-${ch.img}" data-i="${i}"><img src="${ASSETS[ch.img]}"><div class="sp">${ch.spins}<small>FREE GAMES · ${ch.ko}</small></div><div class="ml">×${ch.mults.join(' ×')}</div></div>`).join('')}</div>`, 'dchoice'); d.style.backgroundImage = bgUrl('d_bg');
    d.querySelectorAll('.ch').forEach(el => el.onclick = async () => {
      if (d.dataset.done) return; d.dataset.done = 1; AU.chime(); el.classList.add('sel');
      const r = el.getBoundingClientRect(); FX.sparkle(SW / 2, SH / 2, 50);
      await sleep(900); await closeOv(d); res(g.choices[+el.dataset.i]);
    });
  });
}
// ---- dragon: red envelope ----
async function envFeature(mult, baseBet) {
  const prize = r2(mult * baseBet); AU.feature();
  const d = overlay(`<div class="rays"></div><img src="${ASSETS.b_env}" style="width:300px;margin-bottom:30px;transition:transform .5s cubic-bezier(.2,1.6,.4,1);transform:scale(.2) rotate(-20deg)"><div class="fTitle" style="font-size:80px;opacity:0;transition:opacity .3s">×${mult}</div><div class="bwAmt" style="opacity:0;transition:opacity .3s">${fmt$(prize)}</div><div class="fSub" style="font-size:28px">홍바오 보너스!</div>`);
  const im = d.querySelector('img'); await sleep(60); im.style.transform = 'scale(1) rotate(0)';
  await sleep(600); im.classList.add('shake'); for (let i = 0; i < 6; i++) { AU.pop(); await sleep(130); }
  im.classList.remove('shake'); im.style.transform = 'scale(1.08)'; AU.thud(); FX.burst(SW / 2, SH / 2, 70, 1200); FX.confetti(SW / 2, SH / 2, 80);
  d.querySelector('.fTitle').style.opacity = 1; d.querySelector('.bwAmt').style.opacity = 1; AU.win(2);
  store.bal = r2(store.bal + prize); store.save(); setWin(r2(winShown + prize)); updateMeters();
  await sleep(500); await waitTap(d, 2600); await closeOv(d);
}

// ---- tycoon: board bonus ----
function tileRC(i) { if (i <= 6) return [6, 6 - i]; if (i <= 12) return [6 - (i - 6), 0]; if (i <= 18) return [0, i - 12]; return [i - 18, 6]; } // [row,col]
const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const FACE_ROT = { 1: [0, 0], 2: [0, -90], 3: [-90, 0], 4: [90, 0], 5: [0, 90], 6: [0, 180] };
function dieHTML() {
  const faces = [[1, 'translateZ(42px)'], [2, 'rotateY(90deg) translateZ(42px)'], [3, 'rotateX(90deg) translateZ(42px)'], [4, 'rotateX(-90deg) translateZ(42px)'], [5, 'rotateY(-90deg) translateZ(42px)'], [6, 'rotateY(180deg) translateZ(42px)']];
  return `<div class="die">${faces.map(([n, tr]) => `<div class="face" style="transform:${tr}">${Array.from({ length: 9 }, (_, k) => PIPS[n].includes(k) ? '<i></i>' : '<span></span>').join('')}</div>`).join('')}</div>`;
}
async function boardBonus(scatN, c) {
  const g = G.g, realBet = g.base * c.denom * c.mult, baseBet = realBet * (g.boardScale || 1); const b = LOGIC.boardInit(g, scatN); AU.music('tycoonFree');
  AU.feature(); await banner('BOARD BONUS', `주사위 ${b.rolls}번 굴리기!<br><small style="font-size:28px">땅을 밟으면 상금 · 다시 밟으면 집→호텔로 업그레이드</small>`, 2600);
  const size = portrait ? Math.min(SW - 24, SH - 360) : SH - 110;
  const tiles = g.board.map((sp, i) => {
    const [r, cc] = tileRC(i); let cls = 'tile', inner = '';
    if (sp.t === 'prop') inner = `<div class="band" style="background:${sp.c}"></div><div class="tn">${sp.n}</div><div class="tv">${fmt$(sp.v * baseBet)}</div><div class="hs"></div>`;
    else if (sp.t === 'start') { cls += ' corner'; inner = `<div class="big">START</div><div>출발 +${g.passStart}×</div>`; }
    else if (sp.t === 'jail') { cls += ' corner'; inner = `<div class="big">JAIL</div><div>방문</div>`; }
    else if (sp.t === 'parking') { cls += ' corner'; inner = `<div class="big">FREE</div><div>+${sp.v} 프리게임</div>`; }
    else if (sp.t === 'gojail') { cls += ' corner'; inner = `<div class="big">GO TO<br>JAIL</div>`; }
    else if (sp.t === 'chance') { cls += ' chance'; inner = `<div class="q">?</div><div>찬스</div>`; }
    else if (sp.t === 'free') { cls += ' free'; inner = `<div class="tv" style="color:#fff">+${sp.v}</div><div>프리게임</div>`; }
    else if (sp.t === 'cash') { cls += ' cash'; inner = `<div class="tv">${fmt$(sp.v * baseBet)}</div><div>보너스</div>`; }
    return `<div class="${cls}" data-i="${i}" style="grid-row:${r + 1};grid-column:${cc + 1}">${inner}</div>`;
  }).join('');
  AU.say('Welcome, tycoon!', .5, .95);
  const d = overlay(`<div class="bwon"><small>BONUS WON</small><b id="bWon">$0.00</b></div><div class="board" style="width:${size}px;height:${size}px">${tiles}
    <div class="bcenter"><div class="textlogo tycoon tl"><b>CITY TYCOON</b></div>
      <div class="binfo"><div><small>ROLLS</small><b id="bRolls">${b.rolls}</b></div><div><small>BONUS</small><b id="bTot">$0.00</b></div><div><small>MULTI</small><b id="bMul">×1</b></div><div><small>FREE</small><b id="bFree">0</b></div></div>
      <div class="dice">${dieHTML()}${dieHTML()}</div>
      <button class="rollBtn" id="rollBtn">주사위 굴리기</button></div>
    <img class="token" id="tok" src="${ASSETS.c_token}"></div>`);
  const board = d.querySelector('.board'), tok = d.querySelector('#tok'), btn = d.querySelector('#rollBtn');
  const tileEl = i => board.querySelector(`.tile[data-i="${i}"]`);
  const placeTok = (i) => { const t = tileEl(i); tok.style.left = (t.offsetLeft + t.offsetWidth / 2) + 'px'; tok.style.top = (t.offsetTop + t.offsetHeight / 2) + 'px'; };
  await sleep(30); placeTok(0);
  const dice = [...d.querySelectorAll('.die')]; let spinsAcc = [0, 0];
  const pop = (i, text) => { const t = tileEl(i); const p = document.createElement('div'); p.className = 'bpop big'; p.textContent = text; p.style.left = (t.offsetLeft + t.offsetWidth / 2) + 'px'; p.style.top = (t.offsetTop) + 'px'; board.appendChild(p); setTimeout(() => p.remove(), 1500); };
  const upd = () => { d.querySelector('#bWon').textContent = fmt$(b.total * b.mult * baseBet); d.querySelector('#bRolls').textContent = b.rolls; d.querySelector('#bTot').textContent = fmt$(b.total * baseBet); d.querySelector('#bMul').textContent = '×' + b.mult; d.querySelector('#bFree').textContent = b.free; };
  const boardToStage = (el) => { const br = board.getBoundingClientRect(), sr = stage.getBoundingClientRect(), s = sr.width / SW; const r = el.getBoundingClientRect(); return { x: (r.left + r.width / 2 - sr.left) / s, y: (r.top + r.height / 2 - sr.top) / s }; };
  while (b.rolls > 0) {
    btn.disabled = false; btn.textContent = `주사위 굴리기 (${b.rolls})`;
    if (G.auto) await Promise.race([sleep(1100), new Promise(r => btn.onclick = r)]); else await new Promise(r => btn.onclick = r);
    btn.disabled = true; AU.click();
    const ev = LOGIC.boardRoll(g, b);
    AU.dice();
    [ev.d1, ev.d2].forEach((v, k) => { spinsAcc[k] += 2; const [rx, ry] = FACE_ROT[v]; dice[k].style.transform = `rotateX(${rx + 360 * spinsAcc[k] + (k ? 720 : 0)}deg) rotateY(${ry + 360 * spinsAcc[k]}deg)`; });
    await sleep(1150);
    // move
    const steps = ev.d1 + ev.d2;
    for (let s = 1; s <= steps; s++) {
      const i = (ev.from + s) % g.board.length; placeTok(i); tok.classList.remove('hop'); void tok.offsetWidth; tok.classList.add('hop'); AU.step();
      if (i === 0 && s < steps) { pop(0, '+' + fmt$(g.passStart * baseBet)); AU.coin(); }
      await sleep(190);
    }
    const land = tileEl(ev.to); land.classList.remove('lit'); void land.offsetWidth; land.classList.add('lit');
    const zoom = !!(ev.prop || ev.cash || ev.chance); if (zoom) { board.style.transformOrigin = (land.offsetLeft + land.offsetWidth / 2) + 'px ' + (land.offsetTop + land.offsetHeight / 2) + 'px'; board.classList.add('zoom'); await sleep(450); }
    const P = boardToStage(land);
    if (ev.prop) { pop(ev.to, '+' + fmt$(ev.prop * baseBet)); AU.win(ev.lv >= 2 ? 2 : 1); FX.burst(P.x, P.y, 14 + ev.lv * 8, 700); { const hs = land.querySelector('.hs'); hs.textContent = ev.lv === 3 ? '🏨' : ev.lv === 2 ? '🏠🏠' : '🏠'; hs.classList.remove('pop'); void hs.offsetWidth; hs.classList.add('pop'); } if (ev.lv > 1) toast(ev.lv === 3 ? '호텔 건설! 3배' : '집 건설! 2배', 1000); }
    if (ev.cash) { pop(ev.to, '+' + fmt$(ev.cash * baseBet)); AU.win(1); FX.burst(P.x, P.y, 20, 800); }
    if (ev.start) { pop(ev.to, '+' + fmt$(g.passStart * baseBet)); AU.win(1); }
    if (ev.free) { pop(ev.to, `+${ev.free} FREE`); AU.chime(); FX.sparkle(P.x, P.y, 30, '120,200,255'); }
    if (ev.jail) { AU.thud(); toast('감옥으로!', 1000); await sleep(500); placeTok(6); }
    if (ev.chance) {
      AU.chime(); const t = { roll: '찬스: 주사위 +1회!', x2: '찬스: 보너스 배수 ×2!', cash5: '찬스: 보너스 ' + fmt$(5 * baseBet), free5: '찬스: 프리게임 +5회!' }[ev.chance];
      const cc = document.createElement('div'); cc.className = 'chanceCard'; cc.innerHTML = `<div class="in"><div class="f">?</div><div class="b"><b>CHANCE · 찬스</b><span>${t.replace('찬스: ', '')}</span></div></div>`; board.appendChild(cc);
      await sleep(450); cc.classList.add('flip'); AU.chime(); await sleep(1500); cc.remove();
      FX.sparkle(P.x, P.y, 40, '255,120,220'); if (ev.chance === 'cash5') pop(ev.to, '+' + fmt$(5 * baseBet));
    }
    upd(); await sleep(zoom ? 900 : 600); board.classList.remove('zoom'); if (zoom) await sleep(350);
  }
  const total = r2(b.total * b.mult * baseBet);
  btn.textContent = '보너스 종료'; await sleep(500);
  await closeOv(d);
  store.bal = r2(store.bal + total); store.save();
  const ratio = total / realBet;
  if (ratio >= 10) await bigWin(total, realBet);
  else { const d2 = overlay(`<div class="rays"></div><div class="fTitle" style="font-size:90px">보드 보너스</div><div class="bwAmt">${fmt$(total)}</div>${b.mult > 1 ? `<div class="fSub">배수 ×${b.mult} 적용</div>` : ''}<div class="fHint">터치해서 계속</div>`); AU.win(2); await sleep(300); await waitTap(d2, 2500); await closeOv(d2); }
  setWin(total); updateMeters(); if (!b.free) AU.music('tycoon');
  return b;
}

// ---------------- menus ----------------
function openDenom() {
  if (G.busy || G.fs) return; AU.click();
  const cols = ['#9e9e9e', '#e53935', '#43a047', '#1e88e5', '#8e24aa', '#fdd835', '#ff6f00', '#d81b60', '#212121'];
  const d = overlay(`<div class="sheet" style="width:auto;text-align:center"><h2>DENOMINATION · 코인 단위</h2><p style="margin-bottom:22px">1 크레딧의 가치를 고르세요 (실제 카지노와 같은 방식)</p><div class="denomRow">${DENOMS.map((v, i) => `<button class="dchip${i === G.di ? ' on' : ''}" data-i="${i}" style="--c:${cols[i]}">${fmtDen(v)}</button>`).join('')}</div></div>`);
  d.onclick = (e) => { const b = e.target.closest('.dchip'); if (b) { G.di = +b.dataset.i; store.setBet(G.g.id, { d: G.di, m: G.mi }); buildBetButtons(); updateMeters(); AU.coin(); } closeOv(d); };
}
function openPaytable() {
  AU.click(); const g = G.g, c = G.fs ? G.fs.cur : cur(), unit = c.denom * c.mult, bet = g.base * unit, ways = g.eval === 'ways', X = n => fmt$(r2(n * bet));
  const im = s => `<img src="${ASSETS[g.sym[s].img]}">`, nm = s => g.sym[s].name || ({ T: '10', N: '9' }[s] || s);
  const tb = (head, rows) => `<div class="tw"><table class="ptb"><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</table></div>`;
  const pay = (s, n) => { const v = g.sym[s].pay[n] * (g.payScale || 1); return `<b>${fmt$(r2(v * unit))}</b><small>베팅의 ${+(v / g.base).toFixed(2)}배</small>`; };
  const main = tb(['그림', '이름', '3개 맞으면', '4개 맞으면', '5개 맞으면'], g.paySyms.map(s => [im(s), nm(s), pay(s, 3), pay(s, 4), pay(s, 5)]));
  const how = ways
    ? `<ul><li><b>맨 왼쪽 릴부터 이어서</b> 같은 그림이 나오면 당첨이에요. 3개는 1~3번 릴, 4개는 1~4번 릴, 5개는 다섯 릴 전부예요. 위아래 위치는 상관없어요.</li><li>한 릴에 같은 그림이 여러 개면 길이 늘어요. 예) 1번 릴 1개 × 2번 릴 2개 × 3번 릴 1개 = 2길 → 표의 금액 × 2.</li></ul>`
    : `<ul><li>정해진 <b>20개 줄</b> 위에서 <b>맨 왼쪽 릴부터 이어서</b> 같은 그림이 나오면 당첨이에요. 3개는 1~3번 릴, 4개는 1~4번 릴, 5개는 다섯 릴 전부예요.</li><li>여러 줄이 맞으면 금액을 모두 더해요.</li></ul>`;
  const sc = n => `<b>${X(g.scatterPay[n])}</b><small>베팅의 ${g.scatterPay[n]}배</small>`, price = r2(bet * g.buyX);
  const body = {
    bison: () => `<h3>특수 그림</h3>${tb(['그림', '하는 일'], [[im('W'), '와일드(석양). 2·3·4번 릴에만 나와요. 금화를 뺀 모든 그림을 대신해요.'], [im('S'), '보너스 금화. 어느 자리든 3개 이상이면 보너스(프리게임)로 들어가요.']])}
      <h3>보너스 들어가기</h3>${tb(['금화', '프리게임 횟수', '바로 받는 상금'], [3, 4, 5].map(n => [n + '개', `<b>${g.fsAward[n]}회</b>`, sc(n)]))}
      <h3>보너스 중에 더 늘어나는 횟수</h3>${tb(['보너스 중 금화', '추가 횟수'], [['2개', `<b>+${g.retrig2}회</b>`], ...[3, 4, 5].map(n => [n + '개', `<b>+${g.fsAward[n]}회</b>`])])}
      <h3>보너스 와일드 배수</h3><ul><li>보너스에서 나오는 와일드는 <b>항상 ×2 아니면 ×3</b>이에요.</li><li>한 당첨에 와일드가 여러 개면 서로 곱해요. 예) ×2와 ×3 = ×6, 최대 ×3×3×3 = <b>×27</b>.</li></ul>
      <h3>황금 소 모으기</h3><p>보너스 중에 황금 소가 나오면 옆의 동물 칸이 채워지고, 다 차면 그 동물이 보너스가 끝날 때까지 전부 들소로 나와요.</p>${tb(['모은 황금 소', '들소로 바뀌는 동물'], g.headSteps.map(([k, a]) => [`<b>${k}마리</b>`, `${im(a)} ${nm(a)} → ${im('BI')} 들소`]))}`,
    dragon: () => `<h3>특수 그림</h3>${tb(['그림', '하는 일'], [[im('W'), '용 = 와일드. 2·3·4번 릴에만 나와요. 징과 홍바오를 뺀 모든 그림을 대신해요.'], [im('S'), '보너스 징. 어느 자리든 3개 이상이면 용을 고르고 프리게임으로 들어가요.'], [im('E'), '홍바오. 일반 게임에서 1번과 5번 릴에 같이 나오면 상금을 바로 줘요.']])}
      <h3>보너스 들어가기</h3>${tb(['징', '바로 받는 상금', '보너스'], [3, 4, 5].map(n => [n + '개', sc(n), '용 고르기 → 프리게임']))}
      <h3>용마다 다른 횟수와 배수</h3>${tb(['용', '프리게임 횟수', '배수(셋 중 하나)'], g.choices.map(h => [`<img src="${ASSETS[h.img]}"> ${h.ko}`, `<b>${h.spins}회</b>`, `<b>×${h.mults.join(' · ×')}</b>`]))}
      <ul><li>고른 용이 당첨에 끼면 <b>그 판 전체 당첨금에 배수를 한 번</b> 곱해요. 용이 여러 개여도 한 번만이에요.</li><li>예) 그 판 당첨금 $100에 ×8이면 $800.</li></ul>
      <h3>보너스 중에 더 늘어나는 횟수</h3>${tb(['보너스 중 징', '추가 횟수'], [['2개', `<b>+${g.retrig2}회</b>`], ['3개 이상', '<b>고른 용의 횟수만큼 다시</b> (예: 적룡이면 +10회)']])}
      <h3>홍바오 상금</h3>${tb(['당첨', '상금'], g.envPrizes.map(([m]) => [`베팅의 ${m}배`, `<b>${X(m)}</b>`]))}`,
    tycoon: () => { const q = g.boardScale, V = v => `<b>${X(v * q)}</b>`; return `<h3>특수 그림</h3>${tb(['그림', '하는 일'], [[im('W'), '와일드(금고). 2·3·4·5번 릴에 나와요. 주사위를 뺀 모든 그림을 대신해요.'], [im('S'), '보너스 주사위. 어느 자리든 3개 이상이면 보드 보너스로 들어가요.']])}
      <h3>보너스 들어가기</h3>${tb(['주사위 그림', '보드에서 굴리는 횟수', '바로 받는 상금'], [3, 4, 5].map(n => [n + '개', `<b>${g.rollsAward[n]}번</b>`, sc(n)]))}
      <h3>땅 상금</h3>${tb(['땅', '처음 밟으면', '두 번째(집)', '세 번째부터(호텔)'], g.board.filter(x => x.t === 'prop').map(x => [x.n, V(x.v), V(x.v * 2), V(x.v * 3)]))}
      <h3>다른 칸</h3>${tb(['칸', '받는 것'], [['START 지나가거나 도착', V(g.passStart)], ['현금 칸', V(g.board.find(x => x.t === 'cash').v)], ['FREE 칸', '프리게임 <b>+3회</b>'], ['주차장', '프리게임 <b>+5회</b>'], ['찬스 칸', `넷 중 하나: 주사위 +1번 · 보드 상금 ×2(최대 ×8) · ${V(5)} · 프리게임 +5회`], ['감옥으로', '감옥 칸으로 이동(상금 없음)']])}
      <h3>보드에서 모은 프리게임</h3><ul><li>보드가 끝나면 모은 횟수만큼 돌려요. 와일드가 나오면 <b>그 릴 전체가 와일드</b>로 덮여요.</li><li>프리게임 중 주사위 그림 2개 = <b>+${g.retrig2}회</b>, 3개 이상 = <b>+${g.retrig3}회</b>.</li></ul>`; },
  }[g.id]();
  const buy = { bison: () => `금화 3개로 들어간 것과 똑같이 <b>프리게임 ${g.fsAward[3]}회</b>로 시작해요.`, dragon: () => '바로 <b>용 고르기</b>로 가고, 고른 용의 횟수만큼 프리게임을 돌려요.', tycoon: () => `바로 <b>보드 보너스 ${g.rollsAward[3]}번 굴리기</b>로 가요.` }[g.id]();
  const d = overlay(`<div class="sheet"><button class="closeX">✕</button><h2>${g.title} · 배당표</h2><p style="text-align:center">지금 베팅 <b>${fmt$(c.bet)}</b> 기준 금액이에요. 베팅을 바꾸면 금액도 같이 바뀌어요.</p>
   <h3>그림별 당첨금${ways ? ' (한 길당)' : ' (한 줄당)'}</h3>${main}${how}${body}
   <h3>BONUS 바로 사기</h3>${tb(['가격', '사면 어떻게 되나'], [[`<b>${fmt$(price)}</b><small>베팅의 ${g.buyX}배</small>`, buy]])}<ul><li>보너스 그림이 나오기를 기다리지 않고 돈을 내고 바로 들어가는 거예요.</li><li>보너스 그림으로 바로 받는 상금은 없어요. 낸 돈보다 적게 딸 수도 있어요.</li></ul>
   <h3>나올 확률 (평균)</h3>${tb(['무엇', '얼마나 자주'], [['보너스 들어가기', `약 <b>${g.odds[0]}판</b>에 한 번`], ['베팅의 10배 이상 따기', `약 <b>${g.odds[1]}판</b>에 한 번`]])}
   <h3>큰 당첨 이름</h3>${tb(['이름', '당첨금'], [['BIG WIN', 10], ['HUGE WIN', 25], ['MASSIVE WIN', 50], ['STUNNING WIN', 100]].map(([a, m]) => [a, `베팅의 ${m}배 이상 (${X(m)}부터)`]))}
   <h3>돈</h3><ul><li>게임을 나갔다 와도 돈은 그대로예요. 돈이 떨어지면 바로 $10,000가 채워져요.</li><li>스핀을 누르면 천천히 돌고, STOP을 누르면 바로 멈춰요.</li><li>오토나 보너스 중에 STOP을 누르면 그 판에서 멈추고 더 돌지 않아요. 다시 누르면 이어서 돌아요. 멈춘 채로 로비에 나가도 남은 보너스는 저장돼요.</li></ul></div>`);
  d.querySelector('.closeX').onclick = () => closeOv(d);
}
function openMenu() {
  AU.click();
  const d = overlay(`<div class="sheet" style="width:min(700px,90%)"><button class="closeX">✕</button><h2>메뉴</h2>
    <button class="menuBtn" id="mSnd">${AU.muted ? '🔇 소리 켜기' : '🔊 소리 끄기'}</button>
    <button class="menuBtn" id="mMus">${AU.musicOn ? '🎵 배경음 끄기' : '🎵 배경음 켜기'}</button>
    <button class="menuBtn" id="mFull">⛶ 전체화면</button>
    <button class="menuBtn" id="mReset" style="background:linear-gradient(#c8902a,#6b4210)">💰 잔액을 $10,000로 다시 시작</button>
    <p style="text-align:center;margin-top:10px;font-size:17px;opacity:.7">가상 크레딧 게임입니다. 실제 돈은 오가지 않아요.</p></div>`);
  d.querySelector('.closeX').onclick = () => closeOv(d);
  d.querySelector('#mSnd').onclick = () => { AU.toggle(); closeOv(d); };
  d.querySelector('#mMus').onclick = () => { AU.toggleMusic(); closeOv(d); };
  d.querySelector('#mFull').onclick = () => { goFull(); closeOv(d); };
  d.querySelector('#mReset').onclick = () => { if (G.busy || G.fs) { toast('게임이 끝난 뒤에 할 수 있어요'); return; } store.bal = START; store.save(); updateMeters(); setWin(0); toast('잔액 $10,000'); closeOv(d); };
}
// STOP: 돌고 있으면 바로 멈추고, 오토·보너스도 거기서 멈춤(다시 누를 때까지 안 돎)
function tapSpin() {
  if (G.spinning) { if (G.auto) setAuto(false); if (G.fs) G.hold = true; slam(); return; }
  if (G.auto && !G.waiting) { setAuto(false); if (G.fs) G.hold = true; if (G.busy) { if (G.skip) G.skip(); } return; }
  if (!G.busy && G.fs && !G.waiting) { G.hold = true; return; } // 보너스 다음 판을 기다리는 짧은 사이
  doSpin();
}
// 진행 중인 보너스 저장: 멈추고 나가거나 앱을 꺼도 다음에 이어서
function saveFS() { const f = G.fs; try { localStorage.setItem('gs_fs_' + G.g.id, JSON.stringify({ left: f.left, done: f.done, total: f.total, choice: f.choice ? f.choice.key : null, cur: f.cur, heads: f.heads, conv: f.conv })); } catch (e) { } }
function clearFS(id) { try { localStorage.removeItem('gs_fs_' + id); } catch (e) { } }
async function resumeFS(g) {
  let s = null; try { s = JSON.parse(localStorage.getItem('gs_fs_' + g.id)); } catch (e) { }
  if (!s || !(s.left > 0) || !s.cur || !(s.cur.bet > 0)) return;
  const choice = s.choice ? g.choices.find(x => x.key === s.choice) : null; if (g.id === 'dragon' && !choice) return;
  G.busy = true; if (g.id === 'dragon') setDragonWild(choice);
  G.fs = { left: s.left, done: s.done, total: s.total, choice, cur: s.cur, heads: s.heads || 0, conv: s.conv || [] }; AU.music(g.id + 'Free');
  $('#mFSsub').textContent = choice ? `${choice.ko} ×${choice.mults.join('/')}` : g.id === 'bison' ? '와일드 ×2·×3 곱하기' : '확장 와일드';
  if (g.id === 'bison') buildHeads();
  setWin(s.total); await setFever(true); G.busy = false; G.waiting = true; setSpinBtn(); msg(`하던 보너스가 ${s.left}회 남았어요 · 누르면 이어서 돌아요`);
}
function setAuto(on) { G.auto = on; $('#bAuto').innerHTML = on ? 'STOP<small>자동 멈춤</small>' : 'AUTO<small>자동</small>'; $('#bAuto').classList.toggle('on', on); if (on && !G.busy) doSpin(); }

// ---------------- fullscreen ----------------
function goFull() {
  const el = document.documentElement;
  const rq = el.requestFullscreen || el.webkitRequestFullscreen;
  if (rq && !document.fullscreenElement && !document.webkitFullscreenElement) {
    try { const p = rq.call(el, { navigationUI: 'hide' }); if (p && p.then) p.then(() => { try { screen.orientation.lock('landscape').catch(() => { }); } catch (e) { } }).catch(() => { }); } catch (e) { }
  }
}

// ---------------- wiring ----------------
$('#bSpin').addEventListener('pointerdown', e => { e.preventDefault(); tapSpin(); });
$('#bAuto').onclick = () => { AU.click(); const off = G.auto; setAuto(!G.auto); if (off && G.fs) G.hold = true; if (off && G.spinning) slam(); };
$('#bDenom').onclick = openDenom;
$('#bBuy').onclick = openBuy;
$('#bInfo').onclick = openPaytable;
$('#bMenu').onclick = openMenu;
$('#bLobby').onclick = () => { if (G.busy || (G.fs && !G.waiting)) { toast('STOP으로 멈춘 뒤에 로비로 갈 수 있어요'); return; } AU.click(); setAuto(false); showLobby(); };
$('#fsBtn').onclick = goFull;
addEventListener('keydown', e => { if (e.code === 'Space' && G.g && !$('#game').classList.contains('hidden') && !$('#overlay').children.length) { e.preventDefault(); tapSpin(); } });
addEventListener('resize', () => setTimeout(fit, 60));
document.addEventListener('visibilitychange', () => { if (document.hidden) { AU.spinEnd(); AU.suspend(true); } else AU.suspend(false); });

// 용 게임: 만능 그림은 용 하나뿐. 보너스에서는 고른 색깔 용
function makeDragonArt() {
  const mk = (key, src, back, plate) => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
    if (back) { const g = x.createRadialGradient(128, 128, 10, 128, 128, 118); g.addColorStop(0, back[0]); g.addColorStop(1, back[1]); x.fillStyle = g; x.beginPath(); x.arc(128, 128, 112, 0, 7); x.fill(); }
    x.drawImage(IMG[src], 0, 0, 256, 256); plate(x); IMG[key] = c; ASSETS[key] = c.toDataURL('image/png');
  };
  const none = () => {}; // 글자 없이 용 그림 하나로
  mk('w_dragon', 'b_dragon', null, none);
  const B = { b_dyellow: ['#7a5a10', '#2a1c00'], b_dblue: ['#cfe6ff', '#1d4fa0'], b_dred: ['#ffe2a8', '#8a3a10'], b_dgreen: ['#f2ffd8', '#1f6a3a'], b_dpurple: ['#f0d8ff', '#4a1a7a'] };
  for (const k in B) mk('w' + k.slice(1), k, B[k], none);
  mk('b_pagoda', 'b_wild', null, x => { // 탑 그림의 WILD 글자를 福 현판으로 덮음
    const g = x.createLinearGradient(0, 146, 0, 206); g.addColorStop(0, '#c81a14'); g.addColorStop(1, '#7a0808'); x.fillStyle = g; x.strokeStyle = '#ffd76a'; x.lineWidth = 5; x.fillRect(62, 148, 132, 60); x.strokeRect(62, 148, 132, 60);
    x.font = '900 48px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffe08a'; x.fillText('福', 128, 180);
  });
}
function setDragonWild(choice) { GAMES.dragon.sym.W.img = choice ? 'w' + choice.img.slice(1) : 'w_dragon'; }

// Low-pay card symbols drawn like the real cabinets: flat bold coloured letters, no plate (measured from real footage 12-24)
const LOWCOL = { N: ['#d8ffb0', '#2fb52a', '#0b4a0a'], T: ['#ffd0c0', '#e0241b', '#5a0505'], J: ['#cfe4ff', '#1f5fe0', '#0a1f5a'], Q: ['#fff6b0', '#f2b81c', '#6a4300'], K: ['#ffe2b0', '#f07a12', '#5a2500'], A: ['#ffd0f0', '#e0308a', '#5a0a35'] };
const LOWTXT = { N: '9', T: '10', J: 'J', Q: 'Q', K: 'K', A: 'A' };
async function makeLowArt() {
  try { await Promise.race([Promise.all(["900 100px Cinzel", "100px 'Russo One'"].map(f => document.fonts.load(f))), sleep(2500)]); } catch (e) { }
  for (const gid of Object.keys(GAMES)) {
    const g = GAMES[gid];
    for (const s of Object.keys(g.sym)) {
      if (!LOWSYM.has(s) || !LOWCOL[s]) continue;
      const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
      const txt = LOWTXT[s], [hi, mid, lo] = LOWCOL[s];
      const font = gid === 'tycoon' ? "'Russo One', Arial Black, sans-serif" : "900 1px Cinzel, Georgia, serif";
      let fs = 230; const setF = () => x.font = gid === 'tycoon' ? `${fs}px 'Russo One', Arial Black, sans-serif` : `900 ${fs}px Cinzel, Georgia, serif`;
      x.textAlign = 'center'; x.textBaseline = 'alphabetic'; setF();
      { const m = x.measureText(txt), w = m.width * 1.16, h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent; fs = fs * Math.min(226 / w, 214 / h); setF(); }
      const m2 = x.measureText(txt), cx = 128, cy = 128 + (m2.actualBoundingBoxAscent - m2.actualBoundingBoxDescent) / 2;
      x.lineJoin = 'round';
      x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 10; x.shadowOffsetY = 6;
      x.lineWidth = gid === 'tycoon' ? 20 : 26; x.strokeStyle = '#1a0d02'; x.strokeText(txt, cx, cy);
      x.shadowColor = 'transparent';
      x.lineWidth = gid === 'tycoon' ? 12 : 17; x.strokeStyle = gid === 'tycoon' ? '#ffffff' : '#ffe9a8'; x.strokeText(txt, cx, cy);
      const gr = x.createLinearGradient(0, cy - fs * .72, 0, cy); gr.addColorStop(0, hi); gr.addColorStop(.35, mid); gr.addColorStop(.8, mid); gr.addColorStop(1, lo);
      x.lineWidth = gid === 'tycoon' ? 4 : 9; x.strokeStyle = gr; x.strokeText(txt, cx, cy); x.fillStyle = gr; x.fillText(txt, cx, cy);
      x.save(); x.globalCompositeOperation = 'source-atop'; const sh = x.createLinearGradient(0, cy - fs * .75, 0, cy - fs * .3); sh.addColorStop(0, 'rgba(255,255,255,.5)'); sh.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = sh; x.fillRect(0, 0, 256, cy - fs * .3); x.restore();
      const key = 'lo_' + gid + '_' + s; IMG[key] = c; ASSETS[key] = c.toDataURL('image/png'); g.sym[s].img = key;
    }
  }
}
async function boot() {
  await Promise.all(Object.entries(ASSETS).map(([k, src]) => new Promise(res => { const im = new Image(); im.onload = im.onerror = () => res(); im.src = src; IMG[k] = im; })));
  const tl = $('#tapLogo'); const nl = logoEl('lobby_logo', 'GRAND SLOTS', '그랜드 슬롯 카지노', ''); if (nl.tagName === 'IMG') nl.style.width = '600px'; else { nl.style.position = 'relative'; nl.style.left = 'auto'; nl.style.transform = 'none'; nl.style.fontSize = '90px'; } tl.replaceWith(nl);
  await makeLowArt(); makeDragonArt();
  buildLobby(); fit(); showLobby();
  $('#tapStart').addEventListener('pointerdown', () => { AU.init(); goFull(); $('#tapStart').remove(); AU.chime(); }, { once: true });
  requestAnimationFrame(frame);
  if ('serviceWorker' in navigator && location.protocol !== 'file:' && location.hostname !== 'localhost') navigator.serviceWorker.register('sw.js').catch(() => { });
}
boot();