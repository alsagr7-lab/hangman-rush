// The line to the server, a clock everyone agrees on, and smooth positions for the other cars.
// The game server's address comes from /shared/config.js (RUSH_CONFIG.api, e.g. https://api.rushgames.cc); empty means
// the server that served the page.
export const apiBase = () => (window.RUSH_CONFIG && window.RUSH_CONFIG.api) || location.origin;
export const wsUrl = () => { const api = (window.RUSH_CONFIG && window.RUSH_CONFIG.api) || location.origin; return api.replace(/^http/, 'ws') + '/traffic/ws'; };
export class Net {
  constructor(hello, on) { this.hello = hello; this.on = on; this.off = 0; this.rtt = 1e9; this.tries = 0; this.dead = false; this.open(); this.timer = setInterval(() => this.ping(), 2000); }
  open() {
    const w = this.w = new WebSocket(wsUrl());
    w.onopen = () => { this.tries = 0; this.rtt = 1e9; for (let i = 0; i < 4; i++) setTimeout(() => this.ping(), i * 120); this.send(this.hello()); this.on({ t: 'up' }); };
    w.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } if (m.t === 'pong') { const n = Date.now(), r = n - m.c; if (r < this.rtt + 15) { this.rtt = Math.min(this.rtt, r); this.off = m.s + r / 2 - n; } return; } this.on(m); };
    w.onclose = () => { if (this.dead || w !== this.w) return; this.on({ t: 'down' }); setTimeout(() => { if (!this.dead) this.open(); }, Math.min(5000, 500 * 1.6 ** this.tries++)); };
  }
  ping() { this.send({ t: 'ping', c: Date.now() }); }
  send(m) { if (this.w.readyState === 1) this.w.send(JSON.stringify(m)); }
  now() { return Date.now() + this.off; }
  close() { this.dead = true; clearInterval(this.timer); this.w.close(); }
}
export class Mates {
  constructor() { this.m = new Map(); }
  clear() { this.m.clear(); }
  take(list, t) { for (const a of list) { const n = a[0], q = this.m.get(n), was = q && this.at(n, t); const r = { ms: a[1], s: a[2], d: a[3], v: a[4], vd: a[5], steer: a[6], score: a[7], pend: a[8], mult: a[9], f: a[10], es: 0, ed: 0, when: t }; if (q && q.ms === a[1]) continue; this.m.set(n, r); if (was) { const now = this.at(n, t), e = was.s - now.s; if (Math.abs(e) < 60) { r.es = e; r.ed = was.d - now.d; } } } }
  // where player n is at time t (seconds since the start)
  at(n, t) { const r = this.m.get(n); if (!r) return null; const age = Math.max(-.3, Math.min(1.5, t - r.ms / 1000)), k = Math.exp(-(t - r.when) * 7); return { n, s: r.s + r.v * age + r.es * k, d: Math.max(-9.1, Math.min(9.1, r.d + r.vd * Math.min(.25, Math.max(0, age)))) + r.ed * k, v: r.v, vd: r.vd, steer: r.steer, score: r.score, pend: r.pend, mult: r.mult, ghost: r.f & 1, spin: r.f & 2, brake: r.f & 4, late: t - r.ms / 1000 }; }
}
export const store = { get(k, d) { try { const v = localStorage.getItem('zahma.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('zahma.' + k, JSON.stringify(v)); } catch (e) { } } };
export const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
export const nf = n => Math.round(n).toLocaleString('en');
export const length = s => s < 60 ? s + ' sec' : s % 60 ? Math.floor(s / 60) + ' min ' + s % 60 : s / 60 + ' min';
