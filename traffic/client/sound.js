// All sound is made on the spot.
let ac, eng, master;
export function wake(on) {
  if (ac) { if (ac.state === 'suspended') ac.resume().catch(() => { }); master.gain.value = on ? .5 : 0; return; }
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = on ? .5 : 0; master.connect(ac.destination);
    const f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'lowpass'; f.Q.value = 3; g.gain.value = 0; f.connect(g).connect(master);
    const o = [['sawtooth', 1], ['square', .5], ['sawtooth', 1.007]].map(([t, m]) => { const x = ac.createOscillator(), q = ac.createGain(); x.type = t; q.gain.value = .2; x.connect(q).connect(f); x.start(); return [x, m]; });
    const nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(), w = ac.createBiquadFilter(), wg = ac.createGain(); s.buffer = nb; s.loop = true; w.type = 'bandpass'; w.frequency.value = 700; wg.gain.value = 0; s.connect(w).connect(wg).connect(master); s.start(); eng = { o, f, g, nb, wg };
  } catch (e) { ac = null; }
}
export const mute = on => { if (master) master.gain.value = on ? .5 : 0; };
export function engine(v, on, gas = 1) { if (!eng) return; const t = ac.currentTime, set = (p, x, k = .06) => p.setTargetAtTime(x, t, k), gr = Math.min(5, Math.floor(v / 13)), rpm = .4 + .6 * ((v - gr * 13) / 13) * .7 + gr * .05, hz = 40 + rpm * 78; for (const [o, m] of eng.o) set(o.frequency, hz * m); set(eng.f.frequency, 300 + gas * 700 + rpm * 500); set(eng.g.gain, on ? .1 + gas * .13 : 0, .1); set(eng.wg.gain, on ? Math.min(.3, v * v / 14000) : 0, .1); }
function noise(from, to, d, vol, type) { if (!eng) return; const b = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; b.buffer = eng.nb; f.type = type; f.Q.value = 1.2; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + d); b.connect(f).connect(g).connect(master); b.start(t, Math.random()); b.stop(t + d + .02); }
export function tone(list, d = .14, v = .3) { if (!ac) return; list.forEach((h, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .08; o.type = 'triangle'; o.frequency.value = h; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.001, t + d + .1); o.connect(g).connect(master); o.start(t); o.stop(t + d + .15); }); }
export const whoosh = hair => noise(hair ? 2600 : 1700, 380, .28, hair ? .9 : .55, 'bandpass'), crash = () => { noise(900, 90, .5, 1.3, 'lowpass'); noise(3200, 900, .22, .5, 'bandpass'); }, scrape = () => noise(2400, 1300, .22, .6, 'bandpass');
