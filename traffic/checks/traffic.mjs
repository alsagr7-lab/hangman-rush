// Is there always a way through, and how hard is it?
import { Traffic, ROWS, GAP, FLOW, LEVELS, KINDS } from '../shared/traffic.mjs';
import { LANES, laneD, ROAD, LOOP } from '../shared/road.mjs';
import { Drive, CARS, CAR_IDS, CAR_L, CAR_W, EDGE } from '../shared/drive.mjs';
import { Bot } from '../shared/bot.mjs';
import { rng } from '../shared/traffic.mjs';
let rmin = 1e9; for (const c of ROAD.c) rmin = Math.min(rmin, 1 / Math.abs(c)); console.log('loop', LOOP, 'm, tightest bend', Math.round(rmin), 'm');
// 1. the clear path, checked against where the cars really are, over time
let worst = 9, checks = 0;
for (let lv = 0; lv < 3; lv++) for (let seed = 1; seed <= 150; seed++) { const T = new Traffic(seed * 977, lv);
  for (let t = 0; t < 125; t += 3.1) for (let i = 0; i < ROWS; i++) for (const c of T.rows[i]) { const o = T.at(c, t); for (const l of [T.path[i], T.path[(i + 1) % ROWS]]) { worst = Math.min(worst, Math.abs(o.d - laneD(l)) - c.w - CAR_W); checks++; } } }
console.log('clear path: tightest side room', worst.toFixed(2), 'm in', checks, 'checks'); if (worst < .5) throw Error('path blocked');
// 2. traffic never runs into itself
for (let lv = 0; lv < 3; lv++) for (let seed = 1; seed <= 40; seed++) { const T = new Traffic(seed * 31, lv); for (let t = 0; t < 120; t += 1.7) { const all = T.rows.flat().map(c => ({ ...T.at(c, t, {}) })).sort((a, b) => a.s - b.s); for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length && all[j].s - all[i].s < 12.5; j++) { const a = all[i], b = all[j]; if (b.s - a.s < a.car.l + b.car.l && Math.abs(a.d - b.d) < a.car.w + b.car.w) throw Error('traffic overlaps'); } } }
console.log('traffic never overlaps itself');
// 3. a perfect driver at FULL speed: can every car get through without touching the brake?
let BOOST = 1;
function perfect(T, id) { const c = CARS[id], n = 41, dx = 2 * EDGE / (n - 1), dt = .05, reach = c.turn * .9 * dt / dx; let S = 0, ok = new Float64Array(n).fill(0), v = c.top * BOOST; // cells reachable, value = leftover sideways motion
  ok.fill(1); for (let t = 0; t < 90; t += dt) { S += v * dt; const bad = new Uint8Array(n); T.each(S, t, 10, 10, (o, ds) => { if (Math.abs(ds) < o.car.l + CAR_L) for (let i = 0; i < n; i++) if (Math.abs(-EDGE + i * dx - o.d) < o.car.w + CAR_W - .14) bad[i] = 1; });
    const m = new Float64Array(n); for (let i = 0; i < n; i++) { if (bad[i]) continue; m[i] = 0; for (let j = Math.max(0, i - 2); j <= Math.min(n - 1, i + 2); j++) if (ok[j] > 0) { const need = Math.abs(i - j), f = Math.min(1.999, ok[j] - 1 + reach) - need; if (f >= 0) m[i] = Math.max(m[i], 1 + Math.min(f, .999)); } }
    ok = m; if (!ok.some(q => q > 0)) return t; } return 90; }
for (BOOST of [1, 1.2]) for (let lv = 0; lv < 3; lv++) { const out = CAR_IDS.map(id => { let n = 0; for (let s = 1; s <= 30; s++) n += perfect(new Traffic(s * 7717, lv), id) >= 90; return id + ' ' + n + '/30'; }); console.log(LEVELS[lv].name.padEnd(7), BOOST > 1 ? 'full catch-up speed,' : 'full speed,', 'no brakes, no touch:', out.join('  ')); }
// 4. ordinary drivers
for (let lv = 0; lv < 3; lv++) for (const k of [.3, .6, .95]) { const out = CAR_IDS.map(id => { let sc = 0, cr = 0, n = 24; for (let s = 1; s <= n; s++) { const R = rng(s * 13), T = new Traffic(s * 7717, lv), me = new Drive(id), b = new Bot(k, R); for (let t = 0; t < 90; t += 1 / 60) { me.step(1 / 60, b.input(me, t, T, 1 / 60), t, T); for (const e of me.ev) if (e[0] === 'crash') cr++; me.ev.length = 0; } me.bank(); sc += me.score; } return `${id} ${Math.round(sc / n)} (${(cr / n).toFixed(1)})`; }); console.log(LEVELS[lv].name.padEnd(7), 'skill', k, 'score (crashes per 90 s):', out.join('  ')); }
