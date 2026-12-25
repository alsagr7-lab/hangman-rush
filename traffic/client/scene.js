// The 3D view, shared by the phones and the helicopter: road, scenery, traffic and everyone's car.
import * as THREE from 'three';
import { Tris, setTheme, SCATTER, rr, rnd, lampPost, G0 } from './props.js';
import { THEMES } from './themes.js';
import { buildCar, stance } from './cars.js';
import { LANES, LANE, HALF, LOOP, ROAD, roadAt, laneD, near, wrap } from '../shared/road.mjs';
import { KINDS } from '../shared/traffic.mjs';
import { CARS } from '../shared/drive.mjs';
const FAR_L = HALF + 1.2, FAR_R = HALF + 21.5, SEG = 8, CHUNK = 160, A = {}, B = {};   // the other carriageway is on the left
// the loop runs through four kinds of country
const LANDS = [
  { t: 'capital', near: [['city', 'beige', 9], ['palm', '', 9]], far: [['city', 'beige', 10]] },
  { t: 'farms', near: [['palmgrove', '', 4], ['acaciagrove', '', 2]], far: [['palmfarm', '', 2], ['camelherd', '', 1]] },
  { t: 'najdtown', near: [['mudhouse', '', 6], ['palm', '', 8]], far: [['mudhouse', '', 6], ['palmgrove', '', 3]] },
  { t: 'nafud', near: [['shrubs', '', 5], ['rocks', '', 2]], far: [['granite', '', 3], ['tent', '', .6], ['camelherd', '', .7]] }
];
const landAt = s => { const q = wrap(s) / LOOP * 4; return [Math.floor(q) % 4, q - Math.floor(q)]; };
const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const hump = (x, z) => Math.sin(x * .011 + 1) * Math.cos(z * .009) + .5 * Math.sin(x * .027 + z * .019);
// ground height at a place beside the road; e: metres past the outer edge
function groundY(x, z, roadY, e) { const k = Math.min(1, Math.max(0, e / 70)), h = 2.5 + 3 * hump(x, z); return roadY - .35 + (h - roadY + .35) * k * k * (3 - 2 * k); }
let hint = 0;
function lie(x, z) { // nearest place on the loop
  let best = 1e18, b = 0; const R = ROAD; for (let i = -60; i <= 60; i += 4) { const j = (hint + i + R.N) % R.N, q = (R.x[j] - x) ** 2 + (R.z[j] - z) ** 2; if (q < best) { best = q; b = j; } }
  if (best > 90000) for (let j = 0; j < R.N; j += 8) { const q = (R.x[j] - x) ** 2 + (R.z[j] - z) ** 2; if (q < best) { best = q; b = j; } }
  const h = R.h[b], d = (x - R.x[b]) * Math.cos(h) - (z - R.z[b]) * Math.sin(h); return [b * 2, d];
}
const ground = (x, z) => { const [s, d] = lie(x, z), y = ROAD.y[Math.floor(s / 2) % ROAD.N]; return groundY(x, z, y, d > 0 ? d - FAR_R : -d - HALF - 1); };

function vehicle(k) { // white is painted per car; everything else stays dark
  const T = new Tris(), o = KINDS[k], L = o.l * 2, W = o.w * 2, id = o.id, P = '#ffffff', D = '#23262c', b = (x, y, z, w, h, d, c, tp = 1) => T.box(x, y, z, w, h, d, c, 0, tp, 0);
  const wheels = (zs, r) => { for (const z of zs) for (const x of [-1, 1]) b(x * (W / 2 - .12), 0, z, .26, r * 2, r * 2, '#17181b'); }, lamps = (y, z0 = -L / 2, z1 = L / 2) => { for (const x of [-1, 1]) { b(x * (W / 2 - .28), y, z0 - .02, .42, .17, .06, '#ff2a1c'); b(x * (W / 2 - .28), y - .05, z1 + .02, .4, .18, .06, '#fff3cf'); } };
  if (id === 'sedan') { b(0, .3, 0, W, .55, L, P, .97); b(0, .85, -.25, W * .9, .52, L * .5, D, .76); b(0, 1.36, -.25, W * .68, .06, L * .36, P); wheels([1.35, -1.35], .32); lamps(.62); }
  else if (id === 'suv') { b(0, .38, 0, W, .72, L, P, .98); b(0, 1.1, -.4, W * .93, .62, L * .7, D, .86); b(0, 1.71, -.4, W * .8, .07, L * .6, P); wheels([1.4, -1.4], .38); lamps(.8); }
  else if (id === 'pickup') { b(0, .42, 0, W, .62, L, P, .98); b(0, 1.04, .5, W * .92, .66, 1.9, D, .84); b(0, 1.69, .5, W * .78, .07, 1.6, P); b(0, 1.02, -1.6, W * .84, .05, 1.9, '#3b3f46'); for (const x of [-1, 1]) b(x * (W / 2 - .06), 1.02, -1.6, .1, .26, 2.1, P); wheels([1.6, -1.6], .4); lamps(.78); }
  else if (id === 'van') { b(0, .36, 0, W, 1.62, L, P, .93); b(0, 1.28, L / 2 - .5, W * .94, .55, .95, D, .92); b(0, 1.3, -L / 2 - .01, W * .7, .5, .05, D); wheels([1.6, -1.6], .36); lamps(.75); }
  else if (id === 'bus') { b(0, .42, 0, W, 2.7, L, P, .97); b(0, 1.5, 0, W + .03, .95, L * .96, D, .985); b(0, 1.45, L / 2, W * .88, 1.2, .08, D); b(0, 1.7, -L / 2, W * .7, .8, .08, D); b(0, .75, 0, W + .05, .22, L * .98, '#0a6b47'); wheels([3.5, -3.3], .48); lamps(.85); }
  else { b(0, .5, L / 2 - 1.1, W * .96, 2.3, 2.2, P, .94); b(0, 1.75, L / 2 - .75, W * .94, .8, 1.52, D, .97); b(0, .85, -1.25, W, 2.75, L - 2.7, '#e9e4d8'); b(0, 2.2, -1.25, W + .03, .42, L - 3, P); b(0, 1.0, -L / 2 - .02, W * .92, 2.4, .04, '#d6cfbf'); wheels([4.6, -2.6, -4.2], .5); lamps(.85); }
  return T;
}
const TINT = ['#f4f3ef', '#f4f3ef', '#d9dadc', '#a9adb3', '#5f656e', '#2f3440', '#8f2f2a', '#2c5a8a', '#c7b48c', '#6d7a5a'].map(c => new THREE.Color(c)), RIG = ['#f4f3ef', '#c23b2c', '#2468b0', '#e0a21c', '#2f8f6a'].map(c => new THREE.Color(c));

function soft() { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.shadowColor = '#000'; g.shadowBlur = 12; g.shadowOffsetX = 100; g.fillRect(-88, 12, 40, 40); return new THREE.CanvasTexture(c); }
function tag(name, color) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), F = '900 44px Kufam, sans-serif'; g.font = F; const w = Math.ceil(g.measureText(name).width) + 40; c.width = w; c.height = 78; g.font = F;
  g.fillStyle = color; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, 60); g.lineTo(w / 2 + 14, 60); g.lineTo(w / 2, 78); g.lineTo(w / 2 - 14, 60); g.lineTo(0, 60); g.fill(); g.fillStyle = color === '#f4b400' ? '#15130f' : '#fff'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText(name, w / 2, 33);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, sizeAttenuation: false, fog: false, transparent: true })); s.scale.set(.036 * w / 78, .036, 1); s.center.set(.5, 0); s.renderOrder = 9; return s;
}

export class Scene {
  // q: 0 phone, 1 laptop or strong phone. share: slice of the scenery to build
  constructor(canvas, { q = 0, far = 620 } = {}) {
    this.q = q; this.far = far; const R = this.R = new THREE.WebGLRenderer({ canvas, antialias: q > 0 || devicePixelRatio < 2, powerPreference: 'high-performance' }); this.ratio = Math.min(devicePixelRatio, q ? 1.75 : 1.5); R.setPixelRatio(this.ratio);
    const S = this.S = new THREE.Scene(), haze = new THREE.Color('#f0d8b6'); S.fog = new THREE.Fog(haze, far * .3, far); S.background = haze; this.cam = new THREE.PerspectiveCamera(62, 1, .3, 3200);
    S.add(this.hemi = new THREE.HemisphereLight('#f6ecdc', '#d0935f', 1.7)); const sun = this.sun = new THREE.DirectionalLight('#ffe2b4', 2.5); sun.position.set(-140, 110, 70); S.add(sun, sun.target); this.sunDir = new THREE.Vector3(-140, 110, 70).normalize();
    if (q) { R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const c = sun.shadow.camera; c.left = c.bottom = -75; c.right = c.top = 75; c.near = 10; c.far = 420; sun.shadow.bias = -.0006; sun.shadow.normalBias = .4; }
    this.mat = new THREE.MeshLambertMaterial({ vertexColors: true }); this.glow = new THREE.MeshBasicMaterial({ vertexColors: true });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(2600, 24, 12), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, vertexShader: 'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', uniforms: { A: { value: new THREE.Vector3(.941, .847, .714) }, B: { value: new THREE.Vector3(.72, .80, .80) }, C: { value: new THREE.Vector3(.25, .50, .70) } }, fragmentShader: 'varying float h;uniform vec3 A,B,C;void main(){float k=clamp(h*2.6,0.,1.);vec3 a=A,b=B,c=C;gl_FragColor=vec4(k<.35?mix(a,b,k/.35):mix(b,c,(k-.35)/.65),1.);}' })); this.sky = sky; S.add(sky);
    const base = new THREE.Mesh(new THREE.CircleGeometry(3000, 40).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#d3a873' })); base.position.y = -3.5; this.base = base; this.lands = LANDS; this.land = new THREE.Group(); S.add(this.land); S.add(base);
    this.cars = new Map(); this.world(); this.fleet(); this.o = new THREE.Object3D(); this.v = new THREE.Vector3();
  }
  world() {
    const N = Math.round(LOOP / CHUNK), st = LOOP / N / Math.round(LOOP / N / SEG), sands = this.lands.map(l => THEMES[l.t].sand.map(c => new THREE.Color(c))), sand = (s, i) => { const [a, f] = landAt(s), k = Math.max(0, (f - .8) / .2); return '#' + sands[a][i % 2].clone().lerp(sands[(a + 1) % 4][i % 2], k).getHexString(); };
    for (let c = 0; c < N; c++) {
      const T = new Tris(), E = new Tris(), H = new Tris(), s0 = c * LOOP / N, s1 = s0 + LOOP / N, pt = (s, d, y = 0) => { roadAt(s, d, A); return [A.x, A.y + y, A.z]; }, strip = (T, a, b, d0, d1, y0, y1, col, j = .02) => T.quad(pt(a, d1, y1), pt(a, d0, y0), pt(b, d0, y0), pt(b, d1, y1), col, j);
      const [L] = landAt(s0 + 1), th = this.lands[L]; hint = Math.floor(s0 / 2); setTheme(THEMES[th.t], ground, 100 + c * 37);
      const gp = (s, side, e) => { const d = side > 0 ? FAR_R + e : -HALF - 1 - e, p = pt(s, d); return [p[0], groundY(p[0], p[2], p[1], e), p[2]]; };
      for (let s = s0, i = 0; s < s1 - .1; s += st, i++) {
        const b = s + st, tar = ['#54555a', '#505156', '#585a5f'][Math.floor(hash(c, i) * 3)];
        strip(T, s, b, -HALF - 1, HALF + .4, 0, 0, tar, .012); strip(T, s, b, FAR_L - .3, FAR_R, 0, 0, tar, .012);
        for (const d of [-HALF + .35, HALF - .35]) strip(T, s, b, d - .1, d + .1, .025, .025, d > 0 ? '#f0b21c' : '#f3f1ea', 0);
        if (i % 2 === 0) for (let l = 1; l < LANES; l++) { const d = laneD(l) - LANE / 2; strip(T, s, s + 3.6, d - .09, d + .09, .025, .025, '#f3f1ea', 0); if (l < LANES) strip(T, s, s + 3.6, FAR_L + 1 + l * LANE - .09, FAR_L + 1 + l * LANE + .09, .025, .025, '#f3f1ea', 0); }
        for (const [d, w] of [[-HALF - .35, .3], [HALF + .35, .35]]) { const h = .85; strip(T, s, b, d - w, d - w * .35, 0, h, '#a5a7a8'); strip(T, s, b, d - w * .35, d + w * .35, h, h, '#d4d5d3'); strip(T, s, b, d + w * .35, d + w, h, 0, '#a5a7a8'); }
        if (i % 3 === 0) for (const d of [-HALF - .02, HALF - .02]) strip(E, s, s + .5, d, d + .02, .5, .72, '#ffb52e', 0);   // reflectors
        for (const side of [1, -1]) { const e = [0, 9, 26, 60, 120, 210, 330]; for (let k = 0; k < 6; k++) { const a0 = gp(s, side, e[k]), a1 = gp(s, side, e[k + 1]), b0 = gp(b, side, e[k]), b1 = gp(b, side, e[k + 1]), col = sand(s, k + i + c); side > 0 ? T.quad(a1, a0, b0, b1, col, .035) : T.quad(a0, a1, b1, b0, col, .035); } }
      }
      const put = [], place = (list, lo, hi) => { for (const [n, style, dens] of list) { const [f, room, , ] = SCATTER[n], m = dens * (this.q ? 1.5 : .85), cnt = Math.floor(m) + (rnd() < m % 1 ? 1 : 0); for (let i = 0; i < cnt; i++) for (let g = 0; g < 6; g++) {
        const s = s0 + rnd() * (s1 - s0), side = rnd() < .5 ? 1 : -1, e = Math.max(lo, room * .75 + 3) + rnd() * (hi - lo), d = side > 0 ? FAR_R + e : -HALF - 1 - e, p = pt(s, d); if (put.some(q => Math.hypot(q[0] - p[0], q[1] - p[2]) < (q[2] + room) * .8)) continue;
        put.push([p[0], p[2], room]); roadAt(s, 0, B); f(H, p[0], ground(p[0], p[2]), p[2], B.h + (side > 0 ? -1 : 1) * Math.PI / 2, style, E); break; } } };
      place(th.near, 5, 45); place(th.far, 55, this.q ? 230 : 130);
      for (let s = s0 + 20; s < s1; s += 80) { roadAt(s, HALF + .35, A); T.box(A.x, A.y, A.z, .3, 11, .3, '#8b8f94', A.h, .6, 0); const c0 = Math.cos(A.h), q0 = Math.sin(A.h); for (const e of [-1, 1]) { T.box(A.x + e * 1.9 * c0, A.y + 10.8, A.z - e * 1.9 * q0, 3.8, .16, .2, '#8b8f94', A.h, 1, 0); E.box(A.x + e * 3.5 * c0, A.y + 10.62, A.z - e * 3.5 * q0, 1, .12, .4, '#fff0c4', A.h, 1, 0); } }
      if (c % 4 === 2) this.gantry(T, s0 + 90, Math.floor(c / 4));
      const a = T.mesh(this.mat, false), b = H.p.length ? H.mesh(this.mat, false) : null; a.receiveShadow = this.q > 0; this.land.add(a); if (b) { b.castShadow = b.receiveShadow = this.q > 0; this.land.add(b); } if (E.p.length) this.land.add(E.mesh(this.glow, false));
      for (const m of [a, b]) if (m) m.geometry.deleteAttribute('aK');
    }
  }
  gantry(T, s, i) {
    roadAt(s, 0, A); const h = A.h, y = A.y, W = HALF * 2 + 1.6, at = d => { roadAt(s, d, B); return B; }; for (const d of [-HALF - .8, HALF + .35]) { const p = at(d); T.box(p.x, p.y, p.z, .5, 8.4, .5, '#8b8f94', h, 1, 0); } const p = at(-.2); T.box(p.x, y + 7.9, p.z, W, .4, .4, '#8b8f94', h, 1, 0);
    const N = [['Riyadh', 'الرياض', 25], ['Diriyah', 'الدرعية', 14], ['Shaqra', 'شقراء', 190], ['Buraydah', 'بريدة', 330], ['Hail', 'حائل', 610], ['Al Kharj', 'الخرج', 80], ['Zulfi', 'الزلفي', 260], ['Unaizah', 'عنيزة', 340]], n = N[i % N.length], c = document.createElement('canvas'); c.width = 768; c.height = 224; const g = c.getContext('2d');
    g.fillStyle = '#f7f7f2'; g.fillRect(0, 0, 768, 224); g.fillStyle = '#0a6b47'; g.fillRect(9, 9, 750, 206); g.fillStyle = '#f7f7f2'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.font = '700 72px Kufam, sans-serif'; g.fillText(n[0], 40, 118); g.textAlign = 'right'; g.direction = 'rtl'; g.fillText(n[1], 728, 118); g.textAlign = 'center'; g.direction = 'ltr'; g.font = '900 66px Kufam, sans-serif'; g.fillText(n[2], 430, 118);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(11, 3.2), new THREE.MeshBasicMaterial({ map: t })), q = at(-1); m.position.set(q.x, y + 7.7, q.z); m.rotation.y = h + Math.PI; m.translateZ(.3); this.land.add(m);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(11, 3.2), new THREE.MeshLambertMaterial({ color: '#9a9da1' })); back.position.copy(m.position); back.rotation.y = h; back.translateZ(.1); this.land.add(back);
  }
  // one place all the way round (a theme from themes.js; the Daily Run's), or null for the usual four kinds of country
  setLook(key) {
    const th = key && THEMES[key]; if ((th ? key : null) === (this.lookKey || null)) return; this.lookKey = th ? key : null;
    for (const m of this.land.children) { m.geometry.dispose(); if (m.material.map) { m.material.map.dispose(); m.material.dispose(); } }
    this.S.remove(this.land); this.land = new THREE.Group(); this.S.add(this.land);
    const L = th ? th.front.map(([n, d, st]) => [n, st || '', d]) : null;
    this.lands = th ? [0, 1, 2, 3].map(() => ({ t: key, near: L, far: L.map(([n, st, d]) => [n, st, d * 1.4]) })) : LANDS;
    const T = th || THEMES.capital, haze = new THREE.Color(th ? T.haze : '#f0d8b6'), v = x => x.split(',').map(Number), U = this.sky.material.uniforms;
    if (th) { U.A.value.set(...v(T.sky[0])); U.B.value.set(...v(T.sky[1])); U.C.value.set(...v(T.sky[2])); } else { U.A.value.set(.941, .847, .714); U.B.value.set(.72, .80, .80); U.C.value.set(.25, .50, .70); }
    const f = th ? T.fog : [this.far * .3, this.far]; this.S.fog.color.copy(haze); this.S.fog.near = Math.min(this.far * .3, f[0]); this.S.fog.far = Math.min(this.far, f[1]); this.S.background = haze;
    if (th) { this.hemi.color.set(T.hemi[0]); this.hemi.groundColor.set(T.hemi[1]); this.hemi.intensity = T.hemi[2]; this.sun.color.set(T.sun[0]); this.sun.intensity = T.sun[1]; this.base.material.color.set(T.sand[0]); }
    else { this.hemi.color.set('#f6ecdc'); this.hemi.groundColor.set('#d0935f'); this.hemi.intensity = 1.7; this.sun.color.set('#ffe2b4'); this.sun.intensity = 2.5; this.base.material.color.set('#d3a873'); }
    this.world();
  }
  fleet() {
    this.inst = KINDS.map((k, i) => { const g = vehicle(i).mesh(this.mat).geometry; g.deleteAttribute('aK'); const m = new THREE.InstancedMesh(g, this.mat, 90); m.frustumCulled = false; m.castShadow = this.q > 0; m.setColorAt(0, TINT[0]); m.count = 0; this.S.add(m); return m; });
    this.blink = new THREE.InstancedMesh(new THREE.BoxGeometry(.34, .24, .3), new THREE.MeshBasicMaterial({ color: '#ffa216' }), 120); this.blink.frustumCulled = false; this.S.add(this.blink);
    const g = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); this.shade = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ map: soft(), transparent: true, opacity: .55, depthWrite: false }), 220); this.shade.frustumCulled = false; this.shade.visible = !this.q; this.S.add(this.shade);
    // the other side of the highway: only for looks
    this.other = []; for (let u = 0, i = 0; u < LOOP; i++) { u += 16 + hash(i, 3) * 60; const k = hash(i, 5) < .12 ? 5 : Math.floor(hash(i, 6) * 4); this.other.push({ u, l: Math.floor(hash(i, 7) * LANES), k, tint: hash(i, 8) }); }
  }
  put(m, i, s, d, y, yaw, sx = 1, sy = 1, sz = 1) { roadAt(s, d, A); const o = this.o; o.position.set(A.x, A.y + y, A.z); o.rotation.set(-Math.atan(A.g) * (Math.cos(yaw) > 0 ? 1 : -1), A.h + yaw, 0, 'YXZ'); o.scale.set(sx, sy, sz); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }
  // draw the traffic around s at time t; null hides it
  traffic(tr, t, s) {
    const n = this.inst.map(() => 0); let b = 0, sh = 0, far = this.far + 40; const add = (k, S, d, yaw, tint) => { const m = this.inst[k], i = n[k]; if (i >= 90) return; n[k]++; this.put(m, i, S, d, 0, yaw); const L = k > 3 ? RIG : TINT; m.setColorAt(i, L[Math.floor(tint * L.length)]); if (!this.q && sh < 220) this.put(this.shade, sh++, S, d, .05, 0, KINDS[k].w * 2 + 1.1, 1, KINDS[k].l * 2 + 1.6); };
    if (tr) { const on = (t * 2.6 % 1 + 1) % 1 < .55; tr.each(s, t, this.q ? far : 60, far, (o, ds) => { add(o.car.kind, o.s, o.d, Math.atan2(o.vd, 25), o.car.tint); if (o.sig && on && ds < 260) for (const e of [-1, 1]) if (b < 120) this.put(this.blink, b++, o.s + e * (o.car.l - .1), o.d + o.sig * (o.car.w - .08), .95, 0); }); }
    const T = t || 0; for (const c of this.other) { const S = c.u - 27 * T, ds = near(S - s); if (ds > (this.q ? -far : -40) && ds < far * .8) add(c.k, wrap(S), FAR_L + 1 + (c.l + .5) * LANE, Math.PI, c.tint); }
    this.inst.forEach((m, i) => { m.count = n[i]; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }); this.blink.count = b; this.blink.instanceMatrix.needsUpdate = true; this.nShade = sh;
  }
  // list: [{n, name, car, color, s, d, v, vd, steer, spin, ghost, brake, me}]
  players(list, dt, clock, opt = {}) {
    const seen = new Set(); let sh = this.nShade || 0;
    for (const p of list) {
      seen.add(p.n); let g = this.cars.get(p.n); const sig = p.car + p.name + p.me; if (g && g.sig !== sig) { this.drop(p.n); g = null; }
      if (!g) { const m = buildCar(p.car, false, p.color); g = { m, sig, roll: 0, yaw: 0, w: 0, st: stance(p.car), op: 1 }; g.mats = new Set(); m.traverse(o => { if (o.material) g.mats.add(o.material); o.castShadow = this.q > 0 && o.castShadow; }); if (!p.me || opt.tags) { g.tag = tag(p.name, p.color); this.S.add(g.tag); } this.S.add(m); this.cars.set(p.n, g); }
      const m = g.m; roadAt(p.s, p.d, A); const k = Math.min(1, dt * 12), yaw = Math.atan2(p.vd, Math.max(18, p.v)) * 1.15; g.yaw += (yaw - g.yaw) * k; g.roll += (Math.max(-.09, Math.min(.09, p.vd * p.v * .00016 * (p.steer ? 1 : .5))) - g.roll) * Math.min(1, dt * 7); g.w += p.v * dt / .38;
      if (p.spin > 0) g.turn = (g.turn || 0) + dt * 7.85; else if (g.turn) { g.turn = g.turn % 6.283; g.turn = g.turn > 5.9 || g.turn < .15 ? 0 : g.turn + Math.min(6.283 - g.turn, dt * 9); }
      m.position.set(A.x, A.y + g.st.ride, A.z); m.rotation.set(-Math.atan(A.g) + (p.brake ? .022 : 0), A.h + g.yaw + (g.turn || 0) + (p.face || 0), g.roll, 'YXZ'); const e = g.st.ext; m.rig([e, e, e, e], p.steer * .28, [g.w, g.w, g.w, g.w], p.brake);
      let op = 1; if (p.see) op = .45; else if (p.ghost > 0 && Math.sin(clock * 22) > 0) op = .38; else if (!p.me && opt.me && Math.abs(p.s - opt.me.s) < 9 && Math.abs(p.d - opt.me.d) < 2.4) op = .35; if (op !== g.op) { g.op = op; for (const q of g.mats) { q.transparent = op < 1; q.opacity = op; q.needsUpdate = true; } }
      m.visible = Math.abs(near(p.s - this.at)) < this.far; if (g.tag) { g.tag.position.set(A.x, A.y + 2.5, A.z); g.tag.visible = m.visible && !opt.noTags; }
      if (!this.q && sh < 220) this.put(this.shade, sh++, p.s, p.d, .055, g.yaw + (g.turn || 0), 3, 1, 5.8);
    }
    for (const n of [...this.cars.keys()]) if (!seen.has(n)) this.drop(n);
    this.shade.count = sh; this.shade.instanceMatrix.needsUpdate = true;
  }
  drop(n) { const g = this.cars.get(n); if (!g) return; this.S.remove(g.m); g.m.dispose(); if (g.tag) { this.S.remove(g.tag); g.tag.material.map.dispose(); g.tag.material.dispose(); } this.cars.delete(n); }
  size() { const c = this.R.domElement, w = c.clientWidth, h = c.clientHeight; if (!w || !h) return; if (w !== this.w || h !== this.h || this.R.getPixelRatio() !== this.ratio) { this.w = w; this.h = h; this.R.setPixelRatio(this.ratio); this.R.setSize(w, h, false); this.cam.aspect = w / h; } }
  // look from a to b (world), with a field of view
  look(a, b, fov, roll = 0) { const c = this.cam; c.position.copy(a); c.up.set(0, 1, 0); c.lookAt(b); if (roll) c.rotateZ(roll); if (c.fov !== fov || c.asp !== c.aspect) { c.fov = fov; c.asp = c.aspect; c.updateProjectionMatrix(); } this.sky.position.copy(a); }
  draw(focusS) { if (this.q) { roadAt(focusS, 0, A); this.sun.target.position.set(A.x, A.y, A.z); this.sun.position.set(A.x, A.y, A.z).addScaledVector(this.sunDir, 220); } this.R.render(this.S, this.cam); }
  dispose() { this.R.dispose(); this.R.forceContextLoss(); }
}
export { THREE };
