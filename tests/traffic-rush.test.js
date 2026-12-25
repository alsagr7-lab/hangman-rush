// Traffic Rush (rushgames.cc/traffic): a room is made with a new 4-digit code and joined by it, whoever came first
// runs the rounds, more than eight people take turns, computer drivers fill in when asked, and the rooms on /ws keep
// working next to /traffic/ws.
const { test, before, after } = require("node:test");
const assert = require("node:assert");
const WebSocket = require("ws");
const { startServer } = require("./helper");

let srv;
before(async () => { srv = await startServer({ env: { TRAFFIC_TEST_ROUNDS: "1" } }); });
after(async () => { await srv.stop(); });

const wsBase = () => srv.base.replace(/^http/, "ws");
const wait = ms => new Promise(r => setTimeout(r, ms));
async function open(path, hello) {
  const w = new WebSocket(wsBase() + path), got = {};
  w.on("message", d => { try { const m = JSON.parse(d); got[m.t] = m; } catch {} });
  await new Promise((ok, no) => { w.once("open", ok); w.once("error", no); });
  const o = { w, got, say: m => w.send(JSON.stringify(m)) };
  if (hello) { o.say(hello); await wait(120); }
  return o;
}
// a new room, made by a big screen (or a phone): its code comes back in the room message
async function newRoom() { const tv = await open("/traffic/ws", { t: "hi", role: "hub", room: "" }); return { tv, code: tv.got.room.code }; }

test("a TV makes a room with a 4-digit code; a wrong code is refused; the rooms on /ws still work beside it", async () => {
  const { tv, code } = await newRoom();
  assert.match(code, /^\d{4}$/);
  const wrong = await open("/traffic/ws", { t: "hi", role: "play", room: code === "9999" ? "9998" : "9999", name: "X", key: "kx" });
  assert.strictEqual(wrong.got.no && wrong.got.no.why, "none");
  const a = await open("/traffic/ws", { t: "hi", role: "play", room: code, name: "Ann", key: "ka" });
  assert.strictEqual(a.got.room.code, code); assert.strictEqual(a.got.room.p.length, 1);
  // after a server restart a page asks for its room again (again: 1) and gets it back
  const back = await open("/traffic/ws", { t: "hi", role: "hub", room: "4321", again: 1 });
  assert.strictEqual(back.got.room && back.got.room.code, "4321");
  const pt = await open("/ws", { t: "join", room: "pt-abcd", presence: { tv: 1 }, d: 1 });
  assert.ok(pt.got.peers, "a party room answers on /ws");
  const bad = new WebSocket(wsBase() + "/nowhere");
  await new Promise(r => { bad.once("error", r); bad.once("close", r); });
  for (const c of [tv, wrong, a, back, pt]) c.w.close();
});

test("whoever came first runs the race; ten people take turns, eight at a time", async () => {
  const { tv, code } = await newRoom();
  const P = [];
  for (let i = 0; i < 10; i++) P.push(await open("/traffic/ws", { t: "hi", role: "play", room: code, name: "P" + i, key: "key" + i }));
  await wait(150);
  assert.strictEqual(tv.got.room.p.length, 10);
  assert.strictEqual(tv.got.room.host, P[0].got.you.n);
  P[3].say({ t: "set", secs: 45 }); await wait(100);
  assert.strictEqual(tv.got.room.opt.secs, 90, "only the host changes the round");
  P[0].say({ t: "set", secs: 5, bots: 2 }); await wait(100);
  assert.strictEqual(tv.got.room.opt.secs, 5);
  assert.strictEqual(tv.got.room.p.filter(p => p.bot).length, 0, "no computer drivers when people fill the grid");
  P[0].say({ t: "go" }); await wait(150);
  let r = tv.got.room; assert.strictEqual(r.phase, "run");
  const drive1 = r.p.filter(p => p.g >= 0), sit1 = r.p.filter(p => p.g < 0);
  assert.strictEqual(drive1.length, 8); assert.strictEqual(sit1.length, 2);
  assert.deepStrictEqual([...new Set(drive1.map(p => p.g))].sort(), [0, 1, 2, 3, 4, 5, 6, 7]);
  // someone sitting out can't put a car on the road
  const sitter = P.find(p => p.got.you && sit1.some(q => q.n === p.got.you.n));
  sitter.say({ t: "st", a: [1000, 50, 0, 30, 0, 0, 999, 0, 1, 0] }); await wait(200);
  const w = tv.got.w; assert.ok(!w || !w.p.some(a => a[0] === sitter.got.you.n), "the sitter's car isn't in the race");
  // drivers drive a little, then the round ends (shortened for the test)
  for (const p of P) if (drive1.some(q => q.n === p.got.you.n)) p.say({ t: "st", a: [1000, 60 + p.got.you.n, 0, 30, 0, 0, 100 + p.got.you.n, 0, 1, 0] });
  await wait(150);
  // the next round: the two who sat out drive this time
  await wait(4000 + 5000 + 1500); // the countdown, the round, the moment after
  assert.strictEqual(tv.got.room.phase, "results");
  assert.strictEqual(tv.got.room.res.length, 8, "the results list the drivers");
  P[0].say({ t: "go" }); await wait(150);
  r = tv.got.room; const drive2 = new Set(r.p.filter(p => p.g >= 0).map(p => p.n));
  for (const s of sit1) assert.ok(drive2.has(s.n), "who sat out drives next");
  assert.strictEqual(drive2.size, 8);
  // the host leaves: the next one runs the rounds
  P[0].w.close(); await wait(150);
  assert.notStrictEqual(tv.got.room.host, P[0].got.you.n);
  for (const p of P) p.w.close(); tv.w.close();
});

test("computer drivers fill in for a small party", async () => {
  const a = await open("/traffic/ws", { t: "hi", role: "play", room: "", name: "Ann", key: "ka" });
  a.say({ t: "set", bots: 3, secs: 45 }); await wait(120);
  assert.strictEqual(a.got.room.p.filter(p => p.bot).length, 3);
  a.say({ t: "go" }); await wait(150);
  assert.strictEqual(a.got.room.p.filter(p => p.g >= 0).length, 4);
  await wait(4500); // the countdown, then the computer drivers move
  assert.ok(a.got.w && a.got.w.p.length >= 3, "the computer drivers' cars are sent");
  a.w.close();
});

test("a room holds sixteen people; names are cleaned", async () => {
  const { tv, code } = await newRoom(), P = [];
  for (let i = 0; i < 16; i++) P.push(await open("/traffic/ws", { t: "hi", role: "play", room: code, name: i ? "P" + i : "<b>Yousef</b>", key: "f" + i }));
  const extra = await open("/traffic/ws", { t: "hi", role: "play", room: code, name: "late", key: "f99" });
  assert.strictEqual(extra.got.no && extra.got.no.why, "full");
  assert.ok(!/[<>]/.test(P[15].got.room.p.find(p => p.n === 0).name));
  for (const p of P) p.w.close(); extra.w.close(); tv.w.close();
});
