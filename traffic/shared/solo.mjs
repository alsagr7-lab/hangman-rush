// Driving alone: the Daily Run (two minutes on the day's road, the same for everyone) and Endless (until the third
// crash, busier every lap). Steps are a fixed size and the inputs are written down, so the server can drive the same
// run again from them and get the same score (see dmath.mjs).
import { Drive, CARS } from './drive.mjs';
import { Traffic, rng } from './traffic.mjs';

export const CARS_OK = c => (CARS[c] ? c : 'dhib');
export const HZ = 90, DT = 1 / HZ, DAILY_SECS = 120, LIVES = 3, MAX_SECS = 40 * 60, START = { s: 30, d: 0 };
// what kind of traffic a day can bring
export const TWISTS = {
  normal: {},
  rush: { fill: .84, turn: .62, movers: .4 },
  light: { fill: .3, turn: .3, movers: .1 },
  trucks: { fill: .55, big: .55 },
  swerve: { fill: .55, movers: .62, turn: .55 }
};
// the day's scenery: a place from themes.js (the client draws it; the road and traffic don't depend on it)
export const LOOKS = ['najd', 'sarawat', 'tihama', 'fog', 'najran', 'khamis', 'steppe', 'jouf', 'nafud', 'lawz', 'gulf', 'industry', 'oasis', 'port', 'alula', 'redsea', 'hada', 'night', 'najdtown', 'ghada', 'farms', 'qassim', 'capital'];
const TW = Object.keys(TWISTS);
// day number (Saudi days since 1970) -> the day's road
export function dailyOf(dn) {
  const R = rng(dn * 7919 + 13), look = LOOKS[(dn * 5 + 3) % LOOKS.length], twist = TW[Math.floor(R() * TW.length)];
  return { dn, seed: 100000 + (dn * 7919) % 900000, look, twist };
}
// Endless: the traffic copy met after `key` laps is let on the road if its dice are under the busyness then
export const busy = key => Math.min(1, .42 + .2 * Math.max(0, key));
const frac = x => x - Math.floor(x);
export const endlessGate = (c, key) => frac(c.tint * 7.13 + Math.floor(key) * .618034) < busy(key);

export class Solo {
  // mode 'daily' (day: dailyOf(...)) or 'endless' (seed)
  constructor({ mode, day, seed, car }) {
    this.mode = mode; this.car = CARS[car] ? car : 'dhib';
    if (mode === 'daily') { this.day = day; this.tr = new Traffic(day.seed, TWISTS[day.twist]); this.secs = DAILY_SECS; }
    else { this.seed = seed; this.tr = new Traffic(seed, 2); this.tr.gate = endlessGate; this.secs = MAX_SECS; }
    this.me = new Drive(this.car, START.s, START.d); this.n = 0; this.t = 0; this.over = false; this.lives = mode === 'daily' ? 0 : LIVES;
  }
  get left() { return this.mode === 'daily' ? Math.max(0, this.secs - this.t) : Math.max(0, this.lives - (this.me.crashes || 0)); }
  // one step with this input: {steer -1..1, brake}
  step(inp) {
    if (this.over) return; const me = this.me;
    me.step(DT, inp, this.t, this.tr); this.n++; this.t = this.n * DT;
    if (this.mode === 'endless' && (me.crashes || 0) >= LIVES) { me.pend = 0; me.mult = 1; this.over = true; }
    else if (this.t >= this.secs - 1e-9) { me.bank(); this.over = true; }
  }
}

// inputs as written down: one code per step, run-length packed [code, count, code, count, ...]
export const code = inp => (Math.round(Math.max(-1, Math.min(1, inp.steer || 0)) * 10) + 10) + (inp.brake ? 21 : 0);
export const uncode = k => ({ steer: (k % 21 - 10) / 10, brake: k >= 21 });
export class Tape {
  constructor() { this.a = []; }
  add(k) { const a = this.a, n = a.length; if (n && a[n - 2] === k) a[n - 1]++; else a.push(k, 1); }
}
// drive a written-down run again -> {ok, score, best, t, crashes, why}
export function replay({ mode, day, seed, car }, ins) {
  if (!Array.isArray(ins) || ins.length % 2 || ins.length > 200000) return { ok: false, why: 'tape' };
  const run = new Solo({ mode, day, seed, car });
  for (let i = 0; i < ins.length && !run.over; i += 2) {
    const k = ins[i], n = ins[i + 1];
    if (!Number.isInteger(k) || k < 0 || k > 41 || !Number.isInteger(n) || n < 1 || n > HZ * MAX_SECS) return { ok: false, why: 'tape' };
    const inp = uncode(k); for (let j = 0; j < n && !run.over; j++) run.step(inp);
  }
  const me = run.me; return { ok: run.over, why: run.over ? '' : 'unfinished', score: Math.round(me.score), best: me.best || 0, t: run.t, crashes: me.crashes || 0 };
}

// A run drawn out for watching: one sample every EVERY steps (30 a second) of where the car was and the numbers on
// the screen, plus the moments things happened. Seeking is then just looking up a time.
export const EVERY = 3, FIELDS = ['s', 'd', 'v', 'vd', 'steer', 'spin', 'ghost', 'brake', 'score', 'pend', 'mult', 'crashes'];
export function trackOf(run, ins) {
  const r = new Solo(run), me = r.me, F = FIELDS.length, out = [], ev = [];
  const snap = () => { for (const f of FIELDS) out.push(f === 'brake' ? me.brake : f === 'crashes' ? me.crashes || 0 : f === 'score' ? me.score : me[f] || 0); };
  snap();
  for (let i = 0; i < ins.length && !r.over; i += 2) {
    const inp = uncode(ins[i]);
    for (let j = 0; j < ins[i + 1] && !r.over; j++) { r.step(inp); for (const [k, v] of me.ev) ev.push([r.t, k, v]); me.ev.length = 0; if (r.n % EVERY === 0 || r.over) snap(); }
  }
  return { a: Float32Array.from(out), n: out.length / F, t: r.t, score: Math.round(me.score), ev, tr: r.tr };
}
// the car at time t on a drawn-out run -> o (fields above)
export function trackAt(T, t, o = {}) {
  const F = FIELDS.length, x = Math.max(0, Math.min(T.n - 1, t / (DT * EVERY))), i = Math.min(T.n - 2, Math.floor(x)), k = T.n < 2 ? 0 : Math.min(1, x - i), a = T.a;
  for (let f = 0; f < F; f++) { const p = a[Math.max(0, i) * F + f], q = T.n < 2 ? p : a[(i + 1) * F + f]; o[FIELDS[f]] = f >= 5 && f !== 8 ? (k < .5 ? p : q) : p + (q - p) * k; }
  return o;
}
