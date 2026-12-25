// The building blocks of the scenery: rocks, trees, houses, towers. Everything is flat coloured triangles.
import * as THREE from 'three';
import { THEMES } from './themes.js';

let L = THEMES.najd, ROCK = L.rock, high = null;
const MUD = '#bb7f4d', MUD2 = '#a56b3e', WOOD = '#5a3018', GYP = '#fbf6ea';

let seed = 11;
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const rr = (a, b) => a + (b - a) * rnd();
const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

// What a triangle is made of, told by its colour: 0 plain, 1 sand, 2 rock, 3 asphalt, 5 leaf, 6 cloth, 7 snow, 8 grass
let KIND = new Map(); const LEAF = ['#3d7a3a', '#2f6632', '#7c8a45', '#8b9850', '#5c6a35', '#8a8452', '#9b945f', '#66734a', '#7c8a5c', '#8f9c6c', '#77794c', '#8f9060', '#a3a271', '#2f6b45', '#3b7d50', '#4b8f5c', '#39583a', '#446645', '#314e34'], CLOTH = ['#f5ecd8', '#e8dcc2', '#2a2320', '#3a302a', '#8e2a20'], CROP = ['#6f9a3e', '#7ba648', '#648d37', '#88b052', '#7f9a4a'];
const soil = c => { const k = new THREE.Color(c); return Math.min(k.r, k.g, k.b) > .72 ? 7 : k.g > k.r * .98 && k.g > k.b * 1.3 ? 8 : 1; };
const kinds = th => { KIND = new Map(); const put = (l, k) => [].concat(l || []).forEach(c => KIND.set(c, typeof k === 'function' ? k(c) : k)); put(th.rock, 2); if (th.high) { put(th.high.rock, c => soil(c) === 7 ? 7 : 2); put(th.high.sand, soil); put(th.high.cap, soil); } if (th.ring) put(th.ring[0], 2); put(th.cap, soil); put(th.sand, soil); for (let i = 0; i < 6; i++) put(th.roads[i] || Kinds.roads[i], [3, 1, 1, 7, 0, 1][i]); put(LEAF, 5); put(CLOTH, 6); put(CROP, 8); };
const Kinds = { roads: [] }, kindOf = c => KIND.get(c) || 0; export { Kinds, kinds };
// Collects flat triangles, each with its own colour, into one mesh.
class Tris {
  constructor() { this.p = []; this.c = []; this.m = []; if (Tris.tags) this.k = []; }
  tri(a, b, c, col, j = .05) {
    this.p.push(...a, ...b, ...c); const kd = kindOf(col); this.m.push(kd, kd, kd); if (this.k) this.k.push(Tris.tag);
    const k = new THREE.Color(col), s = 1 + (rnd() - .5) * 2 * j;
    for (let i = 0; i < 3; i++) this.c.push(k.r * s, k.g * s, k.b * s);
  }
  join(o) { const add = (a, b) => { for (let i = 0; i < b.length; i++) a.push(b[i]); }; add(this.p, o.p); add(this.c, o.c); add(this.m, o.m); if (this.k) add(this.k, o.k); }
  quad(a, b, c, d, col, j) { this.tri(a, b, c, col, j); this.tri(a, c, d, col, j); }
  // a box or tapered box standing at (x,y,z), turned by a
  box(x, y, z, w, h, d, col, a = 0, taper = 1, j) {
    const s = Math.sin(a), c = Math.cos(a), P = (u, v, t) => [x + u * c + t * s, y + v, z - u * s + t * c];
    const W = w / 2, D = d / 2, X = W * taper, Z = D * taper;
    const b = [P(-W, 0, -D), P(W, 0, -D), P(W, 0, D), P(-W, 0, D)], t = [P(-X, h, -Z), P(X, h, -Z), P(X, h, Z), P(-X, h, Z)];
    for (let i = 0; i < 4; i++) { const n = (i + 1) % 4; this.quad(b[n], b[i], t[i], t[n], col, j); }
    this.quad(t[3], t[2], t[1], t[0], col, j); this.quad(b[0], b[1], b[2], b[3], col, j);
    return P;
  }
  mesh(mat, shadow = true) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('aK', new THREE.Float32BufferAttribute(this.m, 1));
    g.computeVertexNormals(); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, mat); if (this.k) m.userData.k = this.k; m.castShadow = m.receiveShadow = shadow; return m;
  }
}
const rock = y => { const R = high && y > high.y ? high.rock : ROCK; return R[Math.floor(Math.abs(y * .34 + Math.sin(y * .21) * 1.3)) % R.length]; };
const cap = y => high && y > high.y ? high.cap : L.cap;
const rolling = (x, z) => Math.sin(x * .013 + 1) * Math.cos(z * .011) + .57 * Math.sin(x * .031 + z * .023);
let ground = (x, z) => 3 + 3.5 * rolling(x, z);

// flat-topped cliff: a slope of fallen rock at the foot, then straight layered walls
function butte(T, x, z, R, H, n = 7, flat = 0) {
  const y0 = ground(x, z) - 4, lv = Math.max(3, Math.round(H / 9)), rot = rr(0, 6), sq = rr(.6, 1.35), side = [...Array(n)].map(() => rr(.78, 1.2));
  const ring = l => { const f = l / lv, k = (f < .4 ? 1.62 - f * 1.55 : 1 - (f - .4) * .1) * (l % 2 ? .97 : 1.025);
    return side.map((s, i) => { const a = rot + i / n * 6.283; return [x + Math.cos(a) * R * k * s, y0 + H * f + (l && l < lv ? rr(-1, 1) : 0), z + Math.sin(a) * R * k * s * sq]; }); };
  let A = ring(0);
  for (let l = 1; l <= lv; l++) { const B = ring(l); for (let i = 0; i < n; i++) { const m = (i + 1) % n; T.quad(A[m], A[i], B[i], B[m], rock(A[i][1] + 4), .07); } A = B; }
  for (let i = 1; i < n - 1; i++) T.tri(A[0], A[i + 1], A[i], cap(y0 + H), .04);
  return y0 + H;
}
function palm(T, x, y, z, h) {
  const lean = rr(-.12, .12), lz = rr(-.12, .12); let px = x, pz = z, r = .34;
  for (let k = 0; k < 4; k++) { T.box(px, y + h * k / 4, pz, r * 2, h / 4 + .1, r * 2, k % 2 ? '#8a5a36' : '#744729', k, .8); px += lean * h / 4; pz += lz * h / 4; r *= .88; }
  const Y = y + h;
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * 6.283 + rr(-.2, .2), c = Math.cos(a), s = Math.sin(a), L = rr(2.6, 3.5), col = i % 2 ? '#3d7a3a' : '#2f6632';
    const m = [px + c * L * .55, Y + .85, pz + s * L * .55], e = [px + c * L, Y - .9, pz + s * L], o = [px, Y, pz];
    const l = [m[0] - s * .5, m[1] - .35, m[2] + c * .5], q = [m[0] + s * .5, m[1] - .35, m[2] - c * .5];
    T.tri(o, l, m, col); T.tri(o, m, q, col); T.tri(l, e, m, col); T.tri(m, e, q, col); T.tri(o, m, l, col); T.tri(o, q, m, col); T.tri(l, m, e, col); T.tri(m, q, e, col);
  }
  T.box(px, Y - .35, pz, .7, .5, .7, '#b5542c', 0, .6);
}
function acacia(T, x, y, z, h) {
  const a = rr(0, 6); T.box(x, y, z, .5, h * .62, .5, '#6b4a30', a, .7);
  for (const s of [-1, 1]) { const u = Math.cos(a) * s, v = Math.sin(a) * s; for (let k = 0; k < 3; k++) T.box(x + u * h * .13 * (k + 1), y + h * (.5 + k * .1), z + v * h * .13 * (k + 1), .3, h * .13, .3, '#6b4a30', a, .8); }
  const n = 7, top = [x, y + h * 1.02, z], bot = [x, y + h * .78, z], ring = [...Array(n)].map((_, i) => { const b = i / n * 6.283, q = h * rr(.5, .72); return [x + Math.cos(b) * q, y + h * rr(.84, .9), z + Math.sin(b) * q]; });
  for (let i = 0; i < n; i++) { const m = (i + 1) % n; T.tri(top, ring[m], ring[i], i % 2 ? '#7c8a45' : '#8b9850', .06); T.tri(bot, ring[i], ring[m], '#5c6a35', .05); }
}
// Najdi mud-brick tower: tapered walls, triangle openings, pointed crenellations
function tower(T, x, y, z, w, h, a) {
  const tp = .82, P = T.box(x, y, z, w, h, w, MUD, a, tp, .03), W = w * tp;
  T.box(x, y + h, z, W + .3, .5, W + .3, GYP, a, 1, .02);
  const n = Math.max(3, Math.round(W / 1.3));
  for (let s = 0; s < 4; s++) for (let i = 0; i < n; i++) {
    const u = (i + .5) / n * W - W / 2, b = a + s * Math.PI / 2, c = Math.cos(b), q = Math.sin(b), o = W / 2 + .1, H = h + .5, k = W / n * .5;
    const R = (uu, v, t) => [x + uu * c + t * q, y + v, z - uu * q + t * c];
    T.tri(R(u - k, H, o), R(u + k, H, o), R(u, H + 1.1, o), GYP, .02); T.tri(R(u + k, H, o), R(u - k, H, o), R(u, H + 1.1, o), '#d9c6a6', .02);
    { const v = 1 - 1.5 / h, f = w / 2 * (1 - (1 - tp) * v) + .05, e = w / 2 * (1 - (1 - tp) * (v - .9 / h)) + .05; T.tri(R(u + k, h * v, f), R(u - k, h * v, f), R(u, h * v - .9, e), GYP, .02); }   // gypsum band, points down
    if (i % 2 === 0) for (const v of [.5, .7]) { const f = w / 2 * (1 - (1 - tp) * v) + .06, g = w / 2 * (1 - (1 - tp) * (v + .8 / h)) + .06; T.tri(R(u - .32, h * v, f), R(u + .32, h * v, f), R(u, h * v + .8, g), '#4a2413', 0); }
  }
  return P;
}
function camel(T, x, y, z, a, s = 1) {
  const c = Math.cos(a), q = Math.sin(a), at = (u, t) => [x + (u * c + t * q) * s, z + (-u * q + t * c) * s], C = '#d9a56a', B = (u, v, t, w, h, d, tp = 1, col = C) => { const [X, Z] = at(u, t); T.box(X, y + v * s, Z, w * s, h * s, d * s, col, a, tp, .03); };
  for (const [u, t] of [[.3, .8], [-.3, .8], [.3, -.8], [-.3, -.8]]) B(u, 0, t, .2, 1.4, .2, .9, '#c08c54');
  B(0, 1.3, 0, .9, .9, 2.2, .85); B(0, 2.1, -.1, .7, .8, 1, .25); B(0, 1.7, 1.25, .35, 1.4, .4, .8); B(0, 2.9, 1.55, .36, .4, .9, .75); B(0, 1.45, -.05, .96, .5, .9, 1, '#8e2a20');
}
// A walled mud palace like the old ones around Diriyah
function fort(T, x, y, z, a) {
  const c = Math.cos(a), s = Math.sin(a), at = (u, t) => [x + u * c + t * s, z - u * s + t * c], tw = (u, t, w, h) => { const [X, Z] = at(u, t); tower(T, X, y, Z, w, h, a); };
  for (const [u, t, w, d] of [[0, 9, 34, 1.6], [0, -9, 34, 1.6], [17, 0, 1.6, 18], [-17, 0, 1.6, 18]]) { const [X, Z] = at(u, t); T.box(X, y, Z, w, 8, d, MUD, a, .97, .03); T.box(X, y + 8, Z, w, .45, d, GYP, a, 1, .02); }
  for (let i = -8; i <= 8; i++) { const [X, Z] = at(i * 1.9, 9.95), [P, Q] = at(i * 1.9 - .8, 9.95), [M, N] = at(i * 1.9 + .8, 9.95); T.tri([P, y + 7.3, Q], [X, y + 5.9, Z], [M, y + 7.3, N], GYP, .02); }
  tw(-17, 9, 6.5, 14); tw(17, 9, 6.5, 12); tw(-17, -9, 6, 13); tw(17, -9, 6, 16); tw(-5, -2, 9, 13); tw(6, -1, 7.5, 17);
  { const [X, Z] = at(0, 10); T.box(X, y, Z, 4.6, 5.4, .5, GYP, a, 1, .02); const [P, Q] = at(0, 10.3); T.box(P, y, Q, 3.5, 4.7, .3, WOOD, a, 1, .02); }
}

// Gypsum board with a band of mud-brown triangles, for the gates
export function najdCanvas(w, h, words) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  g.fillStyle = GYP; g.fillRect(0, 0, w, h); const band = h * .24, n = Math.round(w / band), k = w / n;
  g.fillStyle = '#8a5230'; for (const [y, d] of [[0, 1], [h, -1]]) { g.fillRect(0, d > 0 ? 0 : h - h * .05, w, h * .05); for (let i = 0; i < n; i++) { g.beginPath(); g.moveTo(i * k, y); g.lineTo((i + 1) * k, y); g.lineTo((i + .5) * k, y + d * band); g.fill(); } }
  g.fillStyle = '#3a1e0e'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${h * .38}px Kufam, sans-serif`; if (/[\u0600-\u06ff]/.test(words)) { g.font = `900 ${h * .46}px Kufam, sans-serif`; g.direction = 'rtl'; } g.fillText(words, w / 2, h * .53);
  return c;
}


function butteTo(T, x, z, R, y0, top) {
  const n = 7, H = top - y0 + 3, rot = rr(0, 6), side = [...Array(n)].map(() => rr(.85, 1.15)); let A = null; const lv = Math.max(3, Math.round(H / 8));
  for (let l = 0; l <= lv; l++) { const f = l / lv, B = side.map((s, i) => { const a = rot + i / n * 6.283, r = R * s * (1.5 - .5 * f); return [x + Math.cos(a) * r, y0 - 3 + H * f, z + Math.sin(a) * r]; }); if (A) for (let i = 0; i < n; i++) { const m = (i + 1) % n; T.quad(A[m], A[i], B[i], B[m], rock(A[i][1]), .07); } A = B; }
  for (let i = 1; i < n - 1; i++) T.tri(A[0], A[i + 1], A[i], cap(top), .04);
}


// ---------- shapes the regions share ----------
export function setTheme(t, groundFn, s = 11) { L = t; ROCK = t.rock; high = t.high || null; ground = groundFn; seed = s; }
export const G0 = (x, z) => ground(x, z);
export { Tris, rnd, rr, hash, rock, cap, butte, butteTo, palm, acacia, tower, fort, camel, rolling, MUD, MUD2, WOOD, GYP };
const pick = a => a[Math.floor(rnd() * a.length)];
export function cyl(T, x, y, z, r, h, n, col, tp = 1, cap = col) {
  const p = (i, R, Y) => { const a = i / n * 6.28318; return [x + Math.cos(a) * R, Y, z + Math.sin(a) * R]; };
  for (let i = 0; i < n; i++) { T.quad(p(i + 1, r, y), p(i, r, y), p(i, r * tp, y + h), p(i + 1, r * tp, y + h), Array.isArray(col) ? col[i % col.length] : col, .02); if (tp > .02) T.tri([x, y + h, z], p(i + 1, r * tp, y + h), p(i, r * tp, y + h), Array.isArray(cap) ? cap[0] : cap, .01); }
}
// a lump: bushes, boulders, domes, hills
export function blob(T, x, y, z, r, h, n, cols, rough = .25) {
  const o = rr(0, 6), ring = (k, v) => [...Array(n)].map((_, i) => { const a = o + i / n * 6.283, q = r * k * (1 + (rnd() - .5) * rough * 2); return [x + Math.cos(a) * q, y + h * v * (1 + (rnd() - .5) * rough * .5), z + Math.sin(a) * q]; });
  const A = ring(.86, 0), B = ring(1, .42), C = ring(.6, .84), top = [x + r * .1, y + h, z];
  for (let i = 0; i < n; i++) { const m = (i + 1) % n; T.quad(A[m], A[i], B[i], B[m], cols[0], .07); T.quad(B[m], B[i], C[i], C[m], cols[1 % cols.length], .07); T.tri(top, C[m], C[i], cols[cols.length - 1], .05); }
}
const bush = (cols, trunk) => (T, x, y, z, s = 1) => { if (trunk) T.box(x, y, z, .4 * s, 1.6 * s, .4 * s, '#6b4a30', rr(0, 3), .7); blob(T, x, y + (trunk ? 1.1 : 0) * s, z, 1.7 * s, 2.3 * s, 6, cols, .3); };
const shrub = bush(['#8a8452', '#9b945f']), olive = bush(['#66734a', '#7c8a5c', '#8f9c6c'], 1), ghada = bush(['#77794c', '#8f9060', '#a3a271'], 1), mangrove = bush(['#2f6b45', '#3b7d50', '#4b8f5c']);
function juniper(T, x, y, z, s = 1) { T.box(x, y, z, .5 * s, 1.4 * s, .5 * s, '#5b4030', 0, .8); for (const [h, r, H] of [[.8, 2, 3.2], [2.6, 1.5, 2.9], [4.3, .95, 2.5]]) cyl(T, x, y + h * s, z, r * s, H * s, 6, ['#39583a', '#446645', '#314e34'], .01); }
export function boulder(T, x, y, z, r) { blob(T, x, y - r * .3, z, r, r * rr(1, 1.7), 6, [rock(y), rock(y + 5), rock(y + 9)], .3); }
function granite(T, x, y, z, s = 1) { for (let i = 0; i < 4; i++) blob(T, x + rr(-7, 7) * s, y - 2, z + rr(-7, 7) * s, rr(5, 10) * s, rr(9, 24) * s, 7, [rock(i * 3), rock(i * 5 + 2), rock(i * 7 + 4)], .22); }
// windows on the four sides of a box
function windows(T, x, y, z, w, h, d, a, col, gap = 3.2, size = 1.1, E = null) {
  for (let f = 0; f < 4; f++) {
    const W = f % 2 ? d : w, D = (f % 2 ? w : d) / 2 + .06, b = a + f * Math.PI / 2, c = Math.cos(b), s = Math.sin(b), n = Math.max(1, Math.floor(W / gap)), m = Math.max(1, Math.floor((h - 1) / gap));
    const P = (u, v) => [x + u * c + D * s, y + v, z - u * s + D * c];
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const u = (i + .5) / n * W - W / 2, v = (j + .55) / m * h, lit = E && rnd() < .55; (lit ? E : T).quad(P(u - size / 2, v - size * .6), P(u + size / 2, v - size * .6), P(u + size / 2, v + size * .6), P(u - size / 2, v + size * .6), lit ? pick(['#ffd98a', '#ffe9b8', '#ffc46b', '#cfe6ff']) : col, .02); }
  }
}
export function mosque(T, x, y, z, a, s = 1, col = '#f5efe2') {
  const c = Math.cos(a), q = Math.sin(a), at = (u, t) => [x + (u * c + t * q) * s, z + (-u * q + t * c) * s];
  T.box(x, y, z, 14 * s, 6 * s, 12 * s, col, a, 1, .02); windows(T, x, y, z, 14 * s, 6 * s, 12 * s, a, '#6b8a96', 2.6 * s, .9 * s);
  cyl(T, x, y + 6 * s, z, 4 * s, 1 * s, 10, col); blob(T, x, y + 7 * s, z, 4 * s, 4.4 * s, 10, ['#e6ddc8', '#eee6d4', '#f7f1e4'], 0);
  const [mx, mz] = at(-9, 5); T.box(mx, y, mz, 2.4 * s, 13 * s, 2.4 * s, col, a, .92, .02); cyl(T, mx, y + 13 * s, mz, 1.7 * s, .5 * s, 8, '#dccfb2'); cyl(T, mx, y + 13.5 * s, mz, .85 * s, 5 * s, 8, col, .8); cyl(T, mx, y + 18.5 * s, mz, .8 * s, 2 * s, 8, '#dccfb2', .02);
}
function mudhouse(T, x, y, z, a) { const w = rr(7, 11), d = rr(7, 10), h = rr(4.5, 9); if (rnd() < .3) return tower(T, x, y - 1, z, rr(5, 7), rr(9, 14), a); T.box(x, y - 1, z, w, h + 1, d, pick([MUD, '#c28853', '#b27646']), a, .95, .03); T.box(x, y + h, z, w * .97, .45, d * .97, GYP, a, 1, .02); windows(T, x, y, z, w * .97, h, d * .97, a, '#4a2413', 3.4, .7);
  for (const [u, t] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const c = Math.cos(a), s = Math.sin(a), X = u * w * .45, Z = t * d * .45; T.box(x + X * c + Z * s, y + h, z - X * s + Z * c, 1.1, 1.8, 1.1, GYP, a, .15, .02); } }
// Asir stone house with the painted bands of the region
function asirhouse(T, x, y, z, a, w = rr(8, 11), H = 0) { const n = Math.floor(rr(2, 5)), h = H || n * 3.4, d = w * rr(.8, 1), tp = .9; T.box(x, y - 3, z, w, h + 3, d, pick(['#a58d70', '#b39b7c', '#e9dfcb', '#96806a']), a, tp, .04); const P = ['#c9342b', '#1e6fb0', '#f0b41c', '#1c8a5a'];
  for (let i = 1; i <= n; i++) T.box(x, y + h * i / n - .5, z, w * (1.02 - (1 - tp) * i / n), .45, d * (1.02 - (1 - tp) * i / n), i % 2 ? GYP : pick(P), a, 1, .02);
  windows(T, x, y, z, w * .97, h, d * .97, a, pick(P), 3.4, .95); T.box(x, y + h, z, w * tp, .8, d * tp, GYP, a, .96, .02); }
// Red Sea coral-stone house with wooden balconies
function coralhouse(T, x, y, z, a, w = rr(8, 11)) { const n = Math.floor(rr(2, 5)), h = n * 3.5, d = rr(8, 10); T.box(x, y - 2, z, w, h + 2, d, pick(['#f3ead8', '#eadfc8', '#f8f2e6', '#e3d6bd']), a, 1, .02); T.box(x, y + h, z, w * .9, .7, d * .9, '#dccdb0', a, 1, .02);
  for (let f = 0; f < 4; f++) { const b = a + f * Math.PI / 2, c = Math.cos(b), s = Math.sin(b), D = (f % 2 ? w : d) / 2, W = f % 2 ? d : w; for (const u of W > 9 ? [-W / 4, W / 4] : [0]) { const X = x + u * c + (D + .4) * s, Z = z - u * s + (D + .4) * c, k = pick(['#7a4a26', '#8a5a30', '#2f7f86', '#6b3f20']); T.box(X, y + 3, Z, 2.3, h - 4, 1, k, b, 1, .04); for (let i = 1; i < n; i++) T.box(X, y + 3 + (i - .1) * (h - 4) / Math.max(1, n - 1), Z, 2.6, .25, 1.3, '#e9d9b8', b, 1, .02); T.box(X, y, Z - 0, 1.5, 2.5, .9, '#5a3018', b, 1, .02); } } }
function city(T, x, y, z, a, style, E) {
  const tall = rnd() < .16, w = rr(12, 22), d = rr(12, 20), h = tall ? rr(38, 80) : rr(9, 26);
  const c = style === 'glass' ? pick(['#cfd9d6', '#e6e2d6', '#b9cdd2', '#d9cdb4']) : style === 'lit' ? pick(['#5b6180', '#6a6f8d', '#4c526f', '#77789a']) : pick(['#e3cda6', '#d9bf94', '#ecdcbf', '#cfb48a', '#f0e6d2']);
  T.box(x, y - 2, z, w, h + 2, d, c, a, 1, .02); T.box(x, y + h, z, w * .6, 2.4, d * .5, style === 'lit' ? '#3f4562' : '#c5b593', a, 1, .02);
  if (tall) for (let i = 1; i < h / 4; i++) T.box(x, y + i * 4, z, w + .3, 1.7, d + .3, style === 'lit' ? '#2b3252' : pick(['#5f8fa0', '#6b9aa8']), a, 1, .03); else windows(T, x, y, z, w, h, d, a, style === 'lit' ? '#343a5a' : '#7d6a50', 4, 1.6, style === 'lit' ? E : null);
}
function tent(T, x, y, z, a) { const c = Math.cos(a), s = Math.sin(a), P = (u, v, t) => [x + u * c + t * s, y + v, z - u * s + t * c], K = '#2a2320'; for (let i = 0; i < 4; i++) { const u = -9 + i * 4.5, U = u + 4.5, v = 2.6 + (i % 2) * .5, V = 2.6 + ((i + 1) % 2) * .5; T.quad(P(u, 0, -4), P(U, 0, -4), P(U, V, 0), P(u, v, 0), K); T.quad(P(U, V, 0), P(U, 0, -4), P(u, 0, -4), P(u, v, 0), K); T.quad(P(u, v, 0), P(U, V, 0), P(U, 1.7, 4), P(u, 1.7, 4), i % 2 ? '#3a302a' : K); T.quad(P(u, 1.7, 4), P(U, 1.7, 4), P(U, V, 0), P(u, v, 0), '#8e2a20'); } T.box(x, y, z, 14, .3, 5, '#a8322a', a, 1, .03); }
const herd = (T, x, y, z) => { for (let i = 0, n = 3 + Math.floor(rnd() * 3); i < n; i++) { const X = x + rr(-9, 9), Z = z + rr(-9, 9); camel(T, X, ground(X, Z) - .1, Z, rr(0, 6), rr(1, 1.3)); } };
function stones(T, x, y, z) { for (let i = 0; i < 4; i++) { const h = rr(3, 6.5); T.box(x + rr(-3, 3), y - .5, z + rr(-3, 3), rr(.9, 1.5), h, rr(.7, 1), pick(['#a9825a', '#b98f64', '#97714c']), rr(0, 3), rr(.6, .95), .05); } }
export function tank(T, x, y, z, r = rr(9, 15), h = rr(8, 13)) { cyl(T, x, y - 1, z, r, h + 1, 14, ['#efeae0', '#e4ded2'], 1, '#d8d2c5'); cyl(T, x, y + h * .72, z, r + .12, h * .12, 14, pick(['#c9342b', '#1e6fb0', '#e0a21c', '#4d7a56'])); T.box(x + r, y, z, 1.4, h, 3, '#8b8f94', 0, 1, .03); }
export function flare(T, x, y, z, E) { const h = rr(34, 58); for (let i = 0; i < 6; i++) cyl(T, x, y + h * i / 6, z, 1.7 - i * .15, h / 6, 7, i % 2 ? '#d5dadd' : '#c9342b', .95); if (rnd() < .5) { cyl(E, x, y + h, z, 1.1, 3, 6, '#ff9d2e', 1.5); cyl(E, x, y + h + 3, z, 1.7, 6, 6, '#ffc94d', .02); } }
export function piperack(T, x, y, z, a, len = 60) { const c = Math.cos(a), s = Math.sin(a); for (let u = -len / 2; u <= len / 2; u += 10) { for (const t of [-3, 3]) T.box(x + u * c + t * s, y - 1, z - u * s + t * c, .5, 9, .5, '#7a828a', a); T.box(x + u * c, y + 7.6, z - u * s, .5, .5, 7, '#7a828a', a); } ['#c9c4b8', '#e0a21c', '#4f8b98', '#b8573a', '#d9d5cb'].forEach((k, i) => T.box(x + (i - 2) * 1.2 * s, y + 8.1, z + (i - 2) * 1.2 * c, len, .8, .8, k, a, 1, .02)); }
const BOX = ['#b7402e', '#22628f', '#e0a21c', '#3d7d57', '#c96a2b', '#d7d3c8', '#5a4a78'];
export function stackbox(T, x, y, z, a, n = 1 + Math.floor(rnd() * 4)) { for (let i = 0; i < n; i++) { T.box(x, y - .2 + i * 2.7, z, 2.6, 2.6, 12.2, pick(BOX), a + rr(-.01, .01), 1, .03); } }
export function crane(T, x, y, z, a) { const c = Math.cos(a), s = Math.sin(a), B = (u, v, t, w, h, d, k = '#c9502e') => T.box(x + u * c + t * s, y + v, z - u * s + t * c, w, h, d, k, a, 1, .02); for (const u of [-8, 8]) for (const t of [-9, 9]) B(u, 0, t, 1.5, 34, 1.5); for (const u of [-8, 8]) { B(u, 12, 0, 1.2, 1.2, 18); B(u, 33, 0, 1.6, 1.8, 20); } B(0, 34, 12, 3, 2, 78); B(0, 36, -6, 1.4, 16, 1.4); B(0, 36, -14, 7, 5, 9, '#efeae0'); B(0, 29, 30, 5, 3, 3, '#e0a21c'); }
export function lampPost(T, E, x, y, z, a, h = 11, tall = 0) { T.box(x, y, z, .32, h, .32, '#8b8f94', a, .6, .02); const c = Math.cos(a), s = Math.sin(a); if (tall) { T.box(x, y + h, z, 5, 1.8, .5, '#5a6070', a); for (let i = -2; i <= 2; i++) E.box(x + i * .95 * c + .3 * s, y + h + .3, z - i * .95 * s + .3 * c, .75, 1.2, .2, '#fdfbff', a, 1, 0); } else { T.box(x + 1.5 * s, y + h, z + 1.5 * c, .25, .22, 3.2, '#8b8f94', a); E.box(x + 2.8 * s, y + h - .12, z + 2.8 * c, .5, .12, 1.1, '#fff3cf', a, 1, 0); } }
export function disc(T, x, y, z, r, cols, n = 28) { for (let i = 0; i < n; i++) { const a = i / n * 6.283, b = (i + 1) / n * 6.283; for (let k = 0; k < 3; k++) { const p = (t, q) => [x + Math.cos(t) * q, y, z + Math.sin(t) * q], q0 = r * k / 3, q1 = r * (k + 1) / 3; k ? T.quad(p(a, q0), p(b, q0), p(b, q1), p(a, q1), cols[(i + k) % cols.length], .04) : T.tri(p(0, 0), p(b, q1), p(a, q1), cols[i % cols.length], .04); } } }
export function pivot(T, x, y, z, r) { disc(T, x, y, z, r, ['#6f9a3e', '#7ba648', '#648d37', '#88b052']); const a = rr(0, 6); for (let i = 1; i < 6; i++) { const X = x + Math.cos(a) * r * i / 5.2, Z = z + Math.sin(a) * r * i / 5.2; for (const o of [-1, 1]) T.box(X - Math.sin(a) * o, y, Z + Math.cos(a) * o, .3, 3.2, .3, '#d5dadd', a); } T.box(x + Math.cos(a) * r * .48, y + 3.2, z + Math.sin(a) * r * .48, r * .96, .4, .4, '#d5dadd', -a); }
function palmfarm(T, x, y, z, a) { const c = Math.cos(a), s = Math.sin(a); for (let i = -2; i <= 2; i++) for (let j = -1; j <= 1; j++) { const u = i * 7, t = j * 8, X = x + u * c + t * s, Z = z - u * s + t * c, Y = ground(X, Z); T.box(X, Y - .2, Z, 4, .5, 4, '#7f9a4a', a, .9); palm(T, X, Y, Z, rr(5, 8)); } }
export function dhow(T, x, y, z, a, s = 1) { const c = Math.cos(a), q = Math.sin(a), P = (u, v, t) => [x + (u * c + t * q) * s, y + v * s, z + (-u * q + t * c) * s], W = '#7a4a26', D = '#5f3719', S = [[-7, 1.9, 2.4], [-3, 2.5, 1.7], [3, 2.4, 1.7], [8.5, .15, 3.6]]; for (let i = 0; i < 3; i++) { const [t, w, h] = S[i], [t2, w2, h2] = S[i + 1]; for (const e of [-1, 1]) { const A = P(e * w, h, t), B = P(e * w2, h2, t2), C = P(0, -1, t2 * .8), F = P(0, -1, t * .8); e > 0 ? T.quad(F, C, B, A, W) : T.quad(A, B, C, F, W); } T.quad(P(-w, h - .5, t), P(-w2, h2 - .5, t2), P(w2, h2 - .5, t2), P(w, h - .5, t), D); } T.quad(P(-1.9, 2.4, -7), P(1.9, 2.4, -7), P(0, -1, -5.6), P(0, -1, -5.6), W); T.box(x, y, z, .35 * s, 12 * s, .35 * s, D, a); for (const [A, B, C] of [[P(0, 11.5, -5), P(0, 3, 5.5), P(1.8, 3, -4)]]) { T.tri(A, B, C, '#f5ecd8', .01); T.tri(A, C, B, '#e8dcc2', .01); } }
export function cablecar(T, a, b, n = 6) { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L2 = Math.hypot(...d), ang = Math.atan2(d[0], d[2]); for (let i = 0; i < 20; i++) for (const o of [-2, 2]) { const p = k => [a[0] + d[0] * k + Math.cos(ang) * o, a[1] + d[1] * k - Math.sin(k * Math.PI) * L2 * .05, a[2] + d[2] * k - Math.sin(ang) * o], q = p(i / 20), r = p((i + 1) / 20), u = v => [v[0], v[1] + .22, v[2]]; T.quad(q, r, u(r), u(q), '#3d4146', 0); T.quad(r, q, u(q), u(r), '#3d4146', 0); if (i % 4 === (o > 0 ? 1 : 3)) { T.box(q[0], q[1] - 4.4, q[2], 2.4, 2.8, 3, pick(['#c9342b', '#e0a21c', '#1e6fb0']), ang, .9); T.box(q[0], q[1] - 1.6, q[2], .2, 1.8, .2, '#3d4146', ang); } } }
function baboon(T, x, y, z, a) { const c = Math.cos(a), s = Math.sin(a); blob(T, x, y, z, .5, 1, 5, ['#8d7a63', '#a08c73', '#b7a48b'], .1); blob(T, x + s * .3, y + .8, z + c * .3, .34, .6, 5, ['#c2b29a', '#b09c80', '#a08c73'], .1); T.box(x + s * .62, y + 1, z + c * .62, .22, .22, .3, '#b4574a', a); }

// name: [builder, room it needs (m), nearest, farthest]
// small groups, so a roadside reads as a grove or a pile of rock and not as one lone tree
const group = (f, n, R, lo, hi) => (T, x, y, z) => { const o = rr(0, 6), m = n + Math.floor(rnd() * 3); for (let i = 0; i < m; i++) { const a = o + i * 2.4, q = R * Math.sqrt((i + .3) / m), X = x + Math.cos(a) * q, Z = z + Math.sin(a) * q; f(T, X, ground(X, Z) - .3, Z, rr(lo, hi)); } };
export const SCATTER = {
  palm: [(T, x, y, z) => palm(T, x, y - .2, z, rr(6, 11)), 3, 5, 90], acacia: [(T, x, y, z) => acacia(T, x, y - .2, z, rr(5, 9)), 5, 9, 110], juniper: [(T, x, y, z) => juniper(T, x, y - .3, z, rr(.9, 1.7)), 3, 6, 130],
  shrub: [(T, x, y, z) => shrub(T, x, y - .3, z, rr(.4, 1)), 2, 4, 100], olive: [(T, x, y, z) => olive(T, x, y - .2, z, rr(1.2, 1.9)), 4, 6, 90], ghada: [(T, x, y, z) => ghada(T, x, y - .3, z, rr(1, 2)), 4, 5, 110], mangrove: [(T, x, y, z) => mangrove(T, x, Math.max(y, -.8) - .4, z, rr(1, 2)), 4, 9, 60],
  boulder: [(T, x, y, z) => boulder(T, x, y, z, rr(1.5, 5)), 6, 7, 110], granite: [(T, x, y, z) => granite(T, x, y, z, rr(.6, 1.7)), 24, 20, 200], stones: [stones, 4, 5, 40], mudhouse: [(T, x, y, z, a) => mudhouse(T, x, y, z, a), 8, 9, 80], asirhouse: [(T, x, y, z, a) => asirhouse(T, x, y, z, a), 8, 9, 120], coralhouse: [(T, x, y, z, a) => coralhouse(T, x, y, z, a), 9, 10, 90],
  city: [(T, x, y, z, a, o, E) => city(T, x, y, z, a, o, E), 15, 14, 190], tent: [tent, 11, 16, 70], camelherd: [herd, 11, 14, 70], tank: [(T, x, y, z) => tank(T, x, y, z), 16, 6, 130], stack: [(T, x, y, z, a, o, E) => flare(T, x, y, z, E), 4, 10, 170], piperack: [piperack, 32, 6, 120], stackbox: [(T, x, y, z, a) => { for (const o of [0, 3]) stackbox(T, x + o * Math.cos(a), y, z - o * Math.sin(a), a); }, 9, 3, 90], crane: [crane, 34, 24, 150],
  boat: [(T, x, y, z) => dhow(T, x, 0, z, rr(0, 6), rr(.9, 1.3)), 11, 8, 90],
  palmgrove: [group(palm, 4, 7, 7, 12), 8, 3, 60], wood: [group(juniper, 4, 7, 1.1, 2.1), 8, 3, 60], olivegrove: [group(olive, 4, 8, 1.4, 2.3), 9, 3, 60], ghadagrove: [group(ghada, 4, 8, 1.3, 2.4), 9, 3, 60], acaciagrove: [group(acacia, 2, 8, 6, 10), 10, 3, 60], rocks: [group((T, x, y, z, s) => boulder(T, x, y, z, s), 3, 7, 2, 6), 11, 3, 60], outcrop: [(T, x, y, z) => butte(T, x, z, rr(8, 13), rr(13, 26), 7), 19, 4, 60], shrubs: [group(shrub, 5, 8, .6, 1.2), 9, 2, 40],
  pivot: [(T, x, y, z) => pivot(T, x, y + .7, z, 42), 46, 20, 300], palmfarm: [palmfarm, 20, 5, 120], baboon: [(T, x, y, z, a) => baboon(T, x, y, z, a), 1, 1.5, 9]
};
export const STREET = { mud: mudhouse, asir: asirhouse, coral: coralhouse, market: mudhouse };
