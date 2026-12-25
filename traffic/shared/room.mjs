// One room: who is in it, the round clock, and what everyone gets told. It knows nothing about
// sockets, so the same code runs on the server and inside the offline preview.
import { Drive, CARS, CAR_IDS } from './drive.mjs';
import { Traffic, FLOW } from './traffic.mjs';
import { Bot } from './bot.mjs';
// MAX cars race at once; up to ALL people can be in a room, and when there are more than MAX they take turns (who sat
// out the last round drives first). A driver's g is their place on the grid this round (0..MAX-1), -1 when sitting out.
export const MAX = 8, ALL = 16, SECS = [45, 60, 90, 120], COUNT = 4, AFTER = 1.1;
export const COLORS = ['#e23b2e', '#1f7ae0', '#f4b400', '#18a558', '#8e44d6', '#ff7a1a', '#12b3b8', '#ec4899', '#7c4a1e', '#5b6b2a', '#0b3d91', '#b8860b', '#6d28d9', '#be123c', '#0f766e', '#334155'];
const BOTS = ['Saqr', 'Layth', 'Reem', 'Fahad', 'Noura', 'Majed', 'Huda'], num = v => typeof v === 'number' && isFinite(v) ? v : 0, r2 = v => Math.round(v * 100) / 100;
export const grid = i => ({ s: 14 + (i % 2) * 16 + Math.floor(i / 5) * 34, d: ((i % 5) - 2) * 3.7 });
const clean = s => String(s ?? '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069<>]/g, '').trim().slice(0, 12);

export class Room {
  constructor(code, now, rand = Math.random) { this.code = code; this.rand = rand; this.players = []; this.hubs = new Set(); this.opt = { secs: 90, level: 1, bots: 0 }; this.phase = 'lobby'; this.seed = 1; this.t0 = 0; this.host = null; this.hostUid = ''; this.res = null; this.round = 0; this.last = now; this.tick = 0; this.prev = now; }
  free() { const u = new Set(this.players.map(p => p.n)); for (let i = 0; i < ALL; i++) if (!u.has(i)) return i; return -1; }
  freeSlot() { const u = new Set(this.players.map(p => p.g)); for (let i = 0; i < MAX; i++) if (!u.has(i)) return i; return -1; }
  drivers() { return this.players.filter(p => p.g >= 0); }
  send(c, m) { try { c.send(JSON.stringify(m)); } catch { } }
  all(m) { const s = JSON.stringify(m); for (const c of this.conns()) try { c.send(s); } catch { } }
  *conns() { for (const p of this.players) if (p.c) yield p.c; yield* this.hubs; }
  info() { return { t: 'room', code: this.code, phase: this.phase, opt: this.opt, seed: this.seed, t0: this.t0, host: this.host, round: this.round, res: this.res, hubs: this.hubs.size, p: this.players.map(p => ({ n: p.n, g: p.g >= 0 ? p.g : -1, uid: p.uid || '', name: p.name, car: p.car, bot: p.bot ? 1 : 0, on: p.bot || p.c ? 1 : 0, wins: p.wins })) }; }
  tell() { this.all(this.info()); }
  // the party's host runs the round when they're here (the big screen says who that is); otherwise whoever came first
  fixHost() { const w = this.hostUid && this.players.find(p => p.c && p.uid === this.hostUid); if (w) { this.host = w.n; return; } const h = this.players.find(p => p.n === this.host); if (!h || !h.c) { const q = this.players.find(p => p.c); this.host = q ? q.n : null; } }
  // returns an error word, or nothing
  join(c, m, now) {
    this.last = now;
    if (m.role === 'hub') { if (this.hubs.size >= 4) return 'full'; this.hubs.add(c); c.hub = 1; c.room = this; this.send(c, { t: 'you', hub: 1 }); this.tell(); return; }
    const key = String(m.key || '').slice(0, 40); let p = key && this.players.find(q => q.key === key);
    if (p) { if (p.c && p.c !== c) { const old = p.c; old.p = null; old.room = null; this.send(old, { t: 'bye', why: 'elsewhere' }); } }
    else {
      if (this.players.length >= ALL) { const b = this.players.findIndex(q => q.bot); if (b < 0) return 'full'; this.players.splice(b, 1); }
      p = { n: this.free(), g: -1, sat: 0, key, wins: 0, score: 0, car: 'dhib' }; this.players.push(p);
      // joining during a round: straight in if there's a free place on the grid, otherwise next round
      if (this.phase === 'run') { if (this.drivers().length < MAX) p.g = this.freeSlot(); else p.sat = 1; }
    }
    p.c = c; p.name = clean(m.name) || 'Player ' + (p.n + 1); if (CARS[m.car]) p.car = m.car; c.p = p; c.room = this; p.gone = 0;
    const uid = String(m.uid || '').slice(0, 40); if (/^[\w-]+$/.test(uid)) p.uid = uid;
    this.fixHost(); this.fill(); this.send(c, { t: 'you', n: p.n, score: this.phase === 'run' ? p.score : 0 }); this.tell();
  }
  leave(c, now) { this.hubs.delete(c); const p = c.p; if (p && p.c === c) { p.c = null; p.gone = now; } c.room = c.p = null; this.last = now; this.fixHost(); this.tell(); }
  fill() {
    const real = this.players.filter(p => !p.bot).length, want = Math.max(0, Math.min(this.opt.bots, MAX - real)); let have = this.players.filter(p => p.bot);
    while (have.length > want) { const b = have.pop(); this.players.splice(this.players.indexOf(b), 1); }
    while (have.length < want) { const used = new Set(this.players.map(p => p.name)), n = this.free(), b = { n, bot: 1, wins: 0, score: 0, name: BOTS.find(q => !used.has(q)), car: CAR_IDS[Math.floor(this.rand() * CAR_IDS.length)] }; this.players.push(b); have.push(b); if (this.phase === 'run') { b.g = this.freeSlot(); if (b.g >= 0) this.arm(b); } else b.g = -1; }
  }
  arm(b) { const g = grid(b.g), t = (this.prev - this.t0) / 1000; b.drive = new Drive(b.car, g.s + FLOW * t, g.d); b.drive.ghost = t > 0 ? 3 : 0; b.mind = new Bot(.35 + this.rand() * .5, this.rand); b.t = t; }
  go(now) {
    if (this.phase === 'run') return; const live = this.players.filter(p => p.bot || p.c); if (!live.length) return;
    this.players = live; this.phase = 'run'; this.round++; this.seed = 1 + Math.floor(this.rand() * 2e9); this.t0 = now + COUNT * 1000; this.res = null; this.traffic = new Traffic(this.seed, this.opt.level); this.prev = now;
    // who drives: everyone when it fits; otherwise who sat out longest first (ties by chance), and the rest sit out
    const people = live.filter(p => !p.bot).map(p => [p, this.rand()]).sort((a, b) => (b[0].sat || 0) - (a[0].sat || 0) || a[1] - b[1]).map(x => x[0]);
    const drive = new Set(people.slice(0, MAX)); let slot = 0;
    for (const p of people) { if (drive.has(p)) { p.sat = 0; p.g = slot++; } else { p.sat = (p.sat || 0) + 1; p.g = -1; } }
    for (const p of live) if (p.bot) p.g = slot < MAX ? slot++ : -1;
    this.players = live.filter(p => !p.bot || p.g >= 0);
    for (const p of this.players) { p.score = 0; p.st = null; p.best = 0; if (p.bot) this.arm(p); } this.tell();
  }
  msg(c, m, now) {
    this.last = now; const p = c.p, boss = c.hub || p && p.n === this.host;
    if (m.t === 'st' && p && p.g >= 0 && this.phase === 'run' && Array.isArray(m.a)) { // [ms since go, s, d, v, vd, steer, score, pending, mult, flags]
      const a = m.a.slice(0, 10).map(num); if (a.length < 10) return; if (p.st && a[0] < p.st[0]) return;
      a[2] = Math.max(-10, Math.min(10, a[2])); a[3] = Math.max(0, Math.min(90, a[3])); a[6] = Math.max(0, Math.min(this.opt.secs * 3000, a[6])); a[8] = Math.max(1, Math.min(5, a[8])); p.st = a; p.score = Math.max(p.score, Math.round(a[6]));
    } else if (m.t === 'ev' && p && p.g >= 0 && this.phase === 'run' && ['crash', 'hair', 'thread', 'bank'].includes(m.k)) { if (now - (p.evAt || 0) < 150) return; p.evAt = now; this.all({ t: 'ev', n: p.n, k: m.k, v: Math.round(num(m.v)) }); if (m.k === 'bank') p.best = Math.max(p.best || 0, Math.round(num(m.v))); }
    else if (m.t === 'me' && p) { if (CARS[m.car] && this.phase !== 'run') p.car = m.car; if (m.name) p.name = clean(m.name) || p.name; this.tell(); }
    else if (m.t === 'set' && boss && this.phase !== 'run') { if (SECS.includes(m.secs)) this.opt.secs = m.secs; if ([0, 1, 2].includes(m.level)) this.opt.level = m.level; if (Number.isInteger(m.bots) && m.bots >= 0 && m.bots <= 5) { this.opt.bots = m.bots; this.fill(); } this.tell(); }
    else if (m.t === 'go' && boss) this.go(now);
    else if (m.t === 'host' && c.hub) { const u = String(m.uid || '').slice(0, 40); if (u !== this.hostUid && (!u || /^[\w-]+$/.test(u))) { this.hostUid = u; this.fixHost(); this.tell(); } }
    else if (m.t === 'lobby' && boss && this.phase === 'results') { this.phase = 'lobby'; this.tell(); }
  }
  // about 12 times a second
  beat(now) {
    this.tick++; let changed = false;
    if (this.phase === 'run') {
      const t = (now - this.t0) / 1000, end = this.opt.secs, from = (this.prev - this.t0) / 1000, front = Math.max(0, ...this.players.map(p => p.st ? p.st[1] : 0));
      for (const p of this.players) if (p.bot && p.drive) {
        const me = p.drive; let left = Math.min(t, end) - Math.max(from, 0); left = Math.min(left, .6);
        if (t <= 0) me.s = grid(p.g).s + FLOW * t; else { const mates = this.players.filter(q => q !== p && q.st).map(q => [q.st[1] - me.s, q.st[2]]); for (let k = Math.min(t, end) - left; left > 1e-4;) { const dt = Math.min(1 / 40, left); me.step(dt, p.mind.input(me, k, this.traffic, dt), k, this.traffic, front - me.s, mates); k += dt; left -= dt; } }
        for (const [k, v] of me.ev) if (k === 'crash' || k === 'hair' || k === 'thread' || k === 'bank') this.all({ t: 'ev', n: p.n, k, v }); me.ev.length = 0;
        if (t >= end) me.bank(); p.score = Math.round(me.score); p.best = me.best;
        p.st = [Math.round(Math.min(t, end) * 1000), me.s, me.d, me.v, me.vd, me.steer, p.score, Math.round(me.pend), me.mult, (me.ghost > 0 ? 1 : 0) | (me.spin > 0 ? 2 : 0) | me.brake * 4];
      }
      this.all({ t: 'w', p: this.players.filter(p => p.st).map(p => [p.n, ...p.st.map(r2)]) });
      if (t > end + AFTER) {
        const L = this.players.filter(p => p.g >= 0 && (p.bot || p.st)).sort((a, b) => b.score - a.score); if (L.length > 1 && L[0].score > 0) L[0].wins++;
        this.res = L.map(p => ({ n: p.n, name: p.name, car: p.car, score: p.score, best: p.best || 0 })); this.phase = 'results'; changed = true;
      }
    }
    this.prev = now;
    const n = this.players.length; this.players = this.players.filter(p => p.bot || p.c || now - p.gone < (this.phase === 'run' ? 30000 : 12000)); if (this.players.length !== n) { this.fixHost(); this.fill(); changed = true; }
    if (changed) this.tell();
  }
  get empty() { return !this.hubs.size && !this.players.some(p => p.c); }
}
