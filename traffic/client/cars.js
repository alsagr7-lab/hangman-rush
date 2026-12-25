// The six cars, as flat coloured triangles. Handling lives in sim.js, this is only the look.
// Car space: x left, y up, z forward, origin at the car's centre of weight, sizes in metres.
import * as THREE from 'three';
import { Tris } from './props.js';
import { CARS, GRAVITY } from './carspec.js';

const K = '#1b1c20', K2 = '#2c2e34', LT = '#fff6d6', CH = '#b9bec4', AM = '#ff9d2e';
// body rows, tail to nose: z, then half width and height of the sill, the belt line and the shoulder, then the height of the middle
const SPEC = {
  dhib: { paint: ['#f6f2e8', '#1d4e9e', '#d1232a'], rim: '#f4f1e6', hub: '#d1232a', spokes: 8, tw: .13, flare: '#f6f2e8', ra: .5, spring: '#e3b21a',
    body: [[-1.88, .72, -.34, .8, -.08, .77, .2, .22], [-1.62, .84, -.44, .95, -.08, .86, .24, .27], [-1.1, .84, -.46, .95, -.08, .86, .245, .275], [-.7, .84, -.5, .89, -.1, .83, .25, .28], [.6, .84, -.5, .89, -.1, .83, .21, .25], [1.1, .84, -.48, .95, -.1, .86, .17, .22], [1.55, .84, -.45, .94, -.11, .85, .12, .17], [1.8, .78, -.42, .84, -.13, .76, .07, .11], [1.96, .7, -.36, .76, -.16, .68, 0, .03]],
    cab: { z: [.86, .24, -1.02, -1.62], w: [.77, .62, .6, .76], y: [.24, .68, .66, .26], b: -.38 } },
  namir: { paint: ['#f0871a', '#1b1c20', '#fff4e0'], rim: '#1b1c20', hub: '#fff4e0', spokes: 5, tw: .14, flare: '#1b1c20', ra: .48, spring: '#fff4e0',
    body: [[-1.62, .74, -.34, .84, -.04, .8, .26, .28], [-1.5, .84, -.42, .95, -.04, .86, .3, .32], [-1.0, .84, -.46, .95, -.05, .85, .3, .32], [-.6, .82, -.48, .87, -.08, .81, .3, .32], [.55, .82, -.48, .87, -.08, .81, .24, .28], [1.0, .84, -.46, .95, -.08, .85, .18, .24], [1.42, .84, -.42, .94, -.1, .83, .11, .15], [1.62, .76, -.38, .82, -.12, .7, .02, .06], [1.72, .66, -.32, .72, -.15, .6, -.05, -.02]],
    cab: { z: [.92, .34, -1.02, -1.52], w: [.76, .6, .6, .77], y: [.25, .78, .8, .32], b: -.3 } },
  jamal: { paint: ['#c8a264', '#463526', '#efe4c8'], rim: '#efe4c8', hub: '#463526', spokes: 6, tw: .18, flare: '#1f2024', ra: .58, spring: '#d1232a', knob: 1,
    body: [[-1.98, .78, -.22, .84, .06, .82, .36, .36], [-1.86, .82, -.3, .88, .06, .85, .4, .4], [-.72, .82, -.34, .87, .04, .84, .4, .4], [.62, .82, -.34, .87, .04, .84, .4, .44], [1.3, .82, -.3, .87, .02, .82, .36, .42], [1.84, .8, -.24, .85, 0, .8, .32, .37], [1.96, .76, -.18, .8, -.02, .76, .28, .32]],
    cab: { z: [.72, .4, -.62, -.74], w: [.79, .68, .68, .79], y: [.42, .98, .98, .4], b: -.18 } },
  mawj: { paint: ['#0d8f8a', '#f6f4ee', '#e8b51e'], rim: '#e8b51e', hub: '#1b1c20', spokes: 10, tw: .17, low: 1, flare: '#0d8f8a', ra: .475, spring: '#e8b51e',
    body: [[-1.96, .8, -.3, .9, -.08, .86, .1, .12], [-1.7, .88, -.42, 1.02, -.05, .92, .2, .16], [-1.05, .84, -.48, .99, -.07, .88, .17, .15], [-.72, .8, -.5, .87, -.12, .78, .13, .15], [.5, .8, -.5, .86, -.14, .78, .06, .1], [1.05, .84, -.48, .98, -.09, .95, .13, .06], [1.55, .88, -.45, 1.0, -.11, .95, .11, -.01], [1.86, .84, -.44, .9, -.2, .74, -.1, -.08], [2.12, .72, -.42, .76, -.27, .6, -.2, -.19]],
    cab: { z: [.78, .06, -.72, -1.5], w: [.68, .47, .46, .5], y: [.1, .47, .46, .17], b: -.55 } },
  barq: { paint: ['#7c1230', '#f1e9de', '#c9ced3'], rim: '#c9ced3', hub: '#7c1230', spokes: 16, tw: .14, low: 1, flare: '#7c1230', ra: .5, spring: '#1b1c20',
    body: [[-2.5, .58, -.3, .64, -.12, .58, .04, .06], [-2.1, .72, -.42, .82, -.1, .74, .13, .16], [-1.75, .84, -.48, .97, -.09, .87, .18, .2], [-1.15, .84, -.51, .96, -.09, .87, .19, .19], [-.6, .82, -.52, .87, -.13, .78, .13, .16], [.7, .82, -.52, .87, -.15, .77, .05, .1], [1.2, .84, -.51, .96, -.1, .93, .15, .06], [1.72, .84, -.49, .95, -.12, .92, .12, 0], [2.05, .74, -.46, .8, -.22, .66, -.1, -.08], [2.32, .56, -.42, .6, -.28, .48, -.2, -.19]],
    cab: { z: [.86, .12, -.56, -1.95], w: [.66, .47, .44, .3], y: [.09, .47, .46, .17], b: -.55 } },
  asil: { paint: ['#20222a', '#d8a93a', '#0f6b4b'], lower: '#124a39', rim: '#d8a93a', hub: '#17181c', spokes: 7, tw: .16, low: 1, flare: '#17181c', ra: .5, spring: '#d8a93a',
    body: [[-1.98, .74, -.28, .86, -.04, .82, .14, .14], [-1.7, .88, -.42, 1.0, -.03, .91, .23, .2], [-1.05, .84, -.48, .98, -.05, .87, .23, .2], [-.74, .8, -.5, .85, -.11, .77, .2, .2], [.42, .8, -.5, .85, -.14, .77, .1, .14], [1.05, .84, -.48, .98, -.08, .94, .16, .09], [1.55, .87, -.45, .98, -.1, .94, .13, .02], [1.84, .78, -.43, .85, -.19, .7, -.06, -.04], [2.06, .64, -.4, .7, -.25, .56, -.16, -.15]],
    cab: { z: [.96, .22, -.46, -1.5], w: [.69, .5, .48, .42], y: [.12, .56, .57, .2], b: -.28 } }
};
export const PAINT = Object.fromEntries(Object.entries(SPEC).map(([k, v]) => [k, v.paint]));
const KIND = { dhib: 'strut', namir: 'twist', jamal: 'axle', mawj: 'push', barq: 'air', asil: 'active' };
export const stance = id => { const c = CARS[id]; return { ext: c.rest - GRAVITY / 4 / c.spring, ride: .12 + c.rest - GRAVITY / 4 / c.spring + c.radius }; };

const mixs = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), up = new THREE.Vector3(0, 1, 0);
let coilG = null, rodG = null;
function coil() {                                                 // a spring one metre tall, stretched to fit
  if (coilG) return coilG; const p = [], N = 40, turns = 5, R = .5, r = .13, at = i => { const a = i / N * turns * 6.2832; return [Math.cos(a), i / N, Math.sin(a)]; };
  for (let i = 0; i < N; i++) { const a = at(i), b = at(i + 1), ring = c => [[c[0] * (R + r), c[1], c[2] * (R + r)], [c[0] * (R - r), c[1] + .035, c[2] * (R - r)], [c[0] * (R - r), c[1] - .035, c[2] * (R - r)]], A = ring(a), B = ring(b); for (let k = 0; k < 3; k++) { const m = (k + 1) % 3; p.push(...A[k], ...A[m], ...B[m], ...A[k], ...B[m], ...B[k]); } }
  coilG = new THREE.BufferGeometry(); coilG.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); coilG.computeVertexNormals(); return coilG;
}
const rod = () => rodG ||= new THREE.CylinderGeometry(.5, .5, 1, 6).toNonIndexed().translate(0, .5, 0);

export function buildCar(id = 'dhib', ghost = false, body = null) {     // body: the player's own colour
  const o = body ? { ...SPEC[id], flare: SPEC[id].flare === SPEC[id].paint[0] ? body : SPEC[id].flare } : SPEC[id], c = CARS[id], [W, B, R] = body ? [body, body === SPEC[id].paint[1] ? '#f6f4ee' : SPEC[id].paint[1], SPEC[id].paint[2]] : o.paint, HB = c.halfBase, TR = c.halfTrack, st = stance(id), wy = -.12 - st.ext;
  const T = new Tris(), G = new Tris(), M = new Tris(), L = new Tris(), S = new Tris();   // paint, glass, matt parts, lamps, brake lamps
  const q = (t, a, b, d, e, col, j = .012) => t.quad(a, b, d, e, col, j), box = (t, x, y, z, w, h, d, col, a = 0, tp = 1) => t.box(x, y, z, w, h, d, col, a, tp, 0), pair = f => { f(1); f(-1); };
  // ---- shell
  const row = z => { const P = o.body; if (z <= P[0][0]) return P[0]; for (let i = 0; i < P.length - 1; i++) if (z <= P[i + 1][0]) return mixs(P[i], P[i + 1], (z - P[i][0]) / (P[i + 1][0] - P[i][0])); return P[P.length - 1]; };
  const wide = (r, y) => y <= r[4] ? r[1] + (r[3] - r[1]) * Math.max(0, (y - r[2]) / (r[4] - r[2])) : r[3] + (r[5] - r[3]) * Math.min(1, (y - r[4]) / (r[6] - r[4]));
  const arc = [0, .5, .95, 1.35, 1.79, 2.19, 2.64, Math.PI], ar = o.ra, cut = z => { for (const w of [HB, -HB]) { const d = Math.abs(z - w); if (d < ar - 1e-6) return wy + Math.sqrt(ar * ar - d * d); } return -9; };
  const Z = [...o.body.map(r => r[0]), ...[HB, -HB].flatMap(w => arc.map(a => w + ar * Math.cos(a)))].sort((a, b) => a - b).filter((z, i, a) => !i || z - a[i - 1] > 1e-4);
  // height of the bonnet or boot at x, so nothing inside the wheel wells pokes through it
  const skin = (z, x) => { const r = row(z), a = r[5] * .3; return x < a ? r[7] : r[7] + (r[6] - r[7]) * Math.min(1, (x - a) / (r[5] - a)); };
  for (let i = 0; i < Z.length - 1; i++) {
    const a = Z[i], b = Z[i + 1], m = (a + b) / 2, ra = row(a), rb = row(b), inA = Math.max(cut(a), cut(a + 1e-4)), la = Math.min(ra[6] - .03, Math.max(ra[2], cut(m) > -9 ? inA : -9)), lb = Math.min(rb[6] - .03, Math.max(rb[2], cut(m) > -9 ? Math.max(cut(b), cut(b - 1e-4)) : -9));
    const pa = y => [wide(ra, y), y, a], pb = y => [wide(rb, y), y, b], fl = (p, e) => [p[0] * e, p[1], p[2]];
    pair(e => {
      const a1 = Math.min(ra[4], Math.max(la, ra[2])), b1 = Math.min(rb[4], Math.max(lb, rb[2])), a2 = Math.max(ra[4], la), b2 = Math.max(rb[4], lb);
      if (la < ra[4] - .005 || lb < rb[4] - .005) q(T, fl(pa(a1), e), fl(pb(b1), e), fl(pb(rb[4]), e), fl(pa(ra[4]), e), o.lower || W);
      q(T, fl(pa(a2), e), fl(pb(b2), e), fl(pb(rb[6]), e), fl(pa(ra[6]), e), W);
      const h = .3, ca = [e * ra[5] * h, ra[7], a], cb = [e * rb[5] * h, rb[7], b]; q(T, fl(pa(ra[6]), e), fl(pb(rb[6]), e), cb, ca, W);
      if (cut(m) > -9) { const x = e * .5; q(M, [x, ra[2], a], [x, rb[2], b], [0, rb[2] - .02, b], [0, ra[2] - .02, a], '#121316'); const ia = Math.min(la, skin(a, .5) - .025), ib = Math.min(lb, skin(b, .5) - .025); q(M, fl(pa(la), e), fl(pb(lb), e), [x, ib, b], [x, ia, a], K); q(M, [x, ia, a], [x, ib, b], [x, Math.min(rb[2], lb) - .02, b], [x, Math.min(ra[2], la) - .02, a], '#121316');
        // the lip around the wheel
        const y0 = p => [p[0] + .035, p[1], p[2]], w = HB * Math.sign(m), out = (z, y) => { const d = Math.hypot(z - w, y - wy) || 1; return [(z - w) / d * .055, (y - wy) / d * .055]; }, oa = out(a, la), ob = out(b, lb), A = pa(la), D = pb(lb), A2 = [wide(ra, Math.min(ra[6], la + oa[1])) + .03, la + oa[1], a + oa[0]], D2 = [wide(rb, Math.min(rb[6], lb + ob[1])) + .03, lb + ob[1], b + ob[0]];
        q(o.flare === K || o.flare[1] === '1' ? M : T, fl(y0(A), e), fl(y0(D), e), fl(D2, e), fl(A2, e), o.flare); q(M, fl(A, e), fl(D, e), fl(y0(D), e), fl(y0(A), e), K); }
      else q(M, [e * ra[1], ra[2], a], [e * rb[1], rb[2], b], [0, rb[2] - .02, b], [0, ra[2] - .02, a], '#121316');
    });
    const h = .3; q(T, [ra[5] * h, ra[7], a], [rb[5] * h, rb[7], b], [-rb[5] * h, rb[7], b], [-ra[5] * h, ra[7], a], o.stripe || W);
  }
  for (const r of [o.body[0], o.body[o.body.length - 1]]) { const z = r[0], P = [[r[1], r[2]], [r[3], r[4]], [r[5], r[6]], [r[5] * .3, r[7]]], f = r === o.body[0] ? W : W; for (let i = 0; i < 3; i++) q(T, [P[i][0], P[i][1], z], [P[i + 1][0], P[i + 1][1], z], [-P[i + 1][0], P[i + 1][1], z], [-P[i][0], P[i][1], z], i ? f : K2); }
  // ---- cabin: painted frame, glass a finger's width inside it
  const { z: cz, w: cw, y: cy } = o.cab, V = (i, e) => [e * cw[i], cy[i], cz[i]];
  const inset = (P, k, d) => { const m = P[0].map((_, i) => P.reduce((s, p) => s + p[i], 0) / P.length), u = new THREE.Vector3(...P[1]).sub(new THREE.Vector3(...P[0])), v = new THREE.Vector3(...P[P.length - 1]).sub(new THREE.Vector3(...P[0])), n = u.cross(v).normalize(); if (n.x * m[0] + n.y * (m[1] - .2) + n.z * (m[2] + .3) < 0) n.negate(); return P.map(p => p.map((x, i) => m[i] + (x - m[i]) * k + [n.x, n.y, n.z][i] * d)); };
  const pane = (P, col, k = .86) => { const I = inset(P, k, .012); for (let i = 1; i < I.length - 1; i++) G.tri(I[0], I[i], I[i + 1], col, .02); };
  const F = [V(0, 1), V(0, -1), V(1, -1), V(1, 1)], RR = [V(3, 1), V(3, -1), V(2, -1), V(2, 1)]; q(T, ...F, W); q(T, ...RR, W); q(T, V(1, 1), V(1, -1), V(2, -1), V(2, 1), o.roof || W);
  pane(F, '#33505e', .9); pane(RR, '#2a3d47', .84);
  pair(e => { q(T, V(0, e), V(1, e), V(2, e), V(3, e), W); const s = o.cab.b, t = (s - cz[2]) / (cz[1] - cz[2]), u = (s - cz[3]) / (cz[0] - cz[3]), top = mixs(V(2, e), V(1, e), t), bot = mixs(V(3, e), V(0, e), u); pane([V(0, e), V(1, e), top, bot], '#3b5966', .86); pane([bot, top, V(2, e), V(3, e)], '#2f4752', .78); });
  const roofY = z => { const t = (z - cz[2]) / (cz[1] - cz[2]); return cy[2] + (cy[1] - cy[2]) * t; }, deck = z => row(z)[7], nose = o.body[o.body.length - 1], tail = o.body[0], nz = nose[0], tz = tail[0];
  // ---- shared trimmings: mirrors, door lines, sills, plates
  pair(e => { const zM = cz[0] - .14, r = row(zM); box(M, e * (cw[0] + .1), cy[0] + .02, zM, .14, .04, .05, K); box(T, e * (cw[0] + .2), cy[0] + .01, zM - .02, .13, .11, .1, W, 0, .85);
    for (const z of [cz[0] - .1, o.cab.b - .02]) { const a = row(z), p = y => [e * (wide(a, y) + .004), y, z]; q(M, p(a[2] + .06), p(a[4]), [e * (wide(a, a[4]) + .004), a[4], z + .018], [e * (wide(a, a[2] + .06) + .004), a[2] + .06, z + .018], K2); q(M, p(a[4]), p(a[6] - .02), [e * (wide(a, a[6] - .02) + .004), a[6] - .02, z + .018], [e * (wide(a, a[4]) + .004), a[4], z + .018], K2); }
    { const z = o.cab.b + .1, a = row(z), y = a[6] - .07; box(M, e * (wide(a, y) + .012), y, z, .02, .03, .15, K); }
    const a = row(-.4), b = row(.4); q(M, [e * (a[1] + .012), a[2] - .01, -HB + ar + .02], [e * (b[1] + .012), b[2] - .01, HB - ar - .02], [e * (b[1] + .03), b[2] + .07, HB - ar - .02], [e * (a[1] + .03), a[2] + .07, -HB + ar + .02], K); });
  // round-ish lamp facing forwards or back
  const lamp = (t, x, y, z, r, col, d = 1, n = 6) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283, b = (i + 1) / n * 6.283; t.tri([x, y, z], [x + Math.cos(a) * r, y + Math.sin(a) * r, z - .01 * d], [x + Math.cos(b) * r, y + Math.sin(b) * r, z - .01 * d], col, 0); } };
  const pod = (x, y, z, r) => { M.box(x, y - r, z - .1, r * 2.1, r * 2.1, .1, K, 0, 1, 0); lamp(L, x, y, z + .015, r, LT); };
  const plate = (y, z, d) => box(M, 0, y, z, .4, .1, .02, d > 0 ? '#f4f1e6' : '#f4f1e6');
  const wing = (z, y, w, d, col, post = K, tilt = .05) => { q(T, [w / 2, y, z + d / 2], [w / 2, y + tilt, z - d / 2], [-w / 2, y + tilt, z - d / 2], [-w / 2, y, z + d / 2], col); q(M, [w / 2, y - .035, z + d / 2 - .02], [w / 2, y + tilt - .03, z - d / 2], [-w / 2, y + tilt - .03, z - d / 2], [-w / 2, y - .035, z + d / 2 - .02], K); pair(e => { box(T, e * w / 2, y - .13, z, .03, .26, d * 1.15, col === W ? B : col); const yb = Math.min(row(z + .12)[7], y - .1); box(M, e * w * .3, yb, z + .02, .035, y - yb, d * .5, post); }); };
  const pipe = (x, y, z, r = .05) => { M.box(x, y - r, z, r * 2.2, r * 2.2, .16, CH, 0, 1, 0); M.box(x, y - r * .7, z - .006, r * 1.5, r * 1.5, .02, '#0b0b0d', 0, 1, 0); };
  const grille = (w, y, h, z, bars = 0) => { box(M, 0, y, z, w, h, .03, '#101114'); for (let i = 0; i < bars; i++) box(M, 0, y + h * (i + .5) / bars, z + .015, w * .96, h * .13, .02, K2); };
  // a row of Najdi triangles along the flank
  const teeth = (z0, z1, y, h, n, col) => pair(e => { for (let i = 0; i < n; i++) { const a = z0 + (z1 - z0) * i / n, b = z0 + (z1 - z0) * (i + 1) / n, m = (a + b) / 2, p = (z, y) => [e * (wide(row(z), y) + .008), y, z]; T.tri(p(a, y), p(b, y), p(m, y + h), col, 0); } });
  const band = (z0, z1, y0, y1, col, y2 = y0, y3 = y1) => pair(e => { const n = 4; for (let i = 0; i < n; i++) { const a = z0 + (z1 - z0) * i / n, b = z0 + (z1 - z0) * (i + 1) / n, s = i / n, t = (i + 1) / n, p = (z, y) => [e * (wide(row(z), y) + .007), y, z]; q(T, p(a, y0 + (y2 - y0) * s), p(b, y0 + (y2 - y0) * t), p(b, y1 + (y3 - y1) * t), p(a, y1 + (y3 - y1) * s), col, 0); } });
  const stripe = (x, w, col, z0, z1) => { const zs = Z.filter(z => z > z0 && z < z1); zs.unshift(z0); zs.push(z1); for (let i = 0; i < zs.length - 1; i++) { const a = zs[i], b = zs[i + 1]; q(T, [x + w, deck(a) + .008, a], [x + w, deck(b) + .008, b], [x - w, deck(b) + .008, b], [x - w, deck(a) + .008, a], col, 0); } };
  const overroof = (x, w, col) => { q(T, [x + w, cy[1] + .008, cz[1]], [x + w, cy[2] + .008, cz[2]], [x - w, cy[2] + .008, cz[2]], [x - w, cy[1] + .008, cz[1]], col, 0); };

  if (id === 'dhib') {
    teeth(-.76, .74, -.07, .2, 7, B); band(-.82, .82, -.095, -.07, B); band(-.82, .82, -.3, -.2, R);
    grille(.62, -.12, .13, nz, 3); pair(e => { box(M, e * .5, -.13, nz - .02, .34, .16, .06, K); lamp(L, e * .43, -.05, nz + .05, .07, LT); lamp(L, e * .59, -.05, nz + .05, .055, LT); box(L, e * .7, -.1, nz - .1, .05, .09, .1, AM); });
    box(M, 0, -.42, nz - .06, 1.44, .17, .2, K, 0, .96); box(T, 0, -.24, nz - .04, 1.4, .05, .18, R);
    box(M, 0, .07, nz - .13, 1.06, .04, .12, K); for (const x of [-.39, -.13, .13, .39]) pod(x, .175, nz - .05, .105);
    wing(-1.68, .52, 1.36, .3, R, K, .07); box(M, 0, roofY(.02), .02, .36, .1, .34, K, 0, .8); box(T, 0, deck(1.1) + .005, 1.05, .5, .05, .34, W, 0, .8); box(M, 0, deck(1.1) + .012, 1.2, .4, .035, .05, K);
    overroof(0, .16, B); pair(e => { box(S, e * .6, .02, tz - .012, .34, .13, .03, '#ffffff'); box(L, e * .38, .02, tz - .012, .09, .13, .03, AM); box(T, e * .84, -.66, -HB - .47, .3, .32, .02, R); box(T, e * .84, -.66, HB - .47, .28, .26, .02, R); });
    box(M, 0, -.42, tz - .02, 1.48, .2, .16, K, 0, .96); plate(-.14, tz - .012, -1); pipe(-.5, -.4, tz - .12, .055); box(M, .5, roofY(-.9), -.9, .012, .5, .012, K, 0, .5);
  } else if (id === 'namir') {
    pair(e => { for (let i = 0; i < 6; i++) { const z = -.72 + i * .27, a = row(z), p = (z, y) => [e * (wide(row(z), y) + .008), y, z]; T.tri(p(z, .24), p(z + .13, .24), p(z + .03, -.12 + (i % 2) * .1), B, 0); T.tri(p(z + .08, -.34), p(z + .2, -.34), p(z + .2, -.02 + (i % 2) * .06), B, 0); } });
    for (const x of [-.3, 0, .3]) stripe(x, x ? .05 : .09, B, 1.0, 1.58);
    grille(.8, -.26, .12, nz - .01); pair(e => { box(M, e * .52, -.12, nz - .1, .2, .13, .1, K); lamp(L, e * .5, -.055, nz + .02, .075, LT); q(M, [e * .72, -.34, nz - .02], [e * .92, -.3, nz - .24], [e * .92, -.24, nz - .24], [e * .72, -.27, nz - .02], K); });
    box(M, 0, -.41, nz - .02, 1.76, .035, .44, K); pair(e => box(M, e * .8, -.4, nz + .02, .03, .13, .3, K)); wing(-1.72, 1.02, 1.62, .4, B, K, .1); wing(-1.66, .86, 1.5, .2, B, K, .06);
    box(M, 0, roofY(-.1), .05, .3, .15, .44, K, 0, .75); pair(e => box(S, e * .68, .04, tz - .01, .14, .2, .03, '#ffffff')); box(M, 0, -.4, tz - .02, 1.4, .18, .1, K); for (const x of [-.45, -.15, .15, .45]) box(M, x, -.46, tz - .02, .03, .2, .3, K); pipe(.16, -.2, tz - .08, .06); pipe(-.16, -.2, tz - .08, .06);
    pair(e => { const p = (z, y) => [e * (wide(row(z), y) + .012), y, z]; q(T, p(-.32, -.06), p(.02, -.06), p(.02, .2), p(-.32, .2), R, 0); });
  } else if (id === 'jamal') {
    // open bed, spare wheel, racks and steel
    const bz = -.78, by = .4; q(M, [.74, by + .012, bz], [.74, by + .012, tz + .1], [-.74, by + .012, tz + .1], [-.74, by + .012, bz], '#26231f'); pair(e => box(T, e * .8, by, (bz + tz) / 2 + .02, .09, .1, Math.abs(tz - bz) - .06, W)); box(T, 0, by, tz + .05, 1.6, .1, .08, W);
    pair(e => { box(M, e * .66, by, bz - .08, .07, .62, .07, K); box(M, e * .66, by + .58, bz - .1, .07, .07, .3, K); }); box(M, 0, by + .58, bz - .08, 1.38, .07, .07, K);
    { const y = by + .1, x = 0, z = -1.4; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283, b = (i + 1) / 10 * 6.283, p = (t, r, h) => [x + Math.cos(t) * r, y + h, z + Math.sin(t) * r]; q(M, p(a, .43, 0), p(b, .43, 0), p(b, .43, .22), p(a, .43, .22), i % 2 ? K : K2); q(M, p(a, .43, .22), p(b, .43, .22), p(b, .24, .22), p(a, .24, .22), '#232429'); M.tri(p(a, .24, .2), p(b, .24, .2), [x, y + .24, z], o.rim, .05); } }
    pair(e => box(M, e * .56, by + .02, -1.82, .2, .34, .24, e > 0 ? '#8e2a20' : '#5d6b3e', 0, .95));
    const ry = cy[1]; pair(e => box(M, e * .62, ry + .02, -.1, .04, .07, 1.0, K)); for (let i = 0; i < 5; i++) box(M, 0, ry + .07, -.54 + i * .22, 1.3, .025, .05, K); box(M, -.28, ry + .095, -.24, .5, .18, .46, '#6b4a2c', 0, .95); box(M, .3, ry + .095, -.3, .44, .14, .4, '#59694a', .1, .9);
    box(M, 0, ry + .03, .42, 1.18, .11, .08, K); for (const x of [-.46, -.28, -.09, .09, .28, .46]) lamp(L, x, ry + .085, .475, .06, LT);
    box(M, -.86, .1, .7, .07, .92, .07, K); box(M, -.86, 1.0, .74, .1, .1, .16, K); box(T, 0, deck(1.1) + .005, 1.0, .5, .05, .5, W, 0, .85);
    grille(.86, .02, .2, nz, 0); for (let i = -3; i <= 3; i++) box(T, i * .11, .02, nz + .01, .035, .2, .03, R); pair(e => { box(M, e * .6, -.01, nz - .03, .26, .24, .06, K); lamp(L, e * .6, .11, nz + .045, .095, LT, 1, 8); box(L, e * .8, .04, nz - .1, .06, .1, .1, AM); });
    box(M, 0, -.24, nz + .04, 1.6, .15, .16, K, 0, .96); pair(e => { box(M, e * .3, -.2, nz + .14, .06, .52, .06, K); box(M, e * .52, -.02, nz + .1, .44, .05, .05, K); }); box(M, 0, .28, nz + .14, .66, .06, .06, K); box(M, 0, -.2, nz + .13, .26, .1, .06, CH); pair(e => lamp(L, e * .18, .17, nz + .19, .075, LT));
    band(-.7, .66, -.12, -.02, B); band(-.7, .66, -.21, -.16, B); pair(e => { box(M, e * .93, -.4, 0, .14, .05, 1.36, K); for (const z of [-.5, .5]) box(M, e * .85, -.38, z, .14, .1, .06, K); box(S, e * .74, .06, tz - .012, .14, .26, .03, '#ffffff'); box(M, e * .8, -.72, -HB - .6, .34, .42, .02, K); }); box(M, 0, -.26, tz - .05, 1.6, .13, .16, K); plate(.06, tz - .014, -1); box(M, 0, -.2, tz - .16, .12, .1, .14, CH);
  } else if (id === 'mawj') {
    stripe(.0, .2, B, 0.8, 2.05); stripe(.27, .03, R, .8, 2.02); stripe(-.27, .03, R, .8, 2.02); overroof(0, .17, B); stripe(0, .17, B, -1.9, -1.5);
    band(-.78, .8, -.3, -.2, B, -.42, -.34); band(-.78, .8, -.18, -.15, R, -.32, -.29);
    box(M, 0, -.475, nz - .1, 1.84, .03, .5, K); box(M, 0, -.4, nz - .04, 1.1, .16, .1, '#0e0f12', 0, .9); pair(e => { q(L, [e * .56, -.17, nz - .07], [e * .8, -.12, nz - .3], [e * .82, -.06, nz - .36], [e * .52, -.13, nz - .11], LT, 0); q(M, [e * .74, -.38, nz - .06], [e * 1.0, -.33, nz - .36], [e * .98, -.27, nz - .36], [e * .74, -.32, nz - .08], K); box(M, e * .42, deck(1.35) - .005, 1.4, .3, .02, .34, K, 0, .9); });
    wing(-1.98, .6, 1.78, .38, B, K, .1); box(M, 0, -.45, tz - .02, 1.5, .22, .14, K, 0, .96); for (const x of [-.6, -.36, -.12, .12, .36, .6]) box(M, x, -.5, tz - .06, .025, .22, .42, K);
    pair(e => { box(S, e * .58, .0, tz - .012, .5, .055, .03, '#ffffff'); box(M, e * .9, -.49, .05, .16, .035, 1.5, K); box(M, e * .82, -.12, -.72, .05, .18, .26, '#0e0f12'); pipe(e * .84, -.44, -.62, .045); }); box(M, 0, roofY(-.3), -.28, .24, .1, .4, K, 0, .7);
  } else if (id === 'barq') {
    stripe(0, .1, B, .88, 2.26); overroof(0, .1, B); stripe(0, .1, B, -2.4, -1.96); band(-.95, .98, -.2, -.17, R); 
    q(T, [.03, .16, -1.3], [.03, .5, -2.12], [.03, .5, -2.44], [.03, .06, -2.46], W); q(T, [-.03, .16, -1.3], [-.03, .5, -2.12], [-.03, .5, -2.44], [-.03, .06, -2.46], W); q(T, [.03, .5, -2.12], [.03, .5, -2.44], [-.03, .5, -2.44], [-.03, .5, -2.12], B); q(T, [.03, .16, -1.3], [.03, .5, -2.12], [-.03, .5, -2.12], [-.03, .16, -1.3], B); q(M, [.03, .5, -2.44], [.03, .06, -2.46], [-.03, .06, -2.46], [-.03, .5, -2.44], K);
    box(L, 0, -.235, nz - .015, .92, .035, .04, LT); box(M, 0, -.41, nz - .06, .8, .11, .1, '#0e0f12', 0, .9); box(M, 0, -.46, nz - .1, 1.2, .03, .34, K); box(S, 0, -.02, tz - .012, 1.08, .045, .03, '#ffffff'); box(M, 0, -.32, tz + .02, 1.1, .15, .12, K, 0, .95); pair(e => { pipe(e * .16, -.26, tz - .04, .055); pipe(e * .3, -.26, tz - .04, .055); q(M, [e * .8, -.02, -.66], [e * .845, -.1, -.98], [e * .84, -.24, -.98], [e * .83, -.24, -.66], '#0e0f12'); });
    // half covers over the back wheels, for the wind
    pair(e => { for (let i = 0; i < arc.length - 1; i++) { const p = a => { const z = -HB + ar * Math.cos(a), y = wy + ar * Math.sin(a); return [e * (Math.max(.9, wide(row(z), y)) + .02), y, z]; }, a = p(arc[i]), b = p(arc[i + 1]), y = wy + .15; if (a[1] < y && b[1] < y) continue; q(T, a, b, [b[0], Math.min(b[1], y), b[2]], [a[0], Math.min(a[1], y), a[2]], W); } });
  } else {
    stripe(0, .05, B, 1.0, 2.0); overroof(.2, .03, B); overroof(-.2, .03, B); teeth(-.72, .74, -.4, .13, 9, B); band(-.72, .8, -.15, -.125, B);
    box(M, 0, -.465, nz - .1, 1.66, .03, .46, B); box(M, 0, -.39, nz - .05, .86, .13, .1, '#0c0d10', 0, .9); pair(e => { L.box(e * .44, -.222, nz - .02, .34, .035, .05, LT, 0, 1, 0); L.box(e * .59, -.3, nz - .05, .035, .1, .05, LT, 0, 1, 0); q(M, [e * .8, .0, -.6], [e * .86, -.06, -1.0], [e * .84, -.3, -1.0], [e * .82, -.32, -.62], '#0c0d10'); q(T, [e * .8, .02, -.58], [e * .87, -.03, -1.0], [e * .87, -.06, -1.0], [e * .81, -.01, -.6], B, 0); });
    box(M, 0, roofY(-.2), -.22, .3, .12, .5, K, 0, .7); box(T, 0, roofY(-.2) + .1, -.3, .24, .02, .42, B);
    pair(e => { q(T, [e * .4, .18, -1.1], [e * .44, .44, -1.9], [e * .44, .44, -2.06], [e * .42, .13, -1.96], W); }); wing(-1.9, .46, 1.62, .3, W, K, .07); box(T, 0, .535, -2.05, 1.58, .015, .03, B);
    box(S, 0, .02, tz - .012, 1.5, .035, .03, '#ffffff'); pair(e => { box(S, e * .7, -.09, tz - .008, .16, .11, .03, '#ffffff'); box(M, e * .88, -.49, .05, .13, .03, 1.4, B); }); box(M, 0, -.43, tz - .02, 1.4, .2, .14, K, 0, .95); for (const x of [-.5, -.25, 0, .25, .5]) box(M, x, -.48, tz - .05, .022, .2, .36, x ? K : B); pipe(.1, -.18, tz - .05, .055); pipe(-.1, -.18, tz - .05, .055);
  }

  // ---- materials: paint and glass catch the sun, rubber does not
  const D = THREE.DoubleSide, shade = ghost ? new THREE.MeshBasicMaterial({ color: '#0f6f86', transparent: true, opacity: .3, depthWrite: false }) : null, mats = [];
  const mt = m => { mats.push(m); return m; }, paint = shade || mt(new THREE.MeshPhongMaterial({ vertexColors: true, side: D, shininess: 38, specular: id === 'jamal' ? '#1c1a16' : '#4a4a4a' })), glass = shade || mt(new THREE.MeshPhongMaterial({ vertexColors: true, side: D, shininess: 70, specular: '#b8c4cc' })), matt = shade || mt(new THREE.MeshLambertMaterial({ vertexColors: true, side: D })), lampM = shade || mt(new THREE.MeshBasicMaterial({ vertexColors: true, side: D })), stopM = shade || mt(new THREE.MeshBasicMaterial({ color: '#8e1712', side: D }));
  if (shade) mats.push(shade);
  const g = new THREE.Group(), own = [], add = (t, m, s = true) => { if (!t.p.length) return; const o = t.mesh(m, s && !ghost); own.push(o.geometry); g.add(o); return o; };
  add(T, paint); add(G, glass); add(M, matt); if (!ghost) { add(L, lampM, false); add(S, stopM, false); }

  // ---- wheels: tyre, dished rim with spokes, disc. The outside is +x
  const w = new Tris(), r = c.radius, tw = o.tw, n = o.knob ? 18 : 16, p = (a, x, q) => [x, Math.sin(a) * q, Math.cos(a) * q], rr = r * (o.knob ? .6 : id === 'dhib' ? .66 : .72);
  for (let i = 0; i < n; i++) {
    const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, k = o.knob && i % 2 ? .93 : 1, t = i % 2 ? '#1d1e22' : '#292a2f', P = [[-tw, rr], [-tw, r * .9], [-tw * .72, r * k], [tw * .72, r * k], [tw, r * .9], [tw, rr]];
    for (let j = 0; j < 5; j++) w.quad(p(a, ...P[j]), p(b, ...P[j]), p(b, ...P[j + 1]), p(a, ...P[j + 1]), j === 2 ? t : j === 0 || j === 4 ? '#202126' : '#26272c', 0);
    if (o.knob) w.quad(p(a, -tw * .72, r * .93), p(a, tw * .72, r * .93), p(a, tw * .72, r), p(a, -tw * .72, r), '#131417', 0);
    w.quad(p(a, tw, rr), p(b, tw, rr), p(b, tw - .02, rr * .9), p(a, tw - .02, rr * .9), o.rim, .02); w.quad(p(a, tw - .02, rr * .9), p(b, tw - .02, rr * .9), p(b, tw - .1, rr * .88), p(a, tw - .1, rr * .88), o.rim, .06);
    w.tri([tw - .12, 0, 0], p(a, tw - .12, rr * .9), p(b, tw - .12, rr * .9), i % 2 ? '#4b4e55' : '#565a62', 0); w.tri([-tw, 0, 0], p(a, -tw, rr), p(b, -tw, rr), '#17181b', 0);
  }
  for (let i = 0; i < o.spokes; i++) { const a = i / o.spokes * 6.2832, h = Math.min(.2, 1.1 / o.spokes), q0 = rr * .2, q1 = rr * .92; w.quad(p(a - h * 1.6, tw - .035, q0), p(a + h * 1.6, tw - .035, q0), p(a + h * .7, tw - .02, q1), p(a - h * .7, tw - .02, q1), o.rim, .03); for (const e of [-1, 1]) w.quad(p(a + e * h * 1.6, tw - .035, q0), p(a + e * h * .7, tw - .02, q1), p(a + e * h * .7, tw - .08, q1), p(a + e * h * 1.6, tw - .09, q0), '#3a3c42', 0); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.2832, b = (i + 1) / 6 * 6.2832; w.tri([tw, 0, 0], p(a, tw - .025, rr * .24), p(b, tw - .025, rr * .24), o.hub, .03); }
  const wm = w.mesh(matt, !ghost); own.push(wm.geometry);
  g.wheels = [0, 1, 2, 3].map(i => { const h = new THREE.Group(), s = wm.clone(); if (i % 2) s.scale.x = -1; h.add(s); h.rotation.order = 'YZX'; g.add(h); return h; });

  // ---- working suspension: rods and springs stretched between the body and each wheel, every frame
  const kind = KIND[id], rods = [], coils = []; let RI = null, CI = null;
  const rodOf = (f, col, t = .035) => rods.push({ f, col, t }), coilOf = (f, col, t = .16) => coils.push({ f, col, t });
  if (!ghost) {
    const X = .47, I = '#6c727b', DK = '#33363c';
    for (let i = 0; i < 4; i++) {
      const e = i % 2 ? -1 : 1, z = i < 2 ? HB : -HB, hub = (s, dy, dx = -.13, dz = 0) => [e * (TR - .02) + e * dx, s.y[i] + dy, z + dz], base = wy;
      const arm = (y, dy, sp = .24, t = .038) => { for (const d of [-sp, sp]) rodOf(s => [[e * X, y, z + d], hub(s, dy)], I, t); };
      if (kind === 'strut' || kind === 'twist' && i < 2) { arm(base + .04, -.07); const top = [e * .56, base + (id === 'dhib' ? .56 : .5), z]; rodOf(s => [hub(s, .0, -.16), top], DK, .055); coilOf(s => [hub(s, .16, -.175), top], o.spring); }
      else if (kind === 'twist') { rodOf(s => [[e * .56, base + .1, z + .6], hub(s, 0, -.16)], DK, .075); rodOf(s => [hub(s, .02, -.3, .1), [e * .5, base + .6, z + .04]], I, .045); coilOf(s => [hub(s, .06, -.34, .14), [e * .48, base + .5, z + .14]], o.spring, .15); if (i === 2) rodOf(s => [[.56, (s.y[2] + base) / 2 + .05, z + .32], [-.56, (s.y[3] + base) / 2 + .05, z + .32]], DK, .09); }
      else if (kind === 'axle') { if (!(i % 2)) { const j = i + 1; rodOf(s => [[TR - .16, s.y[i], z], [-TR + .16, s.y[j], z]], DK, .13); rodOf(s => { const y = (s.y[i] + s.y[j]) / 2; return [[.14, y - .01, z], [-.14, y - .01, z]]; }, I, .3); } const at = (s, k) => [e * k, s.y[i] + ((s.y[i ^ 1] - s.y[i]) * (TR - k) / (2 * TR)), z]; coilOf(s => { const a = at(s, .5); return [[a[0], a[1] + .06, a[2]], [e * .5, base + .68, z]]; }, o.spring, .19); rodOf(s => { const a = at(s, .62); return [[a[0], a[1] - .02, a[2] - .1], [e * .66, base + .72, z - .2]]; }, '#e0a21c', .06); rodOf(s => { const a = at(s, .56); return [[a[0], a[1] - .04, z], [e * .5, base + .1, z - Math.sign(z) * .72]]; }, I, .05); }
      else if (kind === 'push') { arm(base - .05, -.1, .26, .03); arm(base + .14, .11, .2, .026); rodOf(s => [hub(s, -.08, -.18), [e * .44, base + .26, z]], '#d7dbe0', .03); coilOf(s => [[e * .44, base + .24, z - .02], [e * (.16 - (base - s.y[i]) * .5), base + .28, z - .02]], o.spring, .1); }
      else if (kind === 'air') { arm(base - .02, -.07); rodOf(s => [hub(s, .1, -.24), [e * .45, base + .29, z]], '#24262b', .17); rodOf(s => [hub(s, .02, -.24), hub(s, .12, -.24)], CH, .15); }
      else { arm(base - .05, -.1, .26, .034); arm(base + .15, .11, .2, .03); rodOf(s => [hub(s, -.06, -.2, .05), [e * .47, base + .36, z + .05]], '#d8a93a', .075); rodOf(s => [hub(s, -.06, -.2, .05), [e * .47, base + .36, z + .05]], '#e9edf0', .04); }
      rodOf(s => [hub(s, 0, -.2), hub(s, 0, -.02)], DK, .15);
      rodOf(s => [hub(s, .1, -.09, -.12), hub(s, -.06, -.09, -.16)], o.hub === K ? B : R, .08);        // brake caliper
    }
    const inst = (geo, list) => { const m = new THREE.InstancedMesh(geo, mt(new THREE.MeshLambertMaterial({ side: D })), list.length); list.forEach((x, i) => m.setColorAt(i, new THREE.Color(x.col))); m.frustumCulled = false; m.castShadow = true; g.add(m); return m; };
    RI = inst(rod(), rods); if (coils.length) CI = inst(coil(), coils);
  }
  const O = new THREE.Object3D(), A = new THREE.Vector3(), E = new THREE.Vector3(), s = { y: [0, 0, 0, 0] };
  const lay = (m, list) => { if (!m) return; list.forEach((x, i) => { const [a, b] = x.f(s); A.set(...a); E.set(...b).sub(A); const l = E.length() || .01; O.position.copy(A); O.quaternion.setFromUnitVectors(up, E.divideScalar(l)); O.scale.set(x.t, l, x.t); O.updateMatrix(); m.setMatrixAt(i, O.matrix); }); m.instanceMatrix.needsUpdate = true; };
  // ext: how far each wheel hangs below its mount. Solid axles tilt both wheels, the rest hold them nearly upright
  g.rig = (ext, steer, spin, brake) => {
    const top = wy + ar - r + (o.low ? -.025 : .03); for (let i = 0; i < 4; i++) s.y[i] = Math.min(top, -.12 - ext[i]);
    for (let i = 0; i < 4; i++) {
      const h = g.wheels[i], j = i ^ 1, e = i % 2 ? -1 : 1, tilt = Math.atan2(s.y[i] - s.y[j], 2 * TR) * e; h.position.set(e * TR, s.y[i], i < 2 ? HB : -HB);
      h.rotation.y = i < 2 ? steer : 0; h.rotation.z = kind === 'axle' ? tilt : tilt * .55 + e * (kind === 'push' || kind === 'active' ? .035 : .012); h.children[0].rotation.x = spin[i];
    }
    lay(RI, rods); lay(CI, coils); if (!ghost) stopM.color.set(brake ? '#ff3a26' : '#8e1712');
  };
  g.rig([st.ext, st.ext, st.ext, st.ext], 0, [0, 0, 0, 0], 0);
  g.dispose = () => { own.forEach(x => x.dispose()); mats.forEach(m => m.dispose()); if (RI) RI.dispose(); if (CI) CI.dispose(); };
  return g;
}
