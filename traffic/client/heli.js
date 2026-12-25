// The helicopter: follows whoever is having the most interesting moment. Loaded only when it is switched on.
import { Scene, THREE } from './scene.js';
import { roadAt } from '../shared/road.mjs';
const SHOTS = [ // metres behind, metres to the side (minus is right), height, look ahead, field of view, slow drift
  { back: 34, side: -13, up: 19, ahead: 14, fov: 42, sway: 9 }, { back: -30, side: 24, up: 10, ahead: -6, fov: 40, sway: 5 },
  { back: 16, side: 0, up: 6.5, ahead: 20, fov: 50, sway: 4 }, { back: 46, side: 6, up: 44, ahead: 22, fov: 40, sway: 14 }, { back: -2, side: 25, up: 8, ahead: 4, fov: 40, sway: 8 }
];
export class Heli {
  constructor(canvas) { this.sc = new Scene(canvas, { q: 1, far: 1000 }); this.a = new THREE.Vector3(); this.b = new THREE.Vector3(); this.O = {}; this.shot = 0; this.who = -1; this.T = 0; this.d = 0; this.s = 0; this.clock = 0; }
  cut(i) { this.shot = i % SHOTS.length; this.T = 0; this.snap = 1; }
  frame(dt, t, tr, list, f) {
    const sc = this.sc, O = this.O; sc.size(); this.T += dt; this.clock += dt; if (!f) f = { s: 40, d: 0, v: 0, n: -1 }; if (f.n !== this.who) { this.who = f.n; this.snap = 1; }
    if (this.snap) { this.s = f.s; this.d = f.d; this.snap = 0; } else { this.s += f.v * dt; this.s += (f.s - this.s) * Math.min(1, dt * 5); this.d += (f.d - this.d) * Math.min(1, dt * 2.5); }
    const h = SHOTS[this.shot], w = Math.sin(this.T * .22) * h.sway; roadAt(this.s - h.back + w * .5, this.d * .4 + h.side + w * .25, O); this.a.set(O.x + Math.sin(this.clock * 1.1) * .25, O.y + h.up + Math.sin(this.clock * .7) * .5, O.z); roadAt(this.s + h.ahead, this.d * .8, O); this.b.set(O.x, O.y + 1, O.z);
    sc.at = this.s; sc.traffic(tr, t, this.s); sc.players(list, dt, this.clock, { tags: 1 }); sc.look(this.a, this.b, h.fov, Math.sin(this.clock * .5) * .008); sc.draw(this.s);
  }
  // before a round: circle the parked cars
  idle(dt, list) { const sc = this.sc, O = this.O; sc.size(); this.clock += dt; sc.at = 30; sc.traffic(null, 0, 30); sc.players(list, dt, this.clock, { tags: 1 }); const y = this.clock * .12; roadAt(32, 0, O); this.b.set(O.x, O.y - 1, O.z); this.a.set(O.x + Math.sin(O.h + y) * 30, O.y + 13, O.z + Math.cos(O.h + y) * 30); sc.look(this.a, this.b, 42); sc.draw(30); }
  easier() { if (this.sc.ratio <= .8) return false; this.sc.ratio = Math.max(.75, this.sc.ratio - .35); return true; }
  stop() { this.sc.dispose(); }
}
if (typeof window !== 'undefined') window.ZahmaHeli = Heli;
