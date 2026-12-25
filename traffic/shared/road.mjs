// The highway: one closed loop. A place on it is s (metres along) and d (metres to the left of the middle).
import { dsin, dcos, datan2, dhypot } from './dmath.mjs';
export const LANES = 5, LANE = 3.7, HALF = 10;                 // HALF: middle of the road to each barrier
export const laneD = l => (l - (LANES - 1) / 2) * LANE;        // lane 0 is the slow lane on the right
const STEP = 2, TAU = Math.PI * 2;

function build() {
  // a stretched ring with gentle bends, scaled to just over five kilometres
  const M = 7200, X = [], Z = [];
  for (let i = 0; i < M; i++) {
    const a = i / M * TAU, r = 1 + .15 * dcos(2 * a + .4) + .055 * dcos(3 * a + 2.1) + .018 * dcos(5 * a + .7);
    X.push(dsin(a) * r * 1.18); Z.push(dcos(a) * r);
  }
  let raw = 0; const at = [0];
  for (let i = 0; i < M; i++) { const j = (i + 1) % M; raw += dhypot(X[j] - X[i], Z[j] - Z[i]); at.push(raw); }
  const N = 2620, L = N * STEP, k = L / raw, x = [], z = [], y = [], h = [], c = [];
  for (let i = 0, j = 0; i < N; i++) {
    const w = i * STEP / k; while (at[j + 1] < w) j++;
    const f = (w - at[j]) / (at[j + 1] - at[j]), n = (j + 1) % M;
    x.push((X[j] + (X[n] - X[j]) * f) * k); z.push((Z[j] + (Z[n] - Z[j]) * f) * k);
    const u = i / N * TAU; y.push(7 + 4.5 * dsin(3 * u + 1) + 2.5 * dsin(5 * u));
  }
  for (let i = 0; i < N; i++) { const a = (i + N - 1) % N, b = (i + 1) % N; h.push(datan2(x[b] - x[a], z[b] - z[a])); }
  const raw2 = h.map((v, i) => { let q = h[(i + 1) % N] - h[(i + N - 1) % N]; q = datan2(dsin(q), dcos(q)); return q / (2 * STEP); });
  for (let i = 0; i < N; i++) { let q = 0; for (let j = -6; j <= 6; j++) q += raw2[(i + j + N) % N]; c.push(q / 13); }
  return { L, N, x, y, z, h, c };
}
export const ROAD = build(), LOOP = ROAD.L;
export const wrap = s => ((s % LOOP) + LOOP) % LOOP;
export const near = ds => { ds = wrap(ds); return ds > LOOP / 2 ? ds - LOOP : ds; };   // shortest way round

// where s, d is in the world. h: heading (0 looks along +z), g: slope, c: bend (+ is left)
export function roadAt(s, d = 0, o = {}) {
  const R = ROAD, f = wrap(s) / STEP, i = Math.floor(f) % R.N, j = (i + 1) % R.N, k = f - Math.floor(f);
  let dh = R.h[j] - R.h[i]; if (dh > Math.PI) dh -= TAU; if (dh < -Math.PI) dh += TAU;
  const h = R.h[i] + dh * k;
  o.x = R.x[i] + (R.x[j] - R.x[i]) * k + dcos(h) * d; o.z = R.z[i] + (R.z[j] - R.z[i]) * k - dsin(h) * d;
  o.y = R.y[i] + (R.y[j] - R.y[i]) * k; o.h = h; o.g = (R.y[j] - R.y[i]) / STEP; o.c = R.c[i]; return o;
}
