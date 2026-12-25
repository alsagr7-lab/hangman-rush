// Drives submitted Traffic Rush runs again (traffic-solo.js), on its own thread so the game server never waits on it.
import { parentPort } from 'node:worker_threads';
import { replay } from './traffic/shared/solo.mjs';
parentPort.on('message', ({ id, run, ins }) => {
  let r; try { r = replay(run, ins); } catch (e) { r = { ok: false, why: 'error' }; }
  parentPort.postMessage({ id, r });
});
