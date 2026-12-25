// Traffic Rush (rushgames.cc/traffic): the racing game's rooms, run by the game server. A room is named by a 4-digit
// code; it lives in memory only (a restart ends the round, and the pages make the same room again by themselves).
// Its connection is /traffic/ws, kept apart from the party rooms' /ws. The game itself is in traffic/shared/ (ES
// modules, loaded once at start-up) and the pages in site/traffic/ (built from traffic/client/ by traffic/build.mjs).
const { WebSocketServer } = require("ws");

const LIMIT = 30;               // rooms at once
const PER_IP = 40;              // connections from one address (a whole party on one Wi-Fi shares one)
let Room = null, loading = null;
// TRAFFIC_TEST_ROUNDS=1 (tests only) adds a 5-second round, so a test can play one through
const load = () => loading || (loading = import("./traffic/shared/room.mjs").then(m => { Room = m.Room; if (process.env.TRAFFIC_TEST_ROUNDS === "1" && !m.SECS.includes(5)) m.SECS.unshift(5); return m; }));

const rooms = new Map();        // CODE -> Room
const perIp = new Map();        // ip -> open connections
const wss = new WebSocketServer({ noServer: true, maxPayload: 2048 });

const fresh = () => { for (;;) { const c = String(1000 + Math.floor(Math.random() * 9000)); if (!rooms.has(c)) return c; } };

function attach(ipOf) {
  load().catch(e => console.error("traffic rush didn't load:", e));
  wss.on("connection", (ws, req) => {
    const ip = ipOf(req);
    if ((perIp.get(ip) || 0) >= PER_IP) { ws.close(1008, "too many"); return; }
    perIp.set(ip, (perIp.get(ip) || 0) + 1);
    ws.alive = true; ws.n = 0; ws.tries = 0;
    ws.on("pong", () => { ws.alive = true; });
    ws.on("error", () => {});
    ws.on("message", raw => {
      if (++ws.n > 80) return;
      let m; try { m = JSON.parse(raw); } catch { return; }
      if (!m || typeof m !== "object" || !Room) return;
      const now = Date.now();
      if (m.t === "ping") { ws.send(JSON.stringify({ t: "pong", c: m.c, s: now })); return; }
      if (m.t === "hi") {
        if (ws.room) ws.room.leave(ws, now);
        if (++ws.tries > 40) { ws.close(); return; }
        let code = String(m.room || "").replace(/\D/g, "").slice(0, 4), room = rooms.get(code);
        if (!room) { // a new room (no code), or one that was lost when the server restarted (its pages ask again)
          if (code && !(m.again && code.length === 4)) { ws.send(JSON.stringify({ t: "no", why: "none" })); return; }
          if (rooms.size >= LIMIT) { ws.send(JSON.stringify({ t: "no", why: "busy" })); return; }
          code = code || fresh(); room = new Room(code, now); rooms.set(code, room);
        }
        const bad = room.join(ws, m, now);
        if (bad) ws.send(JSON.stringify({ t: "no", why: bad }));
        return;
      }
      if (ws.room) ws.room.msg(ws, m, now);
    });
    ws.on("close", () => {
      const n = (perIp.get(ip) || 1) - 1; if (n > 0) perIp.set(ip, n); else perIp.delete(ip);
      if (ws.room) ws.room.leave(ws, Date.now());
    });
  });
}

// about 12 times a second, only while there are rooms
setInterval(() => {
  if (!rooms.size) return;
  const now = Date.now();
  for (const [c, r] of rooms) {
    try { r.beat(now); } catch (e) { console.error("traffic room", c, e); }
    if (r.empty && now - r.last > 60000) rooms.delete(c);
  }
}, 83).unref();
setInterval(() => { for (const ws of wss.clients) ws.n = 0; }, 1000).unref();
setInterval(() => { for (const ws of wss.clients) { if (!ws.alive) { ws.terminate(); continue; } ws.alive = false; try { ws.ping(); } catch {} } }, 15000).unref();

function handleUpgrade(req, socket, head) { wss.handleUpgrade(req, socket, head, ws => wss.emit("connection", ws, req)); }

module.exports = { attach, handleUpgrade, load, _rooms: rooms };
