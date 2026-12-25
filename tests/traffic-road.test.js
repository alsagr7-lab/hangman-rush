// Traffic Rush: the road check from traffic/checks/traffic.mjs (there is always a way through the traffic, at every
// level, and the cars and the computer drivers behave). It runs as its own process because the game is ES modules.
const { test } = require("node:test");
const assert = require("node:assert");
const { spawnSync } = require("node:child_process");
const path = require("node:path");

test("there is always a way through the traffic", () => {
  const r = spawnSync(process.execPath, [path.join(__dirname, "..", "traffic", "checks", "traffic.mjs")], { encoding: "utf8", timeout: 120000 });
  assert.strictEqual(r.status, 0, r.stdout + r.stderr);
});
