// Traffic Rush alone (rushgames.cc/traffic): the Daily Run (45 seconds on the day's road, the same for everyone, a new
// place and kind of traffic every day) and Endless (until the third crash). Only signed-in players are on the boards.
// A page sends the run's inputs, not just its score: the server drives the run again (traffic/shared/solo.mjs, which
// comes out exactly the same everywhere) and puts that score on the board.
//
//   GET  /api/traffic/day                        -> today's road {dn, key, seed, look, twist, secs, left (ms to midnight)}
//   GET  /api/traffic/board?b=day|yday|week|all&me=<uid> -> {b, key, total, rows: [top 50], me: {rank, row} | null}
//   GET  /api/traffic/replay?b=day|yday|week|all&id=<uid> -> that player's best run on the board, to watch or race:
//        {mode, dn | seed, car, ins, s, n, c}
//   POST /api/traffic/run {uid, token, mode: daily|endless, dn | seed, car, ins, score, n}
//        -> {saved: true, score, best, rank, boards} | {saved: false, why: "signin"} | 400 {error}
// Boards live in harf_meta: trs:d2:<day> (Daily Run, 45 seconds; trs:d: held the first, 2-minute ones), trs:w:<Friday> (Endless this week), trs:a (Endless, all time).
// Each player's best run on a board is kept beside it as trs:r:<board>:<uid> (one per player per board), so anyone
// can watch it or race it as a ghost; Daily Run replays are kept two days, weekly ones two weeks.
const store = require("./store");
const ident = require("./ident");
const auth = require("./auth");
const R = require("./site/shared/rules");
const { Worker } = require("worker_threads");
const path = require("path");

let S = null, loading = null;
const load = () => loading || (loading = import("./traffic/shared/solo.mjs").then(m => (S = m)));
const withLock = ident.locker();
// one background thread re-drives runs, one at a time; a run that takes too long is refused rather than waited on
let worker = null, nextId = 1; const waiting = new Map();
function startWorker() {
  worker = new Worker(path.join(__dirname, "traffic-replay-worker.mjs"));
  worker.on("message", ({ id, r }) => { const w = waiting.get(id); if (w) { clearTimeout(w.timer); waiting.delete(id); w.done(r); } });
  const fail = e => { console.error("Traffic replay worker stopped:", e && e.message); for (const w of waiting.values()) { clearTimeout(w.timer); w.done({ ok: false, why: "busy" }); } waiting.clear(); worker = null; };
  worker.on("error", fail); worker.on("exit", c => { if (worker) fail(new Error("exit " + c)); });
  worker.unref();
}
function replayAway(run, ins) {
  if (waiting.size >= 20) return Promise.resolve({ ok: false, why: "busy" });
  if (!worker) startWorker();
  return new Promise(done => { const id = nextId++, timer = setTimeout(() => { waiting.delete(id); done({ ok: false, why: "busy" }); }, 15000); waiting.set(id, { done, timer }); worker.postMessage({ id, run, ins }); });
}
const TOP = 50, KEEP_ALL = 2000;
const dayKeyOf = dn => R.dayKey(dn);

async function boardGet(k) { const v = await store.metaGet(k); return v && typeof v === "object" ? v : {}; }
function ranked(b) { return Object.entries(b).map(([id, r]) => ({ id, n: r.n, c: r.c, s: r.s, car: r.car, at: r.at })).sort((a, b) => b.s - a.s || a.at - b.at); }
// keeps the player's best on a board; -> {best, was}
function bump(k, uid, row, keep) {
  return withLock(k, async () => {
    const b = await boardGet(k), was = b[uid];
    const n = row.n === "Player" && was ? was.n : row.n; // a run sent without a name keeps the one on the board
    b[uid] = !was || row.s > was.s ? { ...row, n } : { ...was, n, c: row.c };
    if (keep && Object.keys(b).length > keep) { const L = ranked(b); for (const r of L.slice(keep)) delete b[r.id]; }
    await store.metaPut(k, b);
    return { best: b[uid].s, was: was ? was.s : 0, rank: ranked(b).findIndex(r => r.id === uid) + 1 };
  });
}
// the name and colour the player has in the other games, else what this page sent
async function nameOf(uid, sent) {
  try {
    const recs = await ident.records(uid);
    for (const r of [recs.hm, recs.hmAr, recs.tri, recs.hfAr, recs.hfEn]) if (r && r.data && R.namedRec(r.data)) return { n: R.nm16(r.data.n), c: R.safeColor(r.data.c) };
  } catch { /* fall through */ }
  return { n: R.nm16(String(sent || "").trim() || "Player"), c: R.COLORS[0] };
}
function boardKey(b) {
  const dn = R.dayNum();
  if (b === "day") return "trs:d2:" + dayKeyOf(dn);
  if (b === "yday") return "trs:d2:" + dayKeyOf(dn - 1);
  if (b === "week") return "trs:w:" + R.weekStartKey();
  if (b === "all") return "trs:a";
  return null;
}

// keep the run that made a player's best on a board, and drop replays nobody can open any more
async function keepReplay(board, uid, rep, bumped) {
  if (bumped.best !== rep.s || bumped.was >= rep.s) return;
  await store.metaPut("trs:r:" + board + ":" + uid, rep);
  const dn = R.dayNum();
  if (Math.random() < .1) { // now and then is enough
    await store.metaPruneBefore("trs:r:trs:d2:", "trs:r:trs:d2:" + dayKeyOf(dn - 2)); await store.metaPruneBefore("trs:r:trs:d:", "trs:r:trs:d:" + dayKeyOf(dn + 1)); // the old 2-minute replays
    await store.metaPruneBefore("trs:r:trs:w:", "trs:r:trs:w:" + R.dayKey(R.weekStart(dn) - 14));
  }
}

async function handle(req, res, url, { send, readJson, readBody, ip }, limits) {
  const p = url.pathname;
  if (!p.startsWith("/api/traffic/")) return false;
  await load();
  if (p === "/api/traffic/day" && req.method === "GET") {
    const dn = R.dayNum(), d = S.dailyOf(dn);
    send(res, 200, { ...d, key: dayKeyOf(dn), secs: S.DAILY_SECS, left: R.msToMidnight(), week: R.weekStartKey() });
    return true;
  }
  if (p === "/api/traffic/board" && req.method === "GET") {
    const b = url.searchParams.get("b") || "day", k = boardKey(b), me = url.searchParams.get("me") || "";
    if (!k) { send(res, 400, { error: "b must be day, yday, week or all" }); return true; }
    const L = ranked(await boardGet(k)), i = ident.isUid(me) ? L.findIndex(r => r.id === me) : -1;
    const row = (r, j) => ({ rank: j + 1, id: r.id, n: r.n, c: r.c, s: r.s, car: r.car });
    send(res, 200, { b, key: k.split(":").pop(), total: L.length, rows: L.slice(0, TOP).map(row), me: i >= 0 ? row(L[i], i) : null });
    return true;
  }
  if (p === "/api/traffic/replay" && req.method === "GET") {
    const k = boardKey(url.searchParams.get("b") || "day"), id = url.searchParams.get("id") || "";
    if (!k || !ident.isUid(id)) { send(res, 400, { error: "Expected b and id" }); return true; }
    const r = await store.metaGet("trs:r:" + k + ":" + id), row = (await boardGet(k))[id];
    if (!r || !row) { send(res, 404, { error: "No replay for that player" }); return true; }
    send(res, 200, { ...r, n: row.n, c: row.c });
    return true;
  }
  if (p === "/api/traffic/run" && req.method === "POST") {
    if (!limits.take("trs|" + ip, 20, 10)) { send(res, 429, { error: "Too many runs. Wait a minute." }); return true; }
    let body; try { body = JSON.parse(await readBody(req, 512 * 1024)); } catch { body = null; }
    if (!body || typeof body !== "object") { send(res, 400, { error: "Body must be JSON" }); return true; }
    const uid = String(body.uid || ""), mode = body.mode === "endless" ? "endless" : body.mode === "daily" ? "daily" : "";
    if (!mode) { send(res, 400, { error: "mode must be daily or endless" }); return true; }
    if (!(await auth.tokenOk(uid, String(body.token || "")))) { send(res, 200, { saved: false, why: "signin" }); return true; }
    if (!limits.take("trs|" + uid, 12, 6)) { send(res, 429, { error: "Too many runs. Wait a minute." }); return true; }
    const now = Date.now(), dn = R.dayNum(now);
    let run;
    if (mode === "daily") {
      // a run that finished just after midnight still counts for the day it started on
      const want = Number(body.dn), late = want === dn - 1 && R.dayNum(now - 5 * 60e3) === want;
      if (want !== dn && !late) { send(res, 400, { error: "That day's road is closed", why: "day" }); return true; }
      run = { mode, day: S.dailyOf(want), car: body.car };
    } else {
      const seed = Number(body.seed);
      if (!Number.isInteger(seed) || seed < 1 || seed > 2147483646) { send(res, 400, { error: "Bad seed" }); return true; }
      run = { mode, seed, car: body.car };
    }
    const r = await replayAway(run, body.ins);
    if (!r.ok) { send(res, r.why === "busy" ? 503 : 400, { error: r.why === "busy" ? "Too busy to check that run. Try again in a minute." : "That run couldn't be checked", why: r.why }); return true; }
    if (Number(body.score) !== r.score) console.warn(`Traffic: a ${mode} run replayed to ${r.score}, the page said ${Number(body.score)}`);
    const who = await nameOf(uid, body.n), row = { ...who, s: r.score, car: S.CARS_OK(body.car), at: now };
    const out = { saved: true, score: r.score, boards: {} };
    const rep = { mode, dn: run.day ? run.day.dn : 0, seed: run.seed || 0, car: row.car, ins: body.ins, s: r.score };
    if (mode === "daily") { const k = "trs:d2:" + dayKeyOf(run.day.dn); out.boards.day = await bump(k, uid, row); await keepReplay(k, uid, rep, out.boards.day); }
    else for (const [b, k, keep] of [["week", "trs:w:" + R.dayKey(R.weekStart(dn))], ["all", "trs:a", KEEP_ALL]]) { out.boards[b] = await bump(k, uid, row, keep); await keepReplay(k, uid, rep, out.boards[b]); }
    send(res, 200, out);
    return true;
  }
  return false;
}

module.exports = { handle, load };
