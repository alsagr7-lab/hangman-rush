// The driving: made for a highway. The gas is always on and the car follows the road by itself.
// You move left and right, and brake if you must.
import { HALF, LOOP, roadAt } from './road.mjs';
import { FLOW } from './traffic.mjs';
// top: m/s, turn: sideways m/s, acc: pull. tough: shrugs off scrapes
export const CARS = {
  dhib: { name: 'Dhib', ar: 'ذيب', note: 'Good at everything', top: 61, turn: 8.6, acc: 15 },
  namir: { name: 'Namir', ar: 'نمر', note: 'Darts between lanes', top: 58, turn: 10.6, acc: 18 },
  jamal: { name: 'Jamal', ar: 'جمل', note: 'Slow, but shrugs off scrapes', top: 57, turn: 7.8, acc: 14, tough: 1 },
  mawj: { name: 'Mawj', ar: 'موج', note: 'Quick hands, good speed', top: 60, turn: 9.6, acc: 14 },
  barq: { name: 'Barq', ar: 'برق', note: 'Fastest, but turns late', top: 68, turn: 6.9, acc: 13 },
  asil: { name: 'Asil', ar: 'أصيل', note: 'Fast, asks for care', top: 64, turn: 7.8, acc: 15 }
};
export const CAR_IDS = Object.keys(CARS), CAR_L = 2.05, CAR_W = .88, EDGE = HALF - CAR_W - .1;
export const HOLD = 3.5, MAXM = 5, GHOST = 2.2, CHAIN = 12;                 // seconds a combo waits, top multiplier, seconds untouchable after a crash, longest combo before it banks itself
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, P = {};

export class Drive {
  constructor(car, s = 0, d = 0) { this.id = car; this.c = CARS[car]; this.s = s; this.d = d; this.v = FLOW; this.vd = 0; this.steer = 0; this.ghost = 0; this.spin = 0; this.cool = 0; this.score = 0; this.pend = 0; this.mult = 1; this.hold = 0; this.brake = 0; this.seen = new Map(); this.sideT = -9; this.sideS = 0; this.hits = 0; this.best = 0; this.passes = 0; this.ev = []; this.convoy = 0; this.age = 0; }
  add(p, m) { this.pend += p; this.mult = Math.min(MAXM, this.mult + m); this.hold = HOLD; }
  bank() { if (!this.pend) return; const n = Math.round(this.pend * this.mult); this.score += n; this.best = Math.max(this.best, n); this.pend = 0; this.mult = 1; this.hold = 0; if (n >= 300) this.ev.push(['bank', n]); }
  // steer -1 (right) to 1 (left). lead: how far ahead the front of the pack is. mates: [[ds, d], ...]
  step(dt, inp, t, traffic, lead = 0, mates = []) {
    const c = this.c, help = clamp((lead - 60) / 260, 0, 1), top = c.top * (1 + .2 * help), want = clamp(inp.steer, -1, 1);
    this.brake = inp.brake ? 1 : 0; roadAt(this.s, 0, P);
    const rate = Math.abs(want) > Math.abs(this.steer) && want * this.steer >= 0 ? 6 : 11; this.steer += clamp(want - this.steer, -rate * dt, rate * dt);
    const grip = this.spin > 0 ? .25 : 1, turn = this.steer * c.turn * (.4 + .6 * Math.min(1, this.v / 45)) * grip - P.c * this.v * this.v * .05;
    this.vd += (turn - this.vd) * Math.min(1, 9 * dt); this.d += this.vd * dt;
    if (inp.brake) this.v = Math.max(20, this.v - 30 * dt); else this.v += c.acc * (1 + .4 * help) * (1 - (this.v / top) * (this.v / top)) * dt * (this.spin > 0 ? .3 : 1);
    this.s += this.v * dt; this.ghost = Math.max(0, this.ghost - dt); this.spin = Math.max(0, this.spin - dt); this.cool = Math.max(0, this.cool - dt);
    if (Math.abs(this.d) > EDGE) { const q = Math.sign(this.d); this.d = q * EDGE; if (this.vd * q > 3 && this.cool <= 0) this.scrape('wall'); this.vd = -q * Math.min(2, Math.abs(this.vd) * .3); }
    let inside = false; const now = this.seen;
    traffic.each(this.s, t, 14, 26, (o, ds) => {
      const k = o.car, gapS = k.l + CAR_L - .25, room = k.w + CAR_W - .14, dd = this.d - o.d, was = now.get(k.id); now.set(k.id, ds);
      if (Math.abs(ds) < gapS && Math.abs(dd) < room) {
        inside = true;
        if (this.ghost <= 0) {
          const pen = room - Math.abs(dd), beside = was !== undefined && Math.abs(was) < gapS - .9, soft = pen < (c.tough ? .85 : .5) || beside, q = Math.sign(dd) || 1;
          if (soft) { this.d = clamp(o.d + q * (room + .02), -EDGE, EDGE); this.vd = q * 2.4; if (this.cool <= 0) this.scrape('car'); }
          else this.crash();
        }
      }
      if (ds > 0 && ds < gapS + 9 && Math.abs(dd) < room) inside = true;                   // nor right behind one
      if (was !== undefined && was > 0 && ds <= 0 && was < 10 && this.ghost <= 0) this.pass(Math.abs(dd) - k.w - CAR_W, Math.sign(dd), t);
    });
    if (inside && this.ghost > 0 && this.ghost < .25) this.ghost = .25;                     // never turn solid inside a car
    if (now.size > 80) for (const [k, v] of now) if (v < -12) now.delete(k);
    let by = 0; for (const [ds, d] of mates) if (Math.abs(ds) < 13 && Math.abs(d - this.d) < 5.5) by = 1;
    if (by && this.v > 38 && this.spin <= 0) { this.convoy += dt; this.pend += 60 * dt; this.hold = Math.max(this.hold, 1); } else this.convoy = 0;
    if (this.v > 30) this.score += (this.v - 30) * .45 * dt;
    if (!this.pend) { this.age = 0; if (this.mult > 1 && (this.hold -= dt) < -HOLD) { this.mult = 1; this.hold = 0; } } else if ((this.hold -= dt) <= 0) this.bank(); else if ((this.age += dt) > CHAIN) { const keep = 1 + (this.mult - 1) / 2; this.bank(); this.mult = keep; this.age = 0; }
  }
  pass(gap, side, t) {
    this.passes++; const k = .5 + this.v / 60;
    if (gap < 1.3) {
      const hair = gap < .55, p = Math.round((hair ? 220 : 110) * k / 10) * 10;
      if (this.sideS && side !== this.sideS && t - this.sideT < .4) { this.add(p + 300, .75); this.ev.push(['thread', p + 300]); this.sideS = 0; return; }
      this.sideS = side; this.sideT = t; this.add(p, hair ? .5 : .25); this.ev.push([hair ? 'hair' : 'close', p]);
    } else if (gap < 4.5) { this.pend += 20; this.hold = Math.max(this.hold, 1.6); }
  }
  scrape(what) { this.cool = .6; this.hits++; if (this.c.tough) this.v *= .97; else { this.v *= .9; this.pend *= .6; this.mult = Math.max(1, 1 + (this.mult - 1) * .5); } this.ev.push(['scrape', what]); }
  crash() { const lost = Math.round(this.pend * this.mult); this.hits++; this.crashes = (this.crashes || 0) + 1; this.v = FLOW + 9; this.vd *= .3; this.pend = 0; this.mult = 1; this.hold = 0; this.ghost = GHOST; this.spin = .8; this.ev.push(['crash', lost]); }
}
