// Computer drivers: fill the road when friends are few, and test that the traffic is fair.
import { LANES, laneD } from './road.mjs';
import { CAR_L, CAR_W } from './drive.mjs';
export class Bot {
  constructor(skill = .7, R = Math.random) { this.k = skill; this.R = R; this.think = 0; this.goal = 0; this.brake = 0; this.bias = 0; this.stuck = 0; this.back = 0; this.tried = 0; this.push = 0; }
  input(me, t, traffic, dt) {
    // boxed in behind a car at the same speed: drop back a little, then look again
    if (this.back > 0) { this.back -= dt; return { steer: 0, brake: 1 }; }
    this.stuck = me.v < 31 && me.ghost <= 0 ? this.stuck + dt : 0; if (this.stuck > 1.2) { this.stuck = 0; if (this.tried++ % 2) this.push = 3; else this.back = 1.7; } if (me.v > 45) this.tried = 0; this.push -= dt;   // no luck: just go for it
    if ((this.think -= dt) <= 0) {
      this.think = .34 - .22 * this.k; const cars = [], close = me.v - 25; traffic.each(me.s, t + .05, 12, 170, (o, ds) => cars.push([ds, o.d, o.car.l, o.car.w]));
      let best = -1e9; const n = this.R; this.bias = (n() - .5) * (1.3 - this.k);
      for (let l = 0; l < LANES; l++) {
        const D = laneD(l), move = Math.abs(D - me.d), time = move / (me.c.turn * .85) + .12; let free = 170, side = 0;
        for (const [ds, d, hl, hw] of cars) {
          if (Math.abs(d - D) < hw + CAR_W + .25 && ds > -hl - CAR_L - 1) free = Math.min(free, ds - hl - CAR_L);
          const lo = Math.min(D, me.d) - hw - CAR_W - .15, hi = Math.max(D, me.d) + hw + CAR_W + .15;
          if (move > .8 && d > lo && d < hi && Math.abs(d - me.d) > hw + CAR_W - .1 && ds - hl - CAR_L < Math.max(0, close) * time + 1 && ds > -hl - CAR_L - 1) side = 1;
        }
        const v = Math.min(free, 120) - move * 5 - side * 400 + n() * 14 * (1 - this.k); if (v > best) { best = v; this.goal = D; this.free = free; }
      }
      // the brave ones lean towards a car they are about to pass
      this.lean = 0; if (this.free > 40 && n() < this.k) for (const [ds, d] of cars) if (ds > 2 && ds < 45 && Math.abs(Math.abs(d - this.goal) - 3.7) < .6) { this.lean = Math.sign(d - this.goal) * (.75 + n() * .5); break; }
      this.brake = this.free < Math.max(0, close) * .55 && best < 30 ? 1 : 0;
    }
    const e = this.goal + this.bias * .5 + (this.lean || 0) - me.d; return { steer: Math.max(-1, Math.min(1, e * .55 - me.vd * .06)), brake: this.push > 0 || me.ghost > 0 ? 0 : this.brake };
  }
}
