// The phone: join, pick a car, drive.
import { Scene, THREE } from './scene.js';
import { Mates, store, el } from './net.js';
import { t as tx, lang, carName, carNote, len as length, nf } from './i18n.js';
import { Drive, CARS, CAR_IDS } from '../shared/drive.mjs';
import { Traffic, FLOW, LEVELS } from '../shared/traffic.mjs';
import { COLORS, SECS, COUNT, grid } from '../shared/room.mjs';
import { LOOP, ROAD, roadAt, near, wrap } from '../shared/road.mjs';
import * as snd from './sound.js';

const HTML = () => `
<canvas id="view" aria-label="${tx('road')}"></canvas>
<div id="hud" hidden>
  <div id="top"><div id="clock">1:30</div><div id="score">0</div></div>
  <ol id="board"></ol><canvas id="mini" width="220" height="220" aria-hidden="true"></canvas>
  <div id="combo" hidden><b id="cm">x1</b><span id="cp">0</span><i><u id="cb"></u></i></div>
  <div id="note" aria-live="polite"></div><div id="kmh"><b>0</b>km/h</div>
  <div id="left" class="pad"><svg viewBox="0 0 40 40"><path d="M25 8 12 20l13 12"/></svg></div><div id="right" class="pad"><svg viewBox="0 0 40 40"><path d="M15 8l13 12-13 12"/></svg></div>
</div>
<div id="big" hidden></div>
<section id="join" class="panel"><div class="in">
  <h1>${tx('title')}</h1>
  <form id="jf"><label for="name">${tx('yourName')}</label><input id="name" maxlength="12" autocomplete="nickname" enterkeyhint="done" spellcheck="false">
  <label for="code">${tx('roomNum')}</label><input id="code" maxlength="4" autocomplete="off" autocapitalize="characters" placeholder="${tx('onTV')}">
  <p id="err" role="alert" hidden></p>
  <button class="go" id="jgo">${tx('joinRoom')}</button></form><button class="alt" id="make" hidden>${tx('makeRoom')}</button>
</div></section>
<section id="room" class="panel" hidden><div class="in">
  <div class="head"><div><span>${tx('room')}</span><b id="rcode"></b></div><button id="snd" class="sm"></button></div>
  <div id="res" hidden><h2 id="rtitle"></h2><ol id="rlist"></ol></div>
  <h2>${tx('yourCar')}</h2><div id="cars" role="radiogroup" aria-label="${tx('yourCar')}"></div>
  <h2 id="ph"></h2><ul id="people"></ul>
  <div id="sets"><h2>${tx('roundH')}</h2><div class="pick" id="psecs"></div><div class="pick" id="plevel"></div><div class="step"><span id="btext"></span><button class="sm" id="bless" aria-label="${tx('fewerBots')}">−</button><button class="sm" id="bmore" aria-label="${tx('moreBots')}">+</button></div></div>
  <p id="tip"></p></div><div class="dock"><button class="go" id="start">${tx('start')}</button><p id="wait" hidden></p><button class="alt" id="toparty" hidden>${tx('backParty')}</button></div></section>
<div id="watch" hidden><b id="wtitle"></b><span id="wsub"></span></div>
<div id="lost" hidden>${tx('lost')}</div>`;

export function start(makeNet, cfg = {}) {
  document.body.insertAdjacentHTML('afterbegin', HTML()); if (lang === 'ar') for (const id of ['join', 'room']) document.getElementById(id).dir = 'rtl'; document.body.classList.add('play'); const $ = i => document.getElementById(i), show = (i, on) => { $(i).hidden = !on; };
  const fine = matchMedia('(pointer:fine)').matches, sc = new Scene($('view'), { q: fine && innerWidth > 900 ? 1 : 0, far: fine ? 760 : 560 });
  let net = null, room = null, me = null, my = -1, mates = new Mates(), tr = null, trKey = '', phase = 'join', soundOn = store.get('sound', true), up = false, sentAt = 0, ended = 0, shake = 0, kept = 0, lastCount = '';
  let car = store.get('car', 'dhib'); if (!CARS[car]) car = 'dhib'; let key = store.get('key', ''); if (!key) { key = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join(''); store.set('key', key); }
  const QS = new URLSearchParams(location.search), party = cfg.party || QS.get('embed') === '1', uid = (QS.get('uid') || '').slice(0, 40);
  let code = (QS.get('r') || '').replace(/[^A-Za-z]/g, '').slice(0, 4).toUpperCase(); $('name').value = (QS.get('name') || '').slice(0, 12) || store.get('name', ''); $('code').value = code; if (code) $('jgo').textContent = tx('joinRoomN', { c: code });
  if (party) document.body.classList.add('party');

  // ---- joining
  const fail = w => { $('err').textContent = { none: tx('noRoom'), full: tx('full'), busy: tx('busy'), elsewhere: tx('elsewhere'), name: tx('typeName'), code: tx('typeCode') }[w] || tx('cantJoin'); show('err', true); };
  function enter(c) {
    const name = $('name').value.trim(); if (!name) { fail('name'); $('name').focus(); return; } if (c.length !== 4) { fail('code'); $('code').focus(); return; } show('err', false); store.set('name', name); snd.wake(soundOn); code = c; let again = 0;
    if (document.activeElement) document.activeElement.blur(); if (net) net.close(); $('jgo').disabled = true; net = makeNet(() => ({ t: 'hi', role: 'play', room: code, name, car, key, uid, again }), m => { if (m.t === 'you') again = 1; hear(m); });
  }
  $('jf').onsubmit = e => { e.preventDefault(); enter($('code').value.replace(/[^A-Za-z]/g, '').toUpperCase()); };
  let retry = 0;
  function leave(w) { if (party && (w === 'none' || w === 'busy') && code) { clearTimeout(retry); $('err').textContent = tx('waitTV'); show('err', true); retry = setTimeout(() => { if (net) net.send({ t: 'hi', role: 'play', room: code, name: $('name').value.trim(), car, key, uid, again: 1 }); }, 1500); return; } if (net) net.close(); net = null; phase = 'join'; room = me = null; show('room', false); show('hud', false); show('lost', false); show('join', true); $('jgo').disabled = false; if (w) fail(w); }
  const T = () => room && room.t0 ? (net.now() - room.t0) / 1000 : 0;

  function hear(m) {
    if (m.t === 'up') { up = true; show('lost', false); } else if (m.t === 'down') { up = false; show('lost', phase !== 'join'); if (phase === 'join') { $('err').textContent = tx('waitServer'); show('err', true); } }
    else if (m.t === 'no') leave(m.why); else if (m.t === 'bye') leave(m.why);
    else if (m.t === 'you') { my = m.n; kept = m.score; }
    else if (m.t === 'room') { const was = room && room.round; room = m; code = m.code; if (cfg.url !== 0 && !party) try { history.replaceState(null, '', '?r=' + code); } catch (e) { } show('err', false);
      // drivers this round drive; the rest watch until it ends
      if (m.phase === 'run') { if (slot(my) >= 0) { if (phase !== 'run' || was !== m.round) begin(); } else if (phase !== 'watch' || was !== m.round) watch(); } else if ((phase === 'run' || phase === 'watch') && m.phase === 'results' || phase !== 'room') finish(); paint(); }
    else if (m.t === 'w') { const t = T(); mates.take(m.p.filter(a => a[0] !== my), t); }
    else if (m.t === 'ev' && m.n !== my && phase === 'run') { const p = who(m.n); if (p && m.k === 'crash') say(tx('xCrashed', { n: p.name }), 'dim'); else if (p && m.k === 'bank' && m.v >= 2500) say(tx('xBanked', { n: p.name, v: nf(m.v) }), 'dim'); }
  }
  const who = n => room && room.p.find(p => p.n === n), slot = n => { const p = who(n); return p && p.g !== undefined ? p.g : n; };

  // ---- a round
  function begin() {
    const k = room.seed + ':' + room.opt.level; if (k !== trKey) { trKey = k; tr = new Traffic(room.seed, room.opt.level); mates.clear(); }
    const t = T(), g = grid(slot(my)), late = t > .5; let s = g.s + FLOW * t; if (late) { let f = 0; for (const n of mates.m.keys()) f = Math.max(f, mates.at(n, t).s); if (f) s = f - 25; } const p = who(my);
    me = new Drive(p ? p.car : car, s, g.d); if (late) { me.ghost = 3; me.score = kept || 0; } phase = 'run'; ended = 0; lastCount = ''; last = 0; show('join', false); show('room', false); show('watch', false); show('hud', true); document.body.classList.remove('watching'); $('note').textContent = ''; hold.clear(); pads(); awake();
  }
  // sitting out a round: the same road and HUD, following one of the drivers
  let follow = -1;
  function watch() { const k = room.seed + ':' + room.opt.level; if (k !== trKey) { trKey = k; tr = new Traffic(room.seed, room.opt.level); mates.clear(); } me = null; phase = 'watch'; follow = -1; lastCount = ''; last = 0; show('join', false); show('room', false); show('hud', true); show('watch', true); document.body.classList.add('watching'); $('wtitle').textContent = tx('watching'); $('wsub').textContent = tx('youNext'); $('note').textContent = ''; hold.clear(); pads(); awake(); }
  function finish() { phase = 'room'; me = null; show('hud', false); show('big', false); show('join', false); show('watch', false); document.body.classList.remove('watching'); show('room', true); $('room').querySelector('.in').scrollTop = 0; if (room.res && room.phase === 'results') { const i = room.res.findIndex(r => r.n === my); if (i === 0 && room.res.length > 1) snd.tone([523, 659, 784, 1046], .2, .35); } awake(); }
  let lock = null; async function awake() { try { if (!lock && navigator.wakeLock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); } } catch (e) { lock = null; } } document.addEventListener('visibilitychange', () => { if (!document.hidden && net) awake(); });

  // ---- the room screen
  const tint = c => c === '#f4b400' ? '#15130f' : '#fff';
  $('cars').append(...CAR_IDS.map(id => { const c = CARS[id], b = el('button', 'car'); b.dataset.id = id; b.setAttribute('role', 'radio'); const bar = (n, v) => { const r = el('span', 'bar'), i = el('i'), u = el('u'); u.style.width = v + '%'; i.append(u); r.append(el('em', '', n), i); return r; }; b.append(el('b', '', carName(c)), bar(tx('speed'), (c.top - 52) / 17 * 100), bar(tx('turning'), (c.turn - 5.4) / 5.4 * 100), el('small', '', carNote(id) || c.note)); b.onclick = () => { car = id; store.set('car', id); snd.tone([600], .03, .12); net.send({ t: 'me', car }); mark(); }; return b; }));
  const mark = () => { for (const b of $('cars').children) { const on = b.dataset.id === car; b.setAttribute('aria-checked', on); b.classList.toggle('on', on); } }; mark();
  const picks = (id, list, name) => $(id).append(...list.map(([v, n]) => { const b = el('button', '', n); b.dataset.v = v; b.onclick = () => net.send({ t: 'set', [name]: v }); return b; }));
  picks('psecs', SECS.map(s => [s, length(s)]), 'secs'); picks('plevel', LEVELS.map((l, i) => [i, tx('trafficX', { l: tx('traffic_' + i) })]), 'level'); $('bless').onclick = () => net.send({ t: 'set', bots: Math.max(0, room.opt.bots - 1) }); $('bmore').onclick = () => net.send({ t: 'set', bots: Math.min(5, room.opt.bots + 1) });
  $('start').onclick = () => { snd.wake(soundOn); net.send({ t: 'go' }); const d = document.documentElement; if (!fine && d.requestFullscreen && !cfg.noFull && !party) d.requestFullscreen().catch(() => { }); };
  const sbtn = () => { $('snd').textContent = tx(soundOn ? 'soundOn' : 'soundOff'); };
  $('toparty').onclick = () => { try { parent.postMessage({ rushTraffic: 'lobby' }, location.origin); } catch (e) { } }; $('snd').onclick = () => { soundOn = !soundOn; store.set('sound', soundOn); snd.wake(soundOn); sbtn(); }; sbtn();
  function paint() {
    if (!room || phase === 'run' || phase === 'watch') return; const boss = room.host === my, o = room.opt; $('rcode').textContent = room.code; const p = who(my); if (p && p.car !== car) { car = p.car; mark(); }
    const ln = n => n === 1 ? tx('win1') : tx('winN', { n });
    show('res', !!room.res); if (room.res) { const i = room.res.findIndex(r => r.n === my); $('rtitle').textContent = i === 0 && room.res.length > 1 ? tx('youWon') : room.res.length ? tx('xWon', { n: room.res[0].name }) : tx('roundOver'); if (room.res.length === 1 && i === 0) $('rtitle').textContent = tx('yourScore'); $('rlist').replaceChildren(...room.res.map(r => { const l = el('li', r.n === my ? 'me' : ''), d = el('i'); d.style.background = COLORS[r.n]; l.append(d, el('b', '', r.name), el('small', '', r.best ? tx('bestCombo', { v: nf(r.best) }) : ''), el('span', '', nf(r.score))); return l; })); }
    $('ph').textContent = room.p.length === 1 ? tx('justYou') : tx('inRoom', { n: room.p.length }); $('people').replaceChildren(...room.p.map(q => { const l = el('li', q.on ? '' : 'off'), d = el('i'); d.style.background = COLORS[q.n]; l.append(d, el('b', '', q.name), el('small', '', [carName(CARS[q.car]), q.bot ? tx('computer') : q.on ? '' : tx('away'), q.wins ? ln(q.wins) : ''].filter(Boolean).join(lang === 'ar' ? '، ' : ', '))); return l; }));
    show('sets', boss); show('start', boss); show('wait', !boss); show('toparty', party && boss); for (const [id, v] of [['psecs', o.secs], ['plevel', o.level]]) for (const b of $(id).children) { b.classList.toggle('on', +b.dataset.v === v); b.setAttribute('aria-pressed', +b.dataset.v === v); }
    $('btext').textContent = o.bots ? (o.bots > 1 ? tx('botsN', { n: o.bots }) : tx('bots1')) : tx('bots0'); $('start').textContent = room.res ? tx('nextRound') : tx('start'); const h = who(room.host); $('wait').textContent = tx('hostStarts', { h: h ? h.name : tx('theHost'), len: length(o.secs), lvl: tx('traffic_' + o.level) });
    $('tip').textContent = cfg.tip || (party ? tx('tipParty') : room.hubs ? tx('tvOn') : '');
  }


  // ---- hands: hold a side to move over, both sides to brake
  const hold = new Map(), keys = new Set(); const sideOf = x => x < innerWidth / 2 ? 'l' : 'r', pads = () => { const v = new Set(hold.values()); $('left').classList.toggle('on', v.has('l') || keys.has('l')); $('right').classList.toggle('on', v.has('r') || keys.has('r')); $('hud').classList.toggle('braking', !!hands().brake); };
  const H = $('hud'); H.addEventListener('pointerdown', e => { e.preventDefault(); snd.wake(soundOn); if (phase === 'watch') { const L = others(T()).sort((x, y) => x.n - y.n); if (L.length) { const i = L.findIndex(p => p.n === follow), d = sideOf(e.clientX) === 'r' ? 1 : -1; follow = L[((i < 0 ? 0 : i + d) + L.length) % L.length].n; } return; } hold.set(e.pointerId, sideOf(e.clientX)); pads(); }); H.addEventListener('pointermove', e => { if (hold.has(e.pointerId)) { hold.set(e.pointerId, sideOf(e.clientX)); pads(); } }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) addEventListener(n, e => { hold.delete(e.pointerId); pads(); });
  const KEY = { ArrowLeft: 'l', a: 'l', A: 'l', ArrowRight: 'r', d: 'r', D: 'r', ArrowDown: 'b', s: 'b', S: 'b', ' ': 'b' }; addEventListener('keydown', e => { const k = KEY[e.key]; if (k && phase === 'run') { e.preventDefault(); keys.add(k); pads(); } }); addEventListener('keyup', e => { const k = KEY[e.key]; if (k) { keys.delete(k); pads(); } }); addEventListener('blur', () => { keys.clear(); hold.clear(); pads(); }); for (const n of ['touchmove', 'gesturestart', 'contextmenu', 'dblclick']) document.addEventListener(n, e => { if (phase === 'run') e.preventDefault(); }, { passive: false });
  function hands() { const v = new Set([...hold.values(), ...keys]); let s = (v.has('l') ? 1 : 0) - (v.has('r') ? 1 : 0), b = v.has('b') || v.has('l') && v.has('r'); for (const g of navigator.getGamepads ? navigator.getGamepads() : []) if (g) { const x = Math.abs(g.axes[0]) > .15 ? g.axes[0] : (g.buttons[15] && g.buttons[15].pressed ? 1 : 0) - (g.buttons[14] && g.buttons[14].pressed ? 1 : 0); if (x) s = -x; if (g.buttons[6] && g.buttons[6].value > .3 || g.buttons[1] && g.buttons[1].pressed) b = true; } return { steer: s, brake: b }; }

  // ---- words on the screen
  let noteT = 0; function say(t, c = '') { const n = $('note'); n.className = ''; void n.offsetWidth; n.className = 'pop ' + c; n.textContent = t; noteT = 1.3; }
  function events(t) { for (const [k, v] of me.ev) {
    if (k === 'close') { say(tx('close', { v })); snd.whoosh(0); } else if (k === 'hair') { say(tx('hair', { v }), 'hot'); snd.whoosh(1); buzz(12); } else if (k === 'thread') { say(tx('thread', { v }), 'hot'); snd.whoosh(1); snd.tone([660, 990], .08, .2); buzz(20); }
    else if (k === 'bank') { say(tx('banked', { v: nf(v) }), 'gold'); snd.tone([523, 784], .12, .25); } else if (k === 'scrape') { say(tx('scrape'), 'dim'); snd.scrape(); buzz(30); shake = .35; } else if (k === 'crash') { say(v ? tx('crashLost', { v: nf(v) }) : tx('crash'), 'bad'); snd.crash(); buzz(120); shake = 1; }
    if (k !== 'close' && k !== 'scrape') net.send({ t: 'ev', k, v }); } me.ev.length = 0; }
  const buzz = n => { try { navigator.vibrate && navigator.vibrate(n); } catch (e) { } };
  const mini = $('mini').getContext('2d'); let miniT = 0, box = null; function map(list) { const c = mini, W = 220; if (!box) { const a = Math.min(...ROAD.x), b = Math.max(...ROAD.x), p = Math.min(...ROAD.z), q = Math.max(...ROAD.z), k = 180 / Math.max(b - a, q - p); box = (x, z) => [W / 2 - (x - (a + b) / 2) * k, W / 2 - (z - (p + q) / 2) * k]; }
    c.clearRect(0, 0, W, W); c.beginPath(); for (let i = 0; i < ROAD.N; i += 20) c.lineTo(...box(ROAD.x[i], ROAD.z[i])); c.closePath(); c.lineWidth = 15; c.strokeStyle = '#15130fb0'; c.stroke(); c.lineWidth = 5; c.strokeStyle = '#fff'; c.stroke(); const o = {}; for (const p of list) { roadAt(p.s, 0, o); c.beginPath(); c.arc(...box(o.x, o.z), p.me ? 13 : 9, 0, 7); c.fillStyle = p.color; c.fill(); c.lineWidth = 4; c.strokeStyle = p.me ? '#fff' : '#15130f'; c.stroke(); } }
  function hud(t, list, dt, M = me) { // M: whose numbers are shown (you, or the driver you're watching)
    const left = Math.max(0, room.opt.secs - Math.max(0, t)), q = Math.ceil(left); $('clock').textContent = Math.floor(q / 60) + ':' + String(q % 60).padStart(2, '0'); $('clock').classList.toggle('low', q <= 10); $('score').textContent = nf(M.score); $('kmh').firstChild.textContent = Math.round(M.v * 3.6);
    show('combo', M.pend > 1); if (M.pend > 1) { $('cm').textContent = 'x' + (M.mult.toFixed(1).replace('.0', '')); $('cp').textContent = nf(M.pend); $('cb').style.width = Math.min(100, (M.hold || 0) / 3.5 * 100) + '%'; $('combo').classList.toggle('with', M.convoy > 0); }
    if ((noteT -= dt) < 0 && $('note').textContent) $('note').textContent = ''; const n = t < 0 ? String(Math.ceil(-t)) : t < .8 ? tx('go') : q <= 0 ? tx('time') : ''; if (n !== lastCount) { lastCount = n; show('big', !!n); $('big').textContent = n; if (n) snd.tone([n === tx('go') ? 880 : n === tx('time') ? 392 : 440], .12, .3); }
    if ((miniT -= dt) < 0) { miniT = .2; map(list); const L = list.map(p => ({ ...p })).sort((a, b) => b.score - a.score); $('board').replaceChildren(...L.map(p => { const l = el('li', p.me ? 'me' : ''), d = el('i'), g = Math.round(p.s - M.s); d.style.background = p.color; l.append(d, el('b', '', p.name), el('span', '', nf(p.score)), el('small', '', p.me || !me ? '' : Math.abs(g) < 8 ? tx('beside') : tx(g > 0 ? 'ahead' : 'back', { m: Math.abs(g) }))); return l; })); }
  }

  // ---- every frame
  const a = new THREE.Vector3(), b = new THREE.Vector3(), O = {}, Q = {}; let last = 0, spinT = 0, cd = 0, slow = 0, warm = 0; const cam = { d: 0, v: 25 };
  function others(t) { const L = []; if (room) for (const p of room.p) { if (p.n === my) continue; const q = mates.at(p.n, t); if (q && q.late < 4) L.push({ ...q, name: p.name, car: p.car, color: COLORS[p.n] }); } return L; }
  function frame(now) {
    requestAnimationFrame(frame); if (document.hidden) return; const dt = Math.min(.1, (now - (last || now)) / 1000); last = now; spinT += dt; sc.size(); const wide = sc.cam.aspect;
    if (dt && ++warm > 60) { slow += (dt - slow) * .03; if (slow > .027 && sc.ratio > .75) { sc.ratio = Math.max(.75, sc.ratio - .25); slow = .016; warm = 0; } }
    if (phase === 'run' && me && room) {
      const t = T(), end = room.opt.secs, L = others(t);
      if (t < 0) { me.s = grid(my).s + FLOW * t; me.v = FLOW; me.steer = 0; } else if (t <= end) { // lost time (a call, a stutter) is skipped, not replayed
        const inp = hands(), front = Math.max(0, ...L.map(p => p.s - me.s)), near = L.filter(p => Math.abs(p.s - me.s) < 30).map(p => [p.s - me.s, p.d]), n = Math.max(1, Math.ceil(dt * 90)); for (let i = 1; i <= n; i++) me.step(dt / n, inp, t - dt + dt * i / n, tr, front, near); events(t);
      } else { if (!ended) { ended = 1; me.bank(); events(t); sentAt = 0; } me.v = Math.max(FLOW, me.v - 14 * dt); me.s += me.v * dt; me.d += (Math.max(-9, Math.min(9, me.d)) - me.d) * dt; me.ghost = 1; me.steer = me.vd = 0; }
      if (now - sentAt > 80) { sentAt = now; const r = v => Math.round(v * 100) / 100; net.send({ t: 'st', a: [Math.round(Math.min(t, end) * 1000), r(me.s), r(me.d), r(me.v), r(me.vd), r(me.steer), Math.round(me.score), Math.round(me.pend), r(me.mult), (me.ghost > 0 && !ended ? 1 : 0) | (me.spin > 0 ? 2 : 0) | me.brake * 4] }); }
      const mine = { n: my, name: who(my) ? who(my).name : '', car: me.id, color: COLORS[my], s: me.s, d: me.d, v: me.v, vd: me.vd, steer: me.steer, spin: me.spin, ghost: ended ? 0 : me.ghost, brake: me.brake, score: Math.round(me.score), me: 1 };
      sc.at = me.s; sc.traffic(tr, t, me.s); sc.players([mine, ...L], dt, spinT, { me }); hud(t, [mine, ...L], dt); snd.engine(me.v, 1, me.brake ? .2 : 1);
      cam.d += (me.d * .86 - cam.d) * Math.min(1, dt * 7); cam.v += (me.v - cam.v) * Math.min(1, dt * 3); shake = Math.max(0, shake - dt * 2.4); const tall = wide < 1, back = (tall ? 9.5 : 7.2) + (cam.v - 40) * .035, k = shake * shake * .5;
      roadAt(me.s - back, cam.d, O); a.set(O.x + (Math.random() - .5) * k, O.y + (tall ? 4.1 : 3) + (Math.random() - .5) * k, O.z); roadAt(me.s + (tall ? 17 : 20), cam.d * .9 + me.d * .1, O); b.set(O.x, O.y + (tall ? .2 : .9), O.z); sc.look(a, b, (tall ? 72 : 60) + Math.max(0, cam.v - 40) * .35, me.steer * .018); sc.draw(me.s);
    } else if (phase === 'watch' && room) { // sitting out: follow one of the drivers, with their numbers on the HUD
      const t = T(), L = others(t);
      if (L.length) {
        let f = L.find(p => p.n === follow); if (!f) { f = [...L].sort((x, y) => y.score - x.score)[0]; follow = f.n; }
        const lab = tx('watchOf', { n: f.name }); if ($('wtitle').textContent !== lab) { $('wtitle').textContent = lab; $('wsub').textContent = tx('youNext') + ' · ' + tx('watchTap'); }
        sc.at = f.s; sc.traffic(tr, t, f.s); sc.players(L, dt, spinT, {}); hud(t, L, dt, f); snd.engine(0, 0);
        cam.d += (f.d * .86 - cam.d) * Math.min(1, dt * 7); cam.v += (f.v - cam.v) * Math.min(1, dt * 3); const tall = wide < 1, back = (tall ? 9.5 : 7.2) + (cam.v - 40) * .035;
        roadAt(f.s - back, cam.d, O); a.set(O.x, O.y + (tall ? 4.1 : 3), O.z); roadAt(f.s + (tall ? 17 : 20), cam.d * .9 + f.d * .1, O); b.set(O.x, O.y + (tall ? .2 : .9), O.z); sc.look(a, b, (tall ? 72 : 60) + Math.max(0, cam.v - 40) * .35, (f.steer || 0) * .018); sc.draw(f.s);
      } else { const g = grid(0), s0 = g.s + FLOW * Math.min(0, t); sc.at = s0; sc.traffic(tr, Math.max(0, t), s0); sc.players([], dt, spinT); roadAt(s0 - 9, 0, O); a.set(O.x, O.y + 4, O.z); roadAt(s0 + 17, 0, O); b.set(O.x, O.y, O.z); sc.look(a, b, 66); sc.draw(s0); }
    } else if (phase === 'room' && room) { // everyone's cars, parked on the grid
      const L = room.p.filter(p => p.on || p.n === my).map(p => { const g = grid(p.n); return { n: p.n, name: p.name, car: p.n === my ? car : p.car, color: COLORS[p.n], s: g.s, d: g.d, v: 0, vd: 0, steer: 0, spin: 0, ghost: 0, brake: 0 }; }), g = grid(Math.max(0, my)), y = spinT * .22, r = wide < 1 ? 9 : 7.5; sc.at = g.s; sc.traffic(null, 0, g.s); sc.players(L, dt, spinT, { tags: 1 }); snd.engine(0, 0);
      roadAt(g.s, g.d, O); a.set(O.x + Math.sin(O.h + .5 + Math.sin(y) * .7) * r, O.y + 2.6, O.z + Math.cos(O.h + .5 + Math.sin(y) * .7) * r); b.set(O.x, O.y + (wide < 1 ? -2.4 : .3), O.z); sc.look(a, b, wide < 1 ? 58 : 46); if (wide >= 1) { sc.cam.setViewOffset(sc.w, sc.h, -sc.w * .22, 0, sc.w, sc.h); sc.draw(g.s); sc.cam.clearViewOffset(); } else sc.draw(g.s);
    } else { cd += dt * 30; if (!tr) tr = new Traffic(7, 1); sc.at = cd; sc.traffic(tr, cd / 60, cd); sc.players([], dt, 0); snd.engine(0, 0); roadAt(cd, -3, O); a.set(O.x, O.y + 9, O.z); roadAt(cd + 40, 0, Q); b.set(Q.x, Q.y + 1, Q.z); sc.look(a, b, 60); sc.draw(cd); }
  }
  document.fonts.ready.then(() => requestAnimationFrame(frame)); if (cfg.auto) { $('name').value = $('name').value || cfg.auto; enter(''); }
  // in a party the phone joins straight away, as the name it has in the party
  if (party && code && $('name').value.trim()) enter(code);
  return { get me() { return me; }, get room() { return room; }, sc, hold, get t() { return T(); }, get tr() { return tr; }, get net() { return net; } };
}
