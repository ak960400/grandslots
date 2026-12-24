// ===== 칸을 꽉 채우는 그림: 배경 + 테두리 없는 주인공을 칸 모양에 맞춰 그때그때 합성 =====
'use strict';
// k: 0이면 칸 안에 다 들어오게, 1이면 칸을 완전히 덮게. fx, fy: 꼭 보여야 하는 곳(0~1). a: 'b'면 바닥에 붙임
const TILE = {
  a_bison: { x: 'x_a_bison', bg: ['photo', 'a_bg', .30, .1, '#ff9a2e', .18], k: .42, fx: .62, fy: .36 },
  a_gold: { x: 'x_gold', bg: ['ray', '#fff2a0', '#e08a00', '#ffd23b'], k: .42, fx: .62, fy: .36 },
  a_cougar: { x: 'x_a_cougar', bg: ['ray', '#c8641a', '#2a0c02', '#ff9a3a'], k: .75, fx: .5, fy: .5, s: 1.12 },
  a_eagle: { x: 'x_a_eagle', bg: ['photo', 'a_bg', .02, 0, '#2a9ae0', .45], k: .35, fx: .52, fy: .34 },
  a_elk: { x: 'x_a_elk', bg: ['photo', 'a_bg', .5, .2, '#1f8a3a', .42], k: .3, fx: .62, fy: .5, a: 'b' },
  a_wolf: { x: 'x_a_wolf', bg: ['moon', '#fdf3c8', '#27408a', '#0a1238'], k: .4, fx: .62, fy: .3, a: 'b' },
  a_wild: { txt: 'WILD', bg: ['photo', 'a_bg', .36, .16, '#ff4a00', .2] },
  a_scatter: { x: 'x_a_scatter', bg: ['ray', '#ffe9a0', '#a8480a', '#fff6c8'], k: 0, fx: .5, fy: .5, s: 1.04 },
  b_pagoda: { x: 'x_b_pagoda', bg: ['ray', '#ffb347', '#8a1408', '#ffe08a'], k: .12, fx: .5, fy: .6, a: 'b' },
  b_phoenix: { x: 'x_b_phoenix', bg: ['ray', '#8a1a08', '#2a0202', '#ff6a1a'], k: .4, fx: .5, fy: .32, s: 1.06 },
  b_tiger: { x: 'x_b_tiger', bg: ['cloud', '#5a7ad8', '#101a5a', '#cfe0ff'], k: .72, fx: .5, fy: .48, s: 1.14 },
  b_koi: { x: 'x_b_koi', bg: ['water', '#2ac0c8', '#04404a', '#d8ffff'], k: .3, fx: .5, fy: .5, s: 1.05 },
  b_ingot: { x: 'x_b_ingot', bg: ['ray', '#d82a1a', '#4a0404', '#ffd76a'], k: .32, fx: .5, fy: .42 },
  b_scatter: { x: 'x_b_scatter', bg: ['ray', '#ffd76a', '#8a0c04', '#fff3b0'], k: 0, fx: .5, fy: .5, s: 1.04 },
  w_dragon: { x: 'x_b_dragon', bg: ['cloud', '#1f9a3a', '#02300e', '#ffe08a'], k: .45, fx: .42, fy: .45 },
  w_dred: { x: 'x_b_dred', bg: ['cloud', '#ffcf6a', '#a8480a', '#fff3c0'], k: .22, fx: .45, fy: .4, s: 1.05 },
  w_dblue: { x: 'x_b_dblue', bg: ['cloud', '#e8f4ff', '#6aa8e8', '#ffffff'], k: .22, fx: .6, fy: .35, s: 1.05 },
  w_dgreen: { x: 'x_b_dgreen', bg: ['cloud', '#fff6c0', '#d8a83a', '#ffffff'], k: .22, fx: .45, fy: .35, s: 1.05 },
  w_dpurple: { x: 'x_b_dpurple', bg: ['cloud', '#ffe6ff', '#b080e0', '#ffffff'], k: .22, fx: .45, fy: .35, s: 1.05 },
  w_dyellow: { x: 'x_b_dyellow', bg: ['cloud', '#1a7a34', '#04380f', '#ffe08a'], k: .3, fx: .55, fy: .35, s: 1.08 },
  c_tower: { x: 'x_c_tower', bg: ['sun', '#ffd1f0', '#b98aff', '#fff'], k: .1, fx: .5, fy: .4, a: 'b', s: 1.02 },
  c_yacht: { x: 'x_c_yacht', bg: ['sea', '#8fe4ff', '#1a9ae8', '#fff'], k: .3, fx: .5, fy: .5, s: .98 },
  c_car: { x: 'x_c_car', bg: ['sun', '#fff2a0', '#ffb03a', '#fff'], k: .3, fx: .45, fy: .5, s: .98 },
  c_cash: { x: 'x_c_cash', bg: ['sun', '#c8ffd0', '#3ad08a', '#fff'], k: .22, fx: .5, fy: .5, s: 1.02 },
  c_hotel: { x: 'x_c_hotel', bg: ['sun', '#a8ecff', '#4ab8ff', '#fff'], k: .22, fx: .45, fy: .5, s: .98 },
  c_wild: { x: 'x_c_wild', bg: ['sun', '#ffe36b', '#ff8a1a', '#fff'], k: .15, fx: .5, fy: .5, s: 1.06 },
  c_scatter: { x: 'x_c_scatter', bg: ['sun', '#ff9ad8', '#ff3a9a', '#fff'], k: 0, fx: .5, fy: .5, s: 1.02 },
};
const TCACHE = new Map();
function mixBg(x, w, h, b) {
  const [kind, c1, c2, c3] = b, R = Math.hypot(w, h);
  if (kind === 'photo') {
    const im = IMG[c1], s = Math.max(w / (im.width * .42), h / (im.height * .62)), sw = w / s, sh = h / s;
    x.drawImage(im, Math.min(im.width - sw, im.width * c2), Math.min(im.height - sh, im.height * c3), sw, sh, 0, 0, w, h);
    x.globalAlpha = b[5]; x.fillStyle = b[4]; x.fillRect(0, 0, w, h); x.globalAlpha = 1;
    const g = x.createRadialGradient(w / 2, h * .45, 5, w / 2, h * .45, R * .55); g.addColorStop(0, 'rgba(255,240,190,.5)'); g.addColorStop(1, 'rgba(255,220,150,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); return;
  }
  const g = x.createRadialGradient(w / 2, h * .48, 4, w / 2, h * .48, R * .58); g.addColorStop(0, c1); g.addColorStop(1, c2); x.fillStyle = g; x.fillRect(0, 0, w, h);
  if (kind === 'ray' || kind === 'sun') {
    x.save(); x.translate(w / 2, h * (kind === 'sun' ? .62 : .5)); x.globalAlpha = kind === 'sun' ? .42 : .2; x.fillStyle = c3; const n = kind === 'sun' ? 12 : 18;
    for (let i = 0; i < n; i++) { const a = i / n * 6.2832; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * R, Math.sin(a) * R); x.lineTo(Math.cos(a + 3.1416 / n) * R, Math.sin(a + 3.1416 / n) * R); x.fill(); }
    x.restore();
  } else if (kind === 'cloud' || kind === 'water') {
    x.save(); x.strokeStyle = c3; x.globalAlpha = .3; x.lineWidth = Math.max(2, h * .016); const q = SLOT.seeded(w + h | 0), u = Math.min(w, h) * .16;
    if (kind === 'water') for (let r = 0; r < 7; r++) { x.beginPath(); for (let i = 0; i <= w; i += 8) x.lineTo(i, h * (r + .5) / 7 + Math.sin(i / w * 14 + r * 1.7) * h * .03); x.stroke(); }
    else for (let i = 0; i < 9; i++) { const cx = q() * w, cy = q() * h; for (let k = 0; k < 3; k++) { x.beginPath(); x.arc(cx + k * u * .9, cy, u * (1 - k * .2), Math.PI, Math.PI * 2.1); x.stroke(); } }
    x.restore();
  } else if (kind === 'moon') {
    const m = Math.min(w, h) * .4; x.save(); x.shadowColor = '#fff3c0'; x.shadowBlur = m * .5; x.fillStyle = '#fff6d8'; x.beginPath(); x.arc(w * .56, h * .42, m, 0, 7); x.fill(); x.restore();
    x.fillStyle = 'rgba(190,170,120,.28)'; for (const [a, b2, r] of [[-.3, -.2, .2], [.25, .25, .16], [.1, -.4, .1]]) { x.beginPath(); x.arc(w * .56 + a * m, h * .42 + b2 * m, r * m, 0, 7); x.fill(); }
  } else if (kind === 'sea') {
    const s = x.createLinearGradient(0, h * .6, 0, h); s.addColorStop(0, '#1fb6ff'); s.addColorStop(1, '#0a5fc0'); x.fillStyle = s; x.fillRect(0, h * .66, w, h);
    x.strokeStyle = 'rgba(255,255,255,.65)'; x.lineWidth = 3; for (let r = 0; r < 3; r++) { x.beginPath(); for (let i = 0; i <= w; i += 6) x.lineTo(i, h * (.74 + r * .1) + Math.sin(i / 16 + r) * 3); x.stroke(); }
    x.fillStyle = 'rgba(255,255,255,.9)'; for (const [cx, cy, r] of [[.16, .2, .09], [.24, .17, .12], [.33, .21, .08], [.8, .14, .08], [.87, .17, .1]]) { x.beginPath(); x.arc(w * cx, h * cy, h * r, 0, 7); x.fill(); }
  }
}
function drawTile(x, key, w, h) {
  const t = TILE[key]; x.save(); x.beginPath(); x.rect(0, 0, w, h); x.clip(); mixBg(x, w, h, t.bg);
  x.imageSmoothingQuality = 'high';
  if (t.x) {
    const im = IMG[t.x], c0 = Math.min(w / im.width, h / im.height), c1 = Math.max(w / im.width, h / im.height), s = Math.min(c0 * 2.1, c0 + (c1 - c0) * t.k) * (t.s || 1), iw = im.width * s, ih = im.height * s;
    let ix = iw > w ? Math.max(w - iw, Math.min(0, w / 2 - iw * t.fx)) : (w - iw) / 2, iy = ih > h ? Math.max(h - ih, Math.min(0, h * .48 - ih * t.fy)) : t.a === 'b' ? h - ih : (h - ih) / 2;
    x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = h * .06; x.shadowOffsetY = h * .02; x.drawImage(im, ix, iy, iw, ih); x.shadowColor = 'transparent';
  }
  if (t.txt) {
    let fs = h * .56; const F = () => x.font = `900 ${fs}px Rye, 'Black Han Sans', Georgia, serif`; F(); const mw = x.measureText(t.txt).width; if (mw > w * .9) { fs *= w * .9 / mw; F(); }
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; const cy = h * .53;
    x.shadowColor = 'rgba(0,0,0,.7)'; x.shadowBlur = fs * .12; x.shadowOffsetY = fs * .06; x.lineWidth = fs * .2; x.strokeStyle = '#4a1000'; x.strokeText(t.txt, w / 2, cy); x.shadowColor = 'transparent';
    x.lineWidth = fs * .09; x.strokeStyle = '#fff3c0'; x.strokeText(t.txt, w / 2, cy); const g = x.createLinearGradient(0, cy - fs * .45, 0, cy + fs * .45); g.addColorStop(0, '#fff7b0'); g.addColorStop(.45, '#ffc21a'); g.addColorStop(.55, '#ff8a00'); g.addColorStop(1, '#ffe36b'); x.fillStyle = g; x.fillText(t.txt, w / 2, cy);
  }
  // 위쪽 광택 + 얇은 금테
  const gl = x.createLinearGradient(0, 0, 0, h); gl.addColorStop(0, 'rgba(255,255,255,.28)'); gl.addColorStop(.28, 'rgba(255,255,255,0)'); gl.addColorStop(.8, 'rgba(0,0,0,0)'); gl.addColorStop(1, 'rgba(0,0,0,.3)'); x.fillStyle = gl; x.fillRect(0, 0, w, h);
  const lw = Math.max(2, Math.min(w, h) * .022), b = x.createLinearGradient(0, 0, w, h); const C = key[0] === 'c' ? ['#ffffff', '#ffffff', '#e8f6ff'] : ['#fff3b0', '#c8801a', '#ffe08a']; C.forEach((c, i) => b.addColorStop(i / 2, c)); x.strokeStyle = b; x.lineWidth = lw * 2; x.strokeRect(0, 0, w, h);
  x.restore();
}
function tileFor(key, w, h) {
  w = Math.round(w); h = Math.round(h); const id = key + w + 'x' + h; let c = TCACHE.get(id); if (c) return c;
  if (TCACHE.size > 260) TCACHE.clear();
  c = document.createElement('canvas'); c.width = w; c.height = h; drawTile(c.getContext('2d'), key, w, h); TCACHE.set(id, c); return c;
}
// 배당표·동물 칸·뒤집기에서 쓰는 네모 그림
function makeTileArt() {
  // 황금 소
  { const s = IMG.x_a_bison, c = document.createElement('canvas'); c.width = s.width; c.height = s.height; const x = c.getContext('2d'); x.drawImage(s, 0, 0); const d = x.getImageData(0, 0, c.width, c.height), p = d.data;
    for (let i = 0; i < p.length; i += 4) { const l = Math.min(1, Math.pow((p[i] * .4 + p[i + 1] * .4 + p[i + 2] * .2) / 255, .55) * 1.15); p[i] = 110 + 145 * l; p[i + 1] = 50 + 190 * l; p[i + 2] = 150 * l * l * l; } x.putImageData(d, 0, 0); IMG.x_gold = c; }
  // 탑의 WILD 글자는 福 현판으로 덮음
  { const s = IMG.x_b_wild, c = document.createElement('canvas'), W = c.width = s.width, H = c.height = s.height, x = c.getContext('2d'); x.drawImage(s, 0, 0);
    const g = x.createLinearGradient(0, H * .69, 0, H * .97); g.addColorStop(0, '#c81a14'); g.addColorStop(1, '#7a0808'); x.fillStyle = g; x.strokeStyle = '#ffd76a'; x.lineWidth = 8; x.fillRect(W * .17, H * .69, W * .64, H * .28); x.strokeRect(W * .17, H * .69, W * .64, H * .28);
    x.font = `900 ${H * .23 | 0}px serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffe08a'; x.fillText('福', W * .49, H * .84); IMG.x_b_pagoda = c; }
  for (const gid in GAMES) for (const s in GAMES[gid].sym) { const S = GAMES[gid].sym[s]; if (TILE[S.img]) ASSETS['t_' + S.img] = tileFor(S.img, 280, 210).toDataURL('image/jpeg', .88); }
  for (const k of ['w_dred', 'w_dblue', 'w_dgreen', 'w_dpurple', 'w_dyellow', 'a_gold']) ASSETS['t_' + k] = tileFor(k, 280, 210).toDataURL('image/jpeg', .88);
}
const pic = S => ASSETS['t_' + S.img] || ASSETS[S.img];

// ===== 배경: 평소와 프리게임이 한눈에 다르게 =====
function bisonBg(free) {
  const c = document.createElement('canvas'); c.width = 1376; c.height = 768; const x = c.getContext('2d'); x.drawImage(IMG.a_bg, 0, 0);
  const g = x.createLinearGradient(0, 0, 0, 768);
  if (!free) { // 한낮의 조용한 황야
    x.globalCompositeOperation = 'color'; g.addColorStop(0, '#4aa8ee'); g.addColorStop(.42, '#8fd0f6'); g.addColorStop(.6, '#d89a5a'); g.addColorStop(1, '#c8a24a'); x.fillStyle = g; x.fillRect(0, 0, 1376, 768);
    x.globalCompositeOperation = 'soft-light'; x.fillStyle = 'rgba(255,255,255,.55)'; x.fillRect(0, 0, 1376, 768); x.globalCompositeOperation = 'screen'; x.fillStyle = 'rgba(90,120,140,.28)'; x.fillRect(0, 0, 1376, 400);
  } else { // 불타는 노을
    x.globalCompositeOperation = 'overlay'; g.addColorStop(0, '#7a0a30'); g.addColorStop(.5, '#ff3a00'); g.addColorStop(1, '#5a0800'); x.fillStyle = g; x.fillRect(0, 0, 1376, 768);
    x.globalCompositeOperation = 'color'; x.globalAlpha = .45; x.fillStyle = '#ff2a00'; x.fillRect(0, 0, 1376, 768);
  }
  return c.toDataURL('image/jpeg', .86);
}
function tycoonDayBg() { // 장난감 같은 낮의 도시
  const c = document.createElement('canvas'); c.width = 1600; c.height = 900; const x = c.getContext('2d'), R = SLOT.seeded(12);
  const g = x.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, '#38b6ff'); g.addColorStop(.6, '#b8ecff'); g.addColorStop(1, '#fff4c8'); x.fillStyle = g; x.fillRect(0, 0, 1600, 900);
  x.save(); x.translate(1330, 150); x.globalAlpha = .35; x.fillStyle = '#fff6a0'; for (let i = 0; i < 14; i++) { x.rotate(6.2832 / 14); x.beginPath(); x.moveTo(0, 0); x.lineTo(900, -90); x.lineTo(900, 90); x.fill(); } x.globalAlpha = 1; x.fillStyle = '#ffe14a'; x.beginPath(); x.arc(0, 0, 80, 0, 7); x.fill(); x.restore();
  for (let i = 0; i < 9; i++) { const cx = R() * 1600, cy = 60 + R() * 300, s = 26 + R() * 34; x.fillStyle = 'rgba(255,255,255,.92)'; for (const [a, b, r] of [[-1.3, .2, .8], [0, -.2, 1.15], [1.2, .15, .85], [0, .4, .9]]) { x.beginPath(); x.arc(cx + a * s, cy + b * s, r * s, 0, 7); x.fill(); } }
  const P = ['#ff8ab8', '#ffd24a', '#6ad8a0', '#8a9aff', '#ff9a5a', '#5ad0f0', '#c88aff'];
  for (const [base, a] of [[330, .5], [230, 1]]) { let X = -10; x.globalAlpha = a; while (X < 1600) { const w = 70 + R() * 90, h = base * (.6 + R() * .8), y = 900 - h, col = P[Math.floor(R() * 7)]; x.fillStyle = col; x.beginPath(); x.roundRect(X, y, w, h + 20, 14); x.fill(); x.fillStyle = 'rgba(255,255,255,.75)'; for (let yy = y + 20; yy < 880; yy += 34) for (let xx = X + 14; xx < X + w - 22; xx += 28) { x.beginPath(); x.roundRect(xx, yy, 15, 19, 4); x.fill(); } if (R() < .4) { x.fillStyle = '#fff'; x.fillRect(X + w / 2 - 3, y - 34, 6, 34); x.fillStyle = '#ff3a6a'; x.beginPath(); x.moveTo(X + w / 2 + 3, y - 34); x.lineTo(X + w / 2 + 36, y - 23); x.lineTo(X + w / 2 + 3, y - 12); x.fill(); } X += w + 6; } }
  return c.toDataURL('image/jpeg', .88);
}
