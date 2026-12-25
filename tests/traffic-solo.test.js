// Traffic Rush alone: the server drives each submitted run again from its inputs and puts that score on the boards;
// only signed-in players are on them.
const { test, before, after } = require("node:test");
const assert = require("node:assert");
const crypto = require("crypto");
const { startServer } = require("./helper");

const ACCOUNT_KEY = "k".repeat(32), UID = "p_driver0001", TOKEN = "t".repeat(24), UID2 = "p_driver0002", TOKEN2 = "u".repeat(24);
const seal = token => {
  const key = crypto.createHash("sha256").update("account|" + ACCOUNT_KEY).digest(), iv = crypto.randomBytes(12), c = crypto.createCipheriv("aes-256-gcm", key, iv);
  const data = Buffer.concat([c.update(token, "utf8"), c.final()]);
  return [iv, c.getAuthTag(), data].map(b => b.toString("base64")).join(".");
};
let srv, BASE, S;
before(async () => {
  S = await import("../traffic/shared/solo.mjs");
  srv = await startServer({
    env: { GOOGLE_CLIENT_ID: "test-client.apps.googleusercontent.com", ACCOUNT_KEY },
    seed: { players: {}, acct: { "g:1": { uid: UID, tok: seal(TOKEN), at: 1 }, "g:2": { uid: UID2, tok: seal(TOKEN2), at: 1 } } },
  });
  BASE = srv.base;
});
after(() => srv.stop());
const get = async q => (await fetch(BASE + q)).json();
const post = async body => { const r = await fetch(BASE + "/api/traffic/run", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); return { status: r.status, j: await r.json() }; };
// a run driven by a simple steering pattern (the same every time for a given wiggle)
function drive(run, wiggle) {
  const r = new S.Solo(run), tape = new S.Tape(); let i = 0;
  while (!r.over) { const k = S.code({ steer: Math.sin(i++ / wiggle) > .3 ? 1 : Math.sin(i / wiggle) < -.3 ? -1 : 0, brake: false }); tape.add(k); r.step(S.uncode(k)); }
  return { score: Math.round(r.me.score), ins: tape.a };
}

test("today's road: a place and a kind of traffic", async () => {
  const d = await get("/api/traffic/day");
  assert.ok(S.LOOKS.includes(d.look)); assert.ok(d.twist in S.TWISTS); assert.strictEqual(d.secs, 120); assert.ok(d.left > 0);
});

test("a signed-in player's Daily Run is checked and kept at its best; guests aren't on the board", async () => {
  const d = await get("/api/traffic/day"), run = { mode: "daily", day: S.dailyOf(d.dn), car: "barq" };
  const a = drive(run, 40), b = drive(run, 9);
  const guest = await post({ uid: "p_guest00001", token: "x".repeat(24), mode: "daily", dn: d.dn, car: "barq", ins: a.ins, score: a.score });
  assert.deepStrictEqual(guest.j, { saved: false, why: "signin" });
  const wrongToken = await post({ uid: UID, token: "z".repeat(24), mode: "daily", dn: d.dn, car: "barq", ins: a.ins, score: a.score });
  assert.strictEqual(wrongToken.j.saved, false);
  const hi = a.score >= b.score ? a : b, lo = hi === a ? b : a;
  const r1 = await post({ uid: UID, token: TOKEN, mode: "daily", dn: d.dn, car: "barq", ins: hi.ins, score: hi.score, n: "Fahad" });
  assert.strictEqual(r1.status, 200); assert.strictEqual(r1.j.saved, true); assert.strictEqual(r1.j.score, hi.score); assert.strictEqual(r1.j.boards.day.rank, 1);
  // a page that claims more than its inputs drive to gets the driven score
  const r2 = await post({ uid: UID2, token: TOKEN2, mode: "daily", dn: d.dn, car: "barq", ins: lo.ins, score: lo.score + 5000, n: "Saad" });
  assert.strictEqual(r2.j.score, lo.score);
  // a worse run doesn't lower the best
  await post({ uid: UID, token: TOKEN, mode: "daily", dn: d.dn, car: "barq", ins: lo.ins, score: lo.score });
  const board = await get("/api/traffic/board?b=day&me=" + UID);
  assert.strictEqual(board.total, 2); assert.strictEqual(board.rows[0].s, hi.score); assert.strictEqual(board.me.rank, 1); assert.strictEqual(board.rows[0].n, "Fahad");
  // the best run is kept to watch: the same inputs, so it drives to the same score
  const rp = await get("/api/traffic/replay?b=day&id=" + UID);
  assert.strictEqual(rp.s, hi.score); assert.deepStrictEqual(rp.ins, hi.ins); assert.strictEqual(rp.car, "barq"); assert.strictEqual(rp.n, "Fahad");
  assert.strictEqual(S.trackOf({ mode: "daily", day: S.dailyOf(rp.dn), car: rp.car }, rp.ins).score, hi.score);
  assert.strictEqual((await fetch(BASE + "/api/traffic/replay?b=day&id=p_nobody0001")).status, 404);
  // an unfinished run and yesterday's road are refused
  assert.strictEqual((await post({ uid: UID, token: TOKEN, mode: "daily", dn: d.dn, car: "barq", ins: hi.ins.slice(0, 20), score: 1 })).status, 400);
  assert.strictEqual((await post({ uid: UID, token: TOKEN, mode: "daily", dn: d.dn - 3, car: "barq", ins: hi.ins, score: hi.score })).status, 400);
});

test("Endless runs go on this week's board and the all-time board", async () => {
  const run = { mode: "endless", seed: 4242, car: "dhib" }, a = drive(run, 15);
  const r = await post({ uid: UID, token: TOKEN, mode: "endless", seed: 4242, car: "dhib", ins: a.ins, score: a.score });
  assert.strictEqual(r.j.saved, true); assert.strictEqual(r.j.score, a.score);
  for (const b of ["week", "all"]) { const L = await get("/api/traffic/board?b=" + b + "&me=" + UID); assert.strictEqual(L.me.s, a.score); assert.strictEqual((await get("/api/traffic/replay?b=" + b + "&id=" + UID)).seed, 4242); }
  assert.strictEqual((await get("/api/traffic/board?b=yday")).total, 0);
});
