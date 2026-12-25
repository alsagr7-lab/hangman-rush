// Traffic Rush (party): races only for a live party, the party's host runs them, a party of more than eight takes
// turns, computer drivers fill in when asked, and the party rooms on /ws keep working next to /traffic/ws.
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
// a party with its big screen connected (that is what makes it live)
async function party(code) { return open("/ws", { t: "join", room: "pt-" + code.toLowerCase(), presence: { tv: 1 }, d: 1 }); }

test("no race without a live party; the party rooms still work beside it", async () => {
  const lost = await open("/traffic/ws", { t: "hi", role: "hub", room: "QQQQ" });
  assert.strictEqual(lost.got.no && lost.got.no.why, "none");
  const pt = await party("QQQQ");
  assert.ok(pt.got.peers, "the party room answers on /ws");
  lost.say({ t: "hi", role: "hub", room: "QQQQ" }); await wait(120);
  assert.strictEqual(lost.got.room && lost.got.room.code, "QQQQ");
  const bad = new WebSocket(wsBase() + "/nowhere");
  await new Promise(r => { bad.once("error", r); bad.once("close", r); });
  lost.w.close(); pt.w.close();
});

test("the party's host runs the race; ten people take turns, eight at a time", async () => {
  const pt = await party("TURN"), tv = await open("/traffic/ws", { t: "hi", role: "hub", room: "TURN" });
  const P = [];
  for (let i = 0; i < 10; i++) P.push(await open("/traffic/ws", { t: "hi", role: "play", room: "TURN", name: "P" + i, key: "key" + i, uid: "u" + i }));
  await wait(150);
  assert.strictEqual(tv.got.room.p.length, 10);
  // the big screen names the party's host (the 4th phone): they get the round's controls
  tv.say({ t: "host", uid: "u3" }); await wait(120);
  assert.strictEqual(tv.got.room.host, tv.got.room.p.find(p => p.uid === "u3").n);
  P[0].say({ t: "set", secs: 45 }); await wait(100);
  assert.strictEqual(tv.got.room.opt.secs, 90, "only the host changes the round");
  P[3].say({ t: "set", secs: 5, bots: 2 }); await wait(100);
  assert.strictEqual(tv.got.room.opt.secs, 5);
  assert.strictEqual(tv.got.room.p.filter(p => p.bot).length, 0, "no computer drivers when people fill the grid");
  P[3].say({ t: "go" }); await wait(150);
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
  P[3].say({ t: "go" }); await wait(150);
  r = tv.got.room; const drive2 = new Set(r.p.filter(p => p.g >= 0).map(p => p.n));
  for (const s of sit1) assert.ok(drive2.has(s.n), "who sat out drives next");
  assert.strictEqual(drive2.size, 8);
  // the host leaves: someone else runs the round until they're back
  P[3].w.close(); await wait(150);
  assert.notStrictEqual(tv.got.room.host, P[3].got.you.n);
  for (const p of P) p.w.close(); tv.w.close(); pt.w.close();
});

test("computer drivers fill in for a small party", async () => {
  const pt = await party("BOTS"), a = await open("/traffic/ws", { t: "hi", role: "play", room: "BOTS", name: "Ann", key: "ka", uid: "ua" });
  a.say({ t: "set", bots: 3, secs: 45 }); await wait(120);
  assert.strictEqual(a.got.room.p.filter(p => p.bot).length, 3);
  a.say({ t: "go" }); await wait(150);
  assert.strictEqual(a.got.room.p.filter(p => p.g >= 0).length, 4);
  await wait(4500); // the countdown, then the computer drivers move
  assert.ok(a.got.w && a.got.w.p.length >= 3, "the computer drivers' cars are sent");
  a.w.close(); pt.w.close();
});

test("a room holds sixteen people; names are cleaned", async () => {
  const pt = await party("FULL"), P = [];
  for (let i = 0; i < 16; i++) P.push(await open("/traffic/ws", { t: "hi", role: "play", room: "FULL", name: i ? "P" + i : "<b>Yousef</b>", key: "f" + i }));
  const extra = await open("/traffic/ws", { t: "hi", role: "play", room: "FULL", name: "late", key: "f99" });
  assert.strictEqual(extra.got.no && extra.got.no.why, "full");
  assert.ok(!/[<>]/.test(P[15].got.room.p.find(p => p.n === 0).name));
  for (const p of P) p.w.close(); extra.w.close(); pt.w.close();
});
