// Traffic Rush alone (rushgames.cc/traffic): the Daily Run (two minutes on the day's road, the same for everyone, a new
// place and kind of traffic every day) and Endless (until the third crash). Only signed-in players are on the boards.
// A page sends the run's inputs, not just its score: the server drives the run again (traffic/shared/solo.mjs, which
// comes out exactly the same everywhere) and puts that score on the board.
//
//   GET  /api/traffic/day                        -> today's road {dn, key, seed, look, twist, secs, left (ms to midnight)}
//   GET  /api/traffic/board?b=day|yday|week|all&me=<uid> -> {b, key, total, rows: [top 50], me: {rank, row} | null}
//   POST /api/traffic/run {uid, token, mode: daily|endless, dn | seed, car, ins, score, n}
//        -> {saved: true, score, best, rank, boards} | {saved: false, why: "signin"} | 400 {error}
// Boards live in harf_meta: trs:d:<day> (Daily Run), trs:w:<Friday> (Endless this week), trs:a (Endless, all time).
const store = require("./store");
const ident = require("./ident");
const auth = require("./auth");
const R = require("./site/shared/rules");

let S = null, loading = null;
const load = () => loading || (loading = import("./traffic/shared/solo.mjs").then(m => (S = m)));
const withLock = ident.locker();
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
  if (b === "day") return "trs:d:" + dayKeyOf(dn);
  if (b === "yday") return "trs:d:" + dayKeyOf(dn - 1);
  if (b === "week") return "trs:w:" + R.weekStartKey();
  if (b === "all") return "trs:a";
  return null;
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
    const r = S.replay(run, body.ins);
    if (!r.ok) { send(res, 400, { error: "That run couldn't be checked", why: r.why }); return true; }
    if (Number(body.score) !== r.score) console.warn(`Traffic: a ${mode} run replayed to ${r.score}, the page said ${Number(body.score)}`);
    const who = await nameOf(uid, body.n), row = { ...who, s: r.score, car: S.CARS_OK(body.car), at: now };
    const out = { saved: true, score: r.score, boards: {} };
    if (mode === "daily") out.boards.day = await bump("trs:d:" + dayKeyOf(run.day.dn), uid, row);
    else { out.boards.week = await bump("trs:w:" + R.dayKey(R.weekStart(dn)), uid, row); out.boards.all = await bump("trs:a", uid, row, KEEP_ALL); }
    send(res, 200, out);
    return true;
  }
  return false;
}

module.exports = { handle, load };
