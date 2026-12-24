// ===== GRAND SLOTS : math engine (shared by game + simulator) =====
'use strict';
const SLOT = (() => {
  const mod = (a, n) => ((a % n) + n) % n;
  function seeded(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  const rnd = () => Math.random();
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
  function wpick(table) { // [[value, weight],...]
    let tot = 0; for (const t of table) tot += t[1];
    let x = rnd() * tot;
    for (const t of table) { x -= t[1]; if (x < 0) return t[0]; }
    return table[table.length - 1][0];
  }

  // build a reel strip; specials (scatter/bonus) kept >= gap apart
  function buildStrip(counts, seed, specials, gap) {
    const base = [];
    for (const [s, n] of Object.entries(counts)) for (let i = 0; i < n; i++) base.push(s);
    const r = seeded(seed);
    for (let attempt = 0; attempt < 500; attempt++) {
      const a = base.slice();
      for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
      let ok = true;
      for (let i = 0; i < a.length && ok; i++) {
        if (!specials.includes(a[i])) continue;
        for (let d = 1; d < gap; d++) if (specials.includes(a[mod(i + d, a.length)])) { ok = false; break; }
      }
      if (ok) return a;
    }
    return base;
  }

  function prepare(g) {
    g.strips = g.reels.map((c, i) => buildStrip(c, g.seed + i * 7919, g.specials || [], g.gap || g.rows));
    if (g.freeReels) g.freeStrips = g.freeReels.map((c, i) => buildStrip(c, g.seed + 100 + i * 7919, g.specials || [], g.gap || g.rows));
    g.paySyms = Object.keys(g.sym).filter(s => g.sym[s].pay);
    g.totalCredits = (mult) => g.base * mult;
    return g;
  }

  function spinGrid(g, free, conv) {
    const strips = free && g.freeStrips ? g.freeStrips : g.strips;
    const stops = strips.map(st => Math.floor(rnd() * st.length));
    // 들소: 돌릴 때마다 릴마다 세로 칸 수가 3~8칸으로 바뀜
    const grid = stops.map((s, c) => { const col = [], rows = g.mega ? wpick(free ? g.megaFree : g.mega) : g.rows; for (let r = 0; r < rows; r++) col.push(strips[c][mod(s + r, strips[c].length)]); return col; });
    const golds = [];
    if (free && g.goldP) grid.forEach((col, c) => col.forEach((x, r) => { if (x === 'BI' && rnd() < g.goldP) golds.push([c, r]); }));
    if (conv && conv.length) grid.forEach(col => col.forEach((x, r) => { if (conv.includes(x)) col[r] = 'BI'; }));
    return { stops, grid, golds };
  }

  // ---- ways evaluation ----
  // opt.wm : multiplier per cell for wilds (mode 'product'), opt.single : one multiplier for ways containing a wild
  function evalWays(g, grid, opt = {}) {
    const wins = [];
    for (const s of g.paySyms) {
      let n = 0, ways = 1, waysNat = 1, prodSum = 1; const cells = [];
      for (let c = 0; c < g.cols; c++) {
        let nat = 0, wc = 0, ws = 0; const cc = [];
        for (let r = 0; r < grid[c].length; r++) {
          const x = grid[c][r];
          if (x === s) { nat++; cc.push([c, r]); }
          else if (x === g.wild) { wc++; ws += opt.wm ? opt.wm[c][r] : 1; cc.push([c, r]); }
        }
        if (nat + wc === 0) break;
        n++; cells.push(...cc); ways *= (nat + wc); waysNat *= nat; prodSum *= (nat + ws);
      }
      const pay = g.sym[s].pay[n];
      if (!pay) continue;
      let eff = ways;
      if (opt.wm) eff = prodSum;
      else if (opt.single) eff = waysNat + opt.single * (ways - waysNat);
      wins.push({ s, n, ways, eff, cells, credits: pay * eff });
    }
    return wins;
  }

  // ---- line evaluation ----
  function evalLines(g, grid) {
    const wins = [];
    g.lines.forEach((ln, li) => {
      let s = null, n = 0; const cells = [];
      for (let c = 0; c < g.cols; c++) {
        const x = grid[c][ln[c]];
        if (x === g.scatter) break;
        if (s === null) { if (x === g.wild) { cells.push([c, ln[c]]); n++; continue; } s = x; }
        if (x === s || x === g.wild) { cells.push([c, ln[c]]); n++; } else break;
      }
      if (s === null) s = g.wild;
      const pay = g.sym[s] && g.sym[s].pay && g.sym[s].pay[n];
      if (pay) wins.push({ s, n, line: li, cells: cells.slice(0, n), credits: pay, eff: 1 });
    });
    return wins;
  }

  function countSym(grid, s) {
    const cells = [];
    grid.forEach((col, c) => col.forEach((x, r) => { if (x === s) cells.push([c, r]); }));
    return cells;
  }

  return { mod, seeded, rnd, pick, wpick, prepare, spinGrid, evalWays, evalLines, countSym };
})();

// ================= GAME DEFINITIONS =================
const GAMES = {};

// ---------- A : CANYON COLOSSUS (bison, 5 reels x 3~8 rows, 243~32768 ways) ----------
GAMES.bison = SLOT.prepare({
  id: 'bison', title: 'CANYON COLOSSUS', ko: '캐니언 콜로서스', rows: 4, cols: 5, eval: 'ways', base: 40, seed: 1101, gap: 8,
  megaFree: [[3, 20], [4, 34], [5, 24], [6, 12], [7, 6], [8, 4]],
  mega: [[3, 18], [4, 27], [5, 23], [6, 16], [7, 10], [8, 6]],
  wild: 'W', scatter: 'S', specials: ['S'],
  sym: {
    BI: { img: 'a_bison', name: '들소', pay: { 3: 40, 4: 120, 5: 400 } },
    EA: { img: 'a_eagle', name: '독수리', pay: { 3: 25, 4: 80, 5: 250 } },
    CO: { img: 'a_cougar', name: '퓨마', pay: { 3: 20, 4: 60, 5: 200 } },
    WO: { img: 'a_wolf', name: '늑대', pay: { 3: 15, 4: 50, 5: 150 } },
    EL: { img: 'a_elk', name: '엘크', pay: { 3: 12, 4: 40, 5: 120 } },
    A: { img: 'a_A', pay: { 3: 8, 4: 20, 5: 80 } },
    K: { img: 'a_K', pay: { 3: 8, 4: 20, 5: 80 } },
    Q: { img: 'a_Q', pay: { 3: 5, 4: 15, 5: 60 } },
    J: { img: 'a_J', pay: { 3: 5, 4: 15, 5: 60 } },
    T: { img: 'a_10', pay: { 3: 4, 4: 10, 5: 50 } },
    N: { img: 'a_9', pay: { 3: 4, 4: 10, 5: 50 } },
    W: { img: 'a_wild', name: 'WILD' },
    S: { img: 'a_scatter', name: 'BONUS' },
  },
  reels: [
    { BI: 4, EA: 4, CO: 5, WO: 5, EL: 6, A: 7, K: 7, Q: 8, J: 8, T: 9, N: 9, S: 3 },
    { BI: 4, EA: 4, CO: 5, WO: 5, EL: 6, A: 7, K: 7, Q: 8, J: 8, T: 9, N: 9, S: 3, W: 3 },
    { BI: 4, EA: 4, CO: 5, WO: 5, EL: 6, A: 7, K: 7, Q: 8, J: 8, T: 9, N: 9, S: 3, W: 3 },
    { BI: 4, EA: 4, CO: 5, WO: 5, EL: 6, A: 7, K: 7, Q: 8, J: 8, T: 9, N: 9, S: 3, W: 3 },
    { BI: 4, EA: 4, CO: 5, WO: 5, EL: 6, A: 7, K: 7, Q: 8, J: 8, T: 9, N: 9, S: 3 },
  ],
  fsAward: { 3: 8, 4: 15, 5: 20 }, scatterPay: { 3: 2, 4: 10, 5: 20 }, // scatter pay x total bet
  retrig2: 5, payScale: 0.27, payScaleFree: 0.27, goldP: 0.22, odds: [20, 29], hotP: 1 / 70, missP: .5, missFree: .6, buyX: 50,
  headSteps: [[4, 'EA'], [7, 'CO'], [13, 'WO'], [15, 'EL']], // 황금 소머리 누적 → 그 동물이 들소로
  freeReels: [0, 1, 2, 3, 4].map(i => Object.assign({ BI: 4, EA: 4, CO: 5, WO: 5, EL: 6, A: 7, K: 7, Q: 8, J: 8, T: 9, N: 9, S: i % 2 ? 1 : 2 }, i > 0 && i < 4 ? { W: 3 } : {})),
});

// ---------- B : JADE DRAGON FORTUNE (5x3, 243 ways) ----------
GAMES.dragon = SLOT.prepare({
  id: 'dragon', title: 'JADE DRAGON FORTUNE', ko: '제이드 드래곤 포춘', rows: 3, cols: 5, eval: 'ways', base: 30, seed: 2202,
  wild: 'W', scatter: 'S', specials: ['S'],
  sym: {
    DR: { img: 'b_pagoda', name: '보탑', pay: { 3: 50, 4: 150, 5: 800 } },
    PH: { img: 'b_phoenix', name: '봉황', pay: { 3: 30, 4: 100, 5: 400 } },
    TI: { img: 'b_tiger', name: '백호', pay: { 3: 25, 4: 80, 5: 300 } },
    KO: { img: 'b_koi', name: '잉어', pay: { 3: 20, 4: 60, 5: 200 } },
    IN: { img: 'b_ingot', name: '금괴', pay: { 3: 15, 4: 50, 5: 150 } },
    A: { img: 'b_A', pay: { 3: 10, 4: 25, 5: 100 } },
    K: { img: 'b_K', pay: { 3: 10, 4: 25, 5: 100 } },
    Q: { img: 'b_Q', pay: { 3: 5, 4: 20, 5: 80 } },
    J: { img: 'b_J', pay: { 3: 5, 4: 20, 5: 80 } },
    T: { img: 'b_10', pay: { 3: 5, 4: 15, 5: 60 } },
    N: { img: 'b_9', pay: { 3: 5, 4: 15, 5: 60 } },
    W: { img: 'w_dragon', name: 'WILD' },
    S: { img: 'b_scatter', name: 'BONUS' },
  },
  reels: [
    { DR: 3, PH: 4, TI: 4, KO: 5, IN: 5, A: 6, K: 6, Q: 7, J: 7, T: 8, N: 8, S: 4 },
    { DR: 3, PH: 4, TI: 4, KO: 5, IN: 5, A: 6, K: 6, Q: 7, J: 7, T: 8, N: 8, S: 4, W: 2 },
    { DR: 3, PH: 4, TI: 4, KO: 5, IN: 5, A: 6, K: 6, Q: 7, J: 7, T: 8, N: 8, S: 4, W: 2 },
    { DR: 3, PH: 4, TI: 4, KO: 5, IN: 5, A: 6, K: 6, Q: 7, J: 7, T: 8, N: 8, S: 4, W: 2 },
    { DR: 3, PH: 4, TI: 4, KO: 5, IN: 5, A: 6, K: 6, Q: 7, J: 7, T: 8, N: 8, S: 4 },
  ],
  scatterPay: { 3: 2, 4: 10, 5: 50 }, payScale: 0.95, retrig2: 2, odds: [25, 28], buyX: 50, hotP: 1 / 70, missP: .3, missFree: .6,
  freeReels: [
    { DR: 3, PH: 4, TI: 4, KO: 5, IN: 5, A: 6, K: 6, Q: 7, J: 7, T: 8, N: 8, S: 2 },
    { DR: 3, PH: 4, TI: 4, KO: 5, IN: 5, A: 6, K: 6, Q: 7, J: 7, T: 8, N: 8, S: 2, W: 3 },
    { DR: 3, PH: 4, TI: 4, KO: 5, IN: 5, A: 6, K: 6, Q: 7, J: 7, T: 8, N: 8, S: 2, W: 3 },
    { DR: 3, PH: 4, TI: 4, KO: 5, IN: 5, A: 6, K: 6, Q: 7, J: 7, T: 8, N: 8, S: 2, W: 3 },
    { DR: 3, PH: 4, TI: 4, KO: 5, IN: 5, A: 6, K: 6, Q: 7, J: 7, T: 8, N: 8, S: 2 },
  ],
  choices: [
    { key: 'yellow', img: 'b_dyellow', ko: '황룡', spins: 25, mults: [2, 3, 5] },
    { key: 'blue', img: 'b_dblue', ko: '청룡', spins: 15, mults: [3, 5, 8] },
    { key: 'red', img: 'b_dred', ko: '적룡', spins: 10, mults: [5, 8, 10] },
    { key: 'green', img: 'b_dgreen', ko: '녹룡', spins: 8, mults: [10, 15, 30] },
    { key: 'purple', img: 'b_dpurple', ko: '자룡', spins: 5, mults: [15, 30, 40] },
  ],
});

// ---------- C : CITY TYCOON (5x3, 20 lines, board bonus) ----------
GAMES.tycoon = SLOT.prepare({
  id: 'tycoon', title: 'CITY TYCOON', ko: '시티 타이쿤', rows: 3, cols: 5, eval: 'lines', base: 20, seed: 3303,
  wild: 'W', scatter: 'S', specials: ['S'],
  sym: {
    TO: { img: 'c_tower', name: '빌딩', pay: { 3: 50, 4: 150, 5: 750 } },
    YA: { img: 'c_yacht', name: '요트', pay: { 3: 30, 4: 100, 5: 400 } },
    CA: { img: 'c_car', name: '스포츠카', pay: { 3: 25, 4: 75, 5: 250 } },
    CS: { img: 'c_cash', name: '돈가방', pay: { 3: 20, 4: 60, 5: 200 } },
    HO: { img: 'c_hotel', name: '호텔', pay: { 3: 15, 4: 50, 5: 150 } },
    A: { img: 'c_A', pay: { 3: 10, 4: 25, 5: 100 } },
    K: { img: 'c_K', pay: { 3: 10, 4: 25, 5: 100 } },
    Q: { img: 'c_Q', pay: { 3: 5, 4: 15, 5: 75 } },
    T: { img: 'c_10', pay: { 3: 5, 4: 15, 5: 75 } },
    W: { img: 'c_wild', name: 'WILD' },
    S: { img: 'c_scatter', name: 'BONUS' },
  },
  reels: [
    { TO: 3, YA: 4, CA: 4, CS: 5, HO: 5, A: 6, K: 6, Q: 8, T: 9, S: 4 },
    { TO: 3, YA: 4, CA: 4, CS: 5, HO: 5, A: 6, K: 6, Q: 8, T: 9, S: 3, W: 2 },
    { TO: 3, YA: 4, CA: 4, CS: 5, HO: 5, A: 6, K: 6, Q: 8, T: 9, S: 3, W: 2 },
    { TO: 3, YA: 4, CA: 4, CS: 5, HO: 5, A: 6, K: 6, Q: 8, T: 9, S: 3, W: 2 },
    { TO: 3, YA: 4, CA: 4, CS: 5, HO: 5, A: 6, K: 6, Q: 8, T: 9, S: 4, W: 2 },
  ],
  lines: [[1, 1, 1, 1, 1], [0, 0, 0, 0, 0], [2, 2, 2, 2, 2], [0, 1, 2, 1, 0], [2, 1, 0, 1, 2], [0, 0, 1, 2, 2], [2, 2, 1, 0, 0], [1, 0, 0, 0, 1], [1, 2, 2, 2, 1], [1, 0, 1, 2, 1],
  [1, 2, 1, 0, 1], [0, 1, 1, 1, 0], [2, 1, 1, 1, 2], [0, 1, 0, 1, 0], [2, 1, 2, 1, 2], [1, 1, 0, 1, 1], [1, 1, 2, 1, 1], [0, 0, 2, 0, 0], [2, 2, 0, 2, 2], [0, 2, 2, 2, 0]],
  scatterPay: { 3: 2, 4: 5, 5: 20 }, payScale: 0.95, retrig2: 2, retrig3: 5, odds: [22, 17], buyX: 50, hotP: 1 / 70, missP: .4, missFree: .6, boardScale: 0.65, mults: [1, 2, 5, 10, 20], rollsAward: { 3: 4, 4: 5, 5: 6 },
  // board: 24 spaces clockwise from START (index 0 = bottom-right corner in UI)
  board: [
    { t: 'start' }, { t: 'prop', v: 2, c: '#8B4513', n: '골목' }, { t: 'prop', v: 2, c: '#8B4513', n: '시장' }, { t: 'free', v: 3 }, { t: 'prop', v: 3, c: '#4FC3F7', n: '공원' }, { t: 'prop', v: 3, c: '#4FC3F7', n: '호수' },
    { t: 'jail' }, { t: 'prop', v: 4, c: '#E91E63', n: '극장' }, { t: 'chance' }, { t: 'prop', v: 5, c: '#FF9800', n: '광장' }, { t: 'prop', v: 5, c: '#FF9800', n: '항구' }, { t: 'cash', v: 8 },
    { t: 'parking', v: 5 }, { t: 'prop', v: 6, c: '#F44336', n: '공항' }, { t: 'chance' }, { t: 'prop', v: 8, c: '#FFEB3B', n: '타워' }, { t: 'prop', v: 8, c: '#FFEB3B', n: '호텔' }, { t: 'free', v: 3 },
    { t: 'gojail' }, { t: 'prop', v: 10, c: '#4CAF50', n: '은행' }, { t: 'prop', v: 12, c: '#4CAF50', n: '증권가' }, { t: 'chance' }, { t: 'prop', v: 15, c: '#1E3A8A', n: '펜트하우스' }, { t: 'prop', v: 20, c: '#1E3A8A', n: '리조트' },
  ],
  passStart: 5,
  chance: [['roll', 30], ['x2', 20], ['cash5', 30], ['free5', 20]],
});

// ================= FEATURE LOGIC (pure) =================
const LOGIC = {
  // 일반 게임 한 판. hotP 확률로 '대박 판'(베팅의 10~80배)이 나올 때까지 다시 뽑음
  rollBase(g) {
    if (g.hotP && SLOT.rnd() < g.hotP) for (let i = 0; i < 6000; i++) {
      const s = SLOT.spinGrid(g, false), r = LOGIC.evaluate(g, s.grid, {}), x = r.credits / g.base;
      if (x >= 10 && x <= 80 && r.scat.length < 3) return s;
    }
    return LOGIC.thin(g, () => SLOT.spinGrid(g, false), g.missP, {});
  },
  // 프리게임 한 판
  rollFree(g, conv) {
    return LOGIC.thin(g, () => SLOT.spinGrid(g, true, conv), g.missFree, { free: true, choice: { mults: [1] } });
  },
  // 당첨 횟수 줄이기: 당첨된 판 중 p 비율을 꽝으로 다시 뽑음. 보너스 그림 수와 황금 소 수는 그대로 지켜서 진입·추가 횟수는 안 바뀜
  thin(g, roll, p, ctx) {
    const s = roll(); if (!p) return s;
    const r = LOGIC.evaluate(g, s.grid, ctx); if (!r.credits || SLOT.rnd() >= p) return s;
    for (let i = 0; i < 3000; i++) {
      const t = roll(); if (t.golds.length !== s.golds.length || SLOT.countSym(t.grid, g.scatter).length !== r.scat.length) continue;
      if (!LOGIC.evaluate(g, t.grid, ctx).credits) return t;
    }
    return s;
  },
  // evaluate a finished grid -> wins / feature info. ctx: {free, fs:{...}}
  evaluate(g, grid, ctx = {}) {
    const res = { wins: [], credits: 0, scat: SLOT.countSym(grid, g.scatter), extra: {} };
    if (g.id === 'bison') {
      let wm = null;
      if (ctx.free) {
        wm = grid.map(col => col.map(x => x !== 'W' ? 1 : SLOT.rnd() < 0.5 ? 2 : 3)); // 보너스 와일드는 항상 ×2 또는 ×3
        res.extra.wm = wm;
      }
      res.wins = SLOT.evalWays(g, grid, wm ? { wm } : {});
    } else if (g.id === 'dragon') {
      if (ctx.free) {
        const m = SLOT.pick(ctx.choice.mults);
        res.wins = SLOT.evalWays(g, grid);
        // 용이 당첨에 끼면 그 판 전체 당첨금에 배수를 한 번만 곱함(용 개수와 상관없음)
        if (res.wins.some(w => w.cells.some(([c, r]) => grid[c][r] === 'W'))) {
          res.extra.mult = m; res.wins.forEach(w => { w.eff *= m; w.credits *= m; });
        }
      } else {
        res.wins = SLOT.evalWays(g, grid);
      }
    } else if (g.id === 'tycoon') {
      let gg = grid;
      if (ctx.free) {
        gg = grid.map(col => col.includes('W') ? col.map(() => 'W') : col);
        res.extra.expanded = grid.map(col => col.includes('W'));
      }
      res.grid = gg;
      res.wins = SLOT.evalLines(g, gg);
    }
    const ps = (ctx.free && g.payScaleFree) || g.payScale || 1;
    res.wins.forEach(w => { w.credits = Math.round(w.credits * ps * 100) / 100; });
    res.credits = res.wins.reduce((a, w) => a + w.credits, 0); // credits at multiplier 1
    const n = res.scat.length;
    if (g.scatterPay[n]) res.scatterX = g.scatterPay[n]; // x total bet
    return res;
  },

  // ---- tycoon board ----
  boardInit(g, scatN) {
    return { pos: 0, rolls: g.rollsAward[Math.min(scatN, 5)], total: 0, mult: 1, free: 0, level: {}, log: [] };
  },
  boardRoll(g, b) { // returns step info; amounts in x total bet
    const d1 = 1 + Math.floor(SLOT.rnd() * 6), d2 = 1 + Math.floor(SLOT.rnd() * 6);
    b.rolls--;
    const from = b.pos; let to = from + d1 + d2; let passed = false;
    if (to >= g.board.length) { passed = true; to -= g.board.length; }
    b.pos = to;
    const ev = { d1, d2, from, to, passed, gain: 0, msg: '' };
    if (passed) { ev.gain += g.passStart; ev.passGain = g.passStart; }
    const sp = g.board[to];
    if (sp.t === 'prop') {
      const lv = (b.level[to] || 0) + 1; b.level[to] = Math.min(lv, 3);
      const v = sp.v * b.level[to]; ev.gain += v; ev.prop = v; ev.lv = b.level[to];
    } else if (sp.t === 'free' || sp.t === 'parking') { b.free += sp.v; ev.free = sp.v; }
    else if (sp.t === 'cash') { ev.gain += sp.v; ev.cash = sp.v; }
    else if (sp.t === 'start') { ev.gain += g.passStart; ev.start = true; }
    else if (sp.t === 'gojail') { b.pos = 6; ev.jail = true; }
    else if (sp.t === 'chance') {
      const c = SLOT.wpick(g.chance); ev.chance = c;
      if (c === 'roll') b.rolls++;
      else if (c === 'x2') b.mult = Math.min(b.mult * 2, 8);
      else if (c === 'cash5') ev.gain += 5;
      else if (c === 'free5') b.free += 5;
    }
    b.total += ev.gain;
    return ev;
  },
};

// ================= SIMULATOR =================
function simulate(id, spins = 200000) {
  const g = GAMES[id]; let bet = 0, win = 0, fsWin = 0, feats = 0, hits = 0, big = 0, huge = 0;
  for (let i = 0; i < spins; i++) {
    bet += g.base;
    const { grid } = LOGIC.rollBase(g);
    const r = LOGIC.evaluate(g, grid, {});
    let w = r.credits + (r.scatterX || 0) * g.base;
    let fw = 0;
    const n = r.scat.length;
    if (id === 'bison' && g.fsAward[n]) {
      feats++; let left = g.fsAward[n], hd = 0; const conv = [];
      while (left > 0) { left--; const s = LOGIC.rollFree(g, conv); const rr = LOGIC.evaluate(g, s.grid, { free: true, conv: conv.length }); hd += s.golds.length; g.headSteps.forEach(([k, a]) => { if (hd >= k && !conv.includes(a)) conv.push(a); }); fw += rr.credits + (rr.scatterX || 0) * g.base; const m = rr.scat.length; if (m >= 3) left += g.fsAward[m]; else if (m === 2) left += g.retrig2; }
    }
    if (id === 'dragon' && n >= 3) {
      feats++; const ch = SLOT.pick(g.choices); let left = ch.spins;
      while (left > 0) { left--; const s = LOGIC.rollFree(g); const rr = LOGIC.evaluate(g, s.grid, { free: true, choice: ch }); fw += rr.credits + (rr.scatterX || 0) * g.base; if (rr.scat.length >= 3) left += ch.spins; else if (rr.scat.length === 2) left += g.retrig2; }
    }
    if (id === 'tycoon' && n >= 3) {
      feats++; const b = LOGIC.boardInit(g, n);
      while (b.rolls > 0) LOGIC.boardRoll(g, b);
      fw += b.total * b.mult * g.base * (g.boardScale || 1);
      for (let k = 0; k < b.free; k++) { const s = LOGIC.rollFree(g); const rr = LOGIC.evaluate(g, s.grid, { free: true }); fw += rr.credits; const m = rr.scat.length; if (m >= 3) b.free += g.retrig3; else if (m === 2) b.free += g.retrig2; }
    }
    if (w + fw > 0) hits++;
    if (w + fw >= 10 * g.base) big++; if (w + fw >= 50 * g.base) huge++;
    win += w + fw; fsWin += fw;
  }
  return { rtp: +(win / bet * 100).toFixed(2), baseRtp: +((win - fsWin) / bet * 100).toFixed(2), avgFeat: +(fsWin / feats / g.base).toFixed(1), featRtp: +(fsWin / bet * 100).toFixed(2), hit: +(hits / spins * 100).toFixed(1), featEvery: Math.round(spins / feats), bigEvery: Math.round(spins / big), hugeEvery: Math.round(spins / huge) };
}
