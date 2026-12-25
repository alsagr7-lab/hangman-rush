// Traffic every device works out for itself from a seed and the round clock, so none of it is sent.
// All of it rolls along at one speed, as rows. A clear path is laid through the rows FIRST and the
// other lanes are filled around it, so there is always a way through, and no gap ever closes.
import { dsin } from './dmath.mjs';
import { LANES, LOOP, laneD, wrap } from './road.mjs';
export const FLOW = 25, ROW = 36, ROWS = Math.floor(LOOP / ROW), GAP = LOOP / ROWS;
export const KINDS = [                                          // half length, half width
  { id: 'sedan', l: 2.3, w: .92 }, { id: 'suv', l: 2.4, w: 1 }, { id: 'pickup', l: 2.7, w: 1 },
  { id: 'van', l: 2.6, w: 1 }, { id: 'bus', l: 5.4, w: 1.25 }, { id: 'truck', l: 6, w: 1.25 }
];
export const LEVELS = [{ name: 'Light', fill: .4, turn: .35, movers: .12 }, { name: 'Normal', fill: .6, turn: .5, movers: .25 }, { name: 'Packed', fill: .84, turn: .62, movers: .4 }];
export const rng = s => { s = Math.abs(Math.round(s)) % 2147483646 + 1; for (let i = 0; i < 4; i++) s = s * 16807 % 2147483647; return () => (s = s * 16807 % 2147483647) / 2147483647; };

export class Traffic {
  constructor(seed, level = 1) {
    const R = rng(seed), v = typeof level === 'object' ? { ...LEVELS[1], ...level } : LEVELS[level], rows = this.rows = [], path = this.path = []; let c = 2, id = 0;
    for (let i = 0; i < ROWS; i++) { path.push(c); if (R() < v.turn) { const n = c + (R() < .5 ? -1 : 1); c = n < 0 ? 1 : n >= LANES ? LANES - 2 : n; } }
    for (let i = 0; i < ROWS; i++) {
      const row = [], here = path[i], next = path[(i + 1) % ROWS], open = l => l !== here && l !== next; rows.push(row);
      if (i < 6 || i > ROWS - 3) continue;                      // room to get going at the start
      const busy = .78 + .32 * dsin(i * .33 + seed % 7), taken = new Set();
      for (let l = 0; l < LANES; l++) if (open(l) && R() < v.fill * busy) taken.add(l);
      for (const l of [...taken]) {
        const x = R(), big = v.big != null ? v.big : l < 2 ? .22 : .05, k = x < big ? (R() < .4 ? 4 : 5) : [0, 0, 0, 1, 1, 2, 3][Math.floor(R() * 7)];
        const car = { id: id++, kind: k, l: KINDS[k].l, w: KINDS[k].w, u: i * GAP + (R() - .5) * 8, lane: l, to: l, tint: R(), sway: k > 3 ? 0 : 1 + R() * 2, ph: R() * 6.28, per: 15 + R() * 9 };
        // a car may only change into a lane that is off the clear path and stays empty in its row
        if (k < 4 && R() < v.movers) { const o = [l - 1, l + 1].filter(q => q >= 0 && q < LANES && open(q) && !taken.has(q)); if (o.length) { car.to = o[Math.floor(R() * o.length)]; taken.add(car.to); } }
        row.push(car);
      }
    }
    this.count = id;
  }
  // where one car is at time t: writes s, d, signal (-1 right, 1 left, 0 none), slant
  at(c, t, o = {}) {
    o.s = wrap(c.u + FLOW * t + (c.sway ? dsin(t * .5 + c.ph) * c.sway : 0)); o.car = c; o.sig = 0; o.vd = 0;
    let q = 0;
    if (c.to !== c.lane) {
      const T = (((t + c.ph * 4) % c.per) + c.per) % c.per, H = c.per / 2, go = 2.4, k = T < H ? T : T - H, dir = (T < H ? 1 : -1);
      const e = k < go ? k / go : 1, f = e * e * (3 - 2 * e); q = dir > 0 ? f : 1 - f;
      const side = Math.sign(c.to - c.lane);
      if (k < go) { o.sig = dir * side; o.vd = dir * side * 6 * e * (1 - e) / go * 3.7; } else if (k > H - 1.4) o.sig = -dir * side;
    }
    o.d = laneD(c.lane) + (laneD(c.to) - laneD(c.lane)) * q; return o;
  }
  // every car from `back` metres behind s to `fwd` metres ahead: f(o, ds). With a gate (Endless), each time round the
  // loop is a new copy of the traffic, and gate(car, key) says whether that copy is on the road; key grows by one for
  // every lap the traffic is overtaken, so later copies can be busier. s must not be wrapped then.
  each(s, t, back, fwd, f) {
    const u = wrap(s - FLOW * t), a = Math.floor((u - back - 12) / GAP), b = Math.ceil((u + fwd + 12) / GAP), o = {}, g = this.gate;
    for (let i = a; i <= b; i++) for (const c of this.rows[((i % ROWS) + ROWS) % ROWS]) {
      this.at(c, t, o); let ds = o.s - wrap(s); if (ds > LOOP / 2) ds -= LOOP; if (ds < -LOOP / 2) ds += LOOP;
      if (ds >= -back && ds <= fwd && (!g || g(c, Math.round((s + ds - FLOW * t - c.u) / LOOP) + c.u / LOOP))) f(o, ds);
    }
  }
}
