// The phone: join, pick a car, drive.
import { Scene, THREE } from './scene.js';
import { Mates, store, el, apiBase } from './net.js';
import { Solo, Tape, code as inCode, uncode, dailyOf, DT, LIVES, DAILY_SECS, trackOf, trackAt } from '../shared/solo.mjs';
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
  <div id="gline" hidden></div><div id="note" aria-live="polite"></div><div id="kmh"><b>0</b>km/h</div>
  <div id="left" class="pad"><svg viewBox="0 0 40 40"><path d="M25 8 12 20l13 12"/></svg></div><div id="right" class="pad"><svg viewBox="0 0 40 40"><path d="M15 8l13 12-13 12"/></svg></div>
</div>
<div id="big" hidden></div>
<div id="wbar" hidden><b id="wwho"></b><div class="row"><button id="wplay" class="sm" aria-label="${tx('pause')}">❚❚</button><input id="wslide" type="range" min="0" max="1000" value="0" aria-label="${tx('seek')}"><span id="wtime">0:00</span><button id="wspeed" class="sm">1×</button><button id="wclose" class="sm" aria-label="${tx('closeBtn')}">✕</button></div></div>
<section id="join" class="panel"><div class="in">
  <div class="top"><h1>${tx('title')}</h1><button id="langb" class="sm" lang="${lang === 'ar' ? 'en' : 'ar'}">${lang === 'ar' ? 'English' : 'العربية'}</button></div>
  <div id="modes"><button class="mode" id="mDaily"><b>${tx('dailyRun')}</b><span id="dInfo">${tx('dailyOff')}</span><small>${tx('dailyNote')}</small><em id="dBest"></em></button>
  <button class="mode" id="mEndless"><b>${tx('endless')}</b><small>${tx('endlessNote')}</small><em id="eBest"></em></button>
  <button class="mode" id="mMulti" aria-expanded="false" aria-controls="friends"><b>${tx('multiplayer')}</b><small>${tx('multiNote')}</small></button></div>
  <div id="friends" hidden><h2 class="fr">${tx('withFriends')}</h2>
  <form id="jf"><label for="name">${tx('yourName')}</label><input id="name" maxlength="12" autocomplete="nickname" enterkeyhint="done" spellcheck="false">
  <label for="code">${tx('roomNum')}</label><input id="code" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" placeholder="${tx('onTV')}">
  <p id="err" role="alert" hidden></p>
  <button class="go" id="jgo">${tx('joinRoom')}</button></form><button class="alt" id="make">${tx('makeRoom')}</button><a class="alt" id="astv" href="/traffic/tv.html">${tx('asTV')}</a></div>
</div></section>
<section id="room" class="panel" hidden><div class="in">
  <div class="head"><div><span>${tx('room')}</span><b id="rcode"></b></div><button id="snd" class="sm"></button></div>
  <div id="res" hidden><h2 id="rtitle"></h2><ol id="rlist"></ol></div>
  <h2>${tx('yourCar')}</h2><div id="cars" role="radiogroup" aria-label="${tx('yourCar')}"></div>
  <h2 id="ph"></h2><ul id="people"></ul>
  <div id="sets"><h2>${tx('roundH')}</h2><div class="pick" id="psecs"></div><div class="pick" id="plevel"></div><div class="step"><span id="btext"></span><button class="sm" id="bless" aria-label="${tx('fewerBots')}">−</button><button class="sm" id="bmore" aria-label="${tx('moreBots')}">+</button></div></div>
  <p id="tip"></p></div><div class="dock"><button class="go" id="start">${tx('start')}</button><p id="wait" hidden></p></div></section>
<section id="solo" class="panel" hidden><div class="in">
  <div class="head"><button id="sBack" class="sm">${tx('back')}</button><button id="snd2" class="sm"></button></div>
  <h1 id="sTitle"></h1><p id="sSub"></p>
  <div id="sDone" hidden><p id="sHead"></p><p id="sScore"></p><p id="sNote" aria-live="polite"></p><div class="acts2"><button class="sm" id="sShare" hidden>${tx('share')}</button><button class="sm" id="sWatch" hidden>${tx('watchMine')}</button></div></div>
  <div id="sSign" hidden><p>${tx('signIn')}</p><div id="gslot"></div><p id="sSignMsg" aria-live="polite"></p></div>
  <h2>${tx('yourCar')}</h2><div id="scars" role="radiogroup" aria-label="${tx('yourCar')}"></div>
  <h2>${tx('board')}</h2><div class="pick" id="sTabs"></div><div class="pick" id="sMany"><button id="sAll" hidden>${tx('watchAll')}</button><button id="sTop" hidden>${tx('raceTop')}</button></div><ol id="sBoard"></ol><p id="sMe"></p>
  <p id="sGhost" hidden><span id="sGhostT"></span> <button id="sGhostX" class="sm">✕</button></p>
</div><div class="dock"><button class="go" id="sGo">${tx('start')}</button></div></section>
<div id="watch" hidden><b id="wtitle"></b><span id="wsub"></span></div>
<div id="lost" hidden>${tx('lost')}</div>`;

export function start(makeNet, cfg = {}) {
  document.body.insertAdjacentHTML('afterbegin', HTML()); if (lang === 'ar') for (const id of ['join', 'room', 'solo', 'wwho']) document.getElementById(id).dir = 'rtl'; document.body.classList.add('play'); const $ = i => document.getElementById(i), show = (i, on) => { $(i).hidden = !on; };
  const fine = matchMedia('(pointer:fine)').matches, sc = new Scene($('view'), { q: fine && innerWidth > 900 ? 1 : 0, far: fine ? 760 : 560 });
  let net = null, room = null, me = null, my = -1, mates = new Mates(), tr = null, trKey = '', phase = 'join', soundOn = store.get('sound', true), up = false, sentAt = 0, ended = 0, shake = 0, kept = 0, lastCount = '';
  let car = store.get('car', 'dhib'); if (!CARS[car]) car = 'dhib'; let key = store.get('key', ''); if (!key) { key = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join(''); store.set('key', key); }
  let code = (new URLSearchParams(location.search).get('r') || '').replace(/\D/g, '').slice(0, 4); $('name').value = store.get('name', ''); $('code').value = code; if (code) $('jgo').textContent = tx('joinRoomN', { c: code });

  // ---- joining
  const fail = w => { $('err').textContent = { none: tx('noRoom'), full: tx('full'), busy: tx('busy'), elsewhere: tx('elsewhere'), name: tx('typeName'), code: tx('typeCode') }[w] || tx('cantJoin'); show('err', true); };
  function enter(c) {
    const name = $('name').value.trim(); if (!name) { fail('name'); $('name').focus(); return; } if (c !== '' && c.length !== 4) { fail('code'); $('code').focus(); return; } show('err', false); store.set('name', name); snd.wake(soundOn); code = c; let again = 0;
    sc.setLook(null); if (document.activeElement) document.activeElement.blur(); if (net) net.close(); $('jgo').disabled = $('make').disabled = true; net = makeNet(() => ({ t: 'hi', role: 'play', room: code, name, car, key, again }), m => { if (m.t === 'you') again = 1; hear(m); });
  }
  $('jf').onsubmit = e => { e.preventDefault(); enter($('code').value.replace(/\D/g, '')); }; $('make').onclick = () => enter('');
  function leave(w) { if (net) net.close(); net = null; phase = 'join'; room = me = null; show('room', false); show('hud', false); show('lost', false); show('join', true); $('jgo').disabled = $('make').disabled = false; if (w) fail(w); }
  const T = () => room && room.t0 ? (net.now() - room.t0) / 1000 : 0;

  function hear(m) {
    if (m.t === 'up') { up = true; show('lost', false); } else if (m.t === 'down') { up = false; show('lost', phase !== 'join'); if (phase === 'join') { $('err').textContent = tx('waitServer'); show('err', true); } }
    else if (m.t === 'no') leave(m.why); else if (m.t === 'bye') leave(m.why);
    else if (m.t === 'you') { my = m.n; kept = m.score; }
    else if (m.t === 'room') { const was = room && room.round; room = m; code = m.code; if (cfg.url !== 0) try { history.replaceState(null, '', '?r=' + code); } catch (e) { } show('err', false);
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
  const carList = box => box.append(...CAR_IDS.map(id => { const c = CARS[id], b = el('button', 'car'); b.dataset.id = id; b.setAttribute('role', 'radio'); const bar = (n, v) => { const r = el('span', 'bar'), i = el('i'), u = el('u'); u.style.width = v + '%'; i.append(u); r.append(el('em', '', n), i); return r; }; b.append(el('b', '', carName(c)), bar(tx('speed'), (c.top - 52) / 17 * 100), bar(tx('turning'), (c.turn - 5.4) / 5.4 * 100), el('small', '', carNote(id) || c.note)); b.onclick = () => { car = id; store.set('car', id); snd.tone([600], .03, .12); if (net) net.send({ t: 'me', car }); mark(); }; return b; })); carList($('cars')); carList($('scars'));
  const mark = () => { for (const b of [...$('cars').children, ...$('scars').children]) { const on = b.dataset.id === car; b.setAttribute('aria-checked', on); b.classList.toggle('on', on); } }; mark();
  const picks = (id, list, name) => $(id).append(...list.map(([v, n]) => { const b = el('button', '', n); b.dataset.v = v; b.onclick = () => net.send({ t: 'set', [name]: v }); return b; }));
  picks('psecs', SECS.map(s => [s, length(s)]), 'secs'); picks('plevel', LEVELS.map((l, i) => [i, tx('trafficX', { l: tx('traffic_' + i) })]), 'level'); $('bless').onclick = () => net.send({ t: 'set', bots: Math.max(0, room.opt.bots - 1) }); $('bmore').onclick = () => net.send({ t: 'set', bots: Math.min(5, room.opt.bots + 1) });
  $('start').onclick = () => { snd.wake(soundOn); net.send({ t: 'go' }); const d = document.documentElement; if (!fine && d.requestFullscreen && !cfg.noFull) d.requestFullscreen().catch(() => { }); };
  const sbtn = () => { $('snd').textContent = $('snd2').textContent = tx(soundOn ? 'soundOn' : 'soundOff'); };
  $('snd').onclick = $('snd2').onclick = () => { soundOn = !soundOn; store.set('sound', soundOn); snd.wake(soundOn); sbtn(); }; sbtn();
  function paint() {
    if (!room || phase === 'run' || phase === 'watch') return; const boss = room.host === my, o = room.opt; $('rcode').textContent = room.code; const p = who(my); if (p && p.car !== car) { car = p.car; mark(); }
    const ln = n => n === 1 ? tx('win1') : tx('winN', { n });
    show('res', !!room.res); if (room.res) { const i = room.res.findIndex(r => r.n === my); $('rtitle').textContent = i === 0 && room.res.length > 1 ? tx('youWon') : room.res.length ? tx('xWon', { n: room.res[0].name }) : tx('roundOver'); if (room.res.length === 1 && i === 0) $('rtitle').textContent = tx('yourScore'); $('rlist').replaceChildren(...room.res.map(r => { const l = el('li', r.n === my ? 'me' : ''), d = el('i'); d.style.background = COLORS[r.n]; l.append(d, el('b', '', r.name), el('small', '', r.best ? tx('bestCombo', { v: nf(r.best) }) : ''), el('span', '', nf(r.score))); return l; })); }
    $('ph').textContent = room.p.length === 1 ? tx('justYou') : tx('inRoom', { n: room.p.length }); $('people').replaceChildren(...room.p.map(q => { const l = el('li', q.on ? '' : 'off'), d = el('i'); d.style.background = COLORS[q.n]; l.append(d, el('b', '', q.name), el('small', '', [carName(CARS[q.car]), q.bot ? tx('computer') : q.on ? '' : tx('away'), q.wins ? ln(q.wins) : ''].filter(Boolean).join(lang === 'ar' ? '، ' : ', '))); return l; }));
    show('sets', boss); show('start', boss); show('wait', !boss); for (const [id, v] of [['psecs', o.secs], ['plevel', o.level]]) for (const b of $(id).children) { b.classList.toggle('on', +b.dataset.v === v); b.setAttribute('aria-pressed', +b.dataset.v === v); }
    $('btext').textContent = o.bots ? (o.bots > 1 ? tx('botsN', { n: o.bots }) : tx('bots1')) : tx('bots0'); $('start').textContent = room.res ? tx('nextRound') : tx('start'); const h = who(room.host); $('wait').textContent = tx('hostStarts', { h: h ? h.name : tx('theHost'), len: length(o.secs), lvl: tx('traffic_' + o.level) });
    $('tip').textContent = cfg.tip || (room.hubs ? tx('tvOn') : tx('tipTV', { url: location.host + '/traffic/tv.html?r=' + room.code }));
  }


  // ---- hands: hold a side to move over, both sides to brake
  const hold = new Map(), keys = new Set(); const sideOf = x => x < innerWidth / 2 ? 'l' : 'r', pads = () => { const v = new Set(hold.values()); $('left').classList.toggle('on', v.has('l') || keys.has('l')); $('right').classList.toggle('on', v.has('r') || keys.has('r')); $('hud').classList.toggle('braking', !!hands().brake); };
  const H = $('hud'); H.addEventListener('pointerdown', e => { e.preventDefault(); snd.wake(soundOn); if (phase === 'replay') { if (view && view.list.length > 1) { const d = sideOf(e.clientX) === 'r' ? 1 : -1; view.f = (view.f + d + view.list.length) % view.list.length; me = view.list[view.f].M; paintWho(); } return; } if (phase === 'watch') { const L = others(T()).sort((x, y) => x.n - y.n); if (L.length) { const i = L.findIndex(p => p.n === follow), d = sideOf(e.clientX) === 'r' ? 1 : -1; follow = L[((i < 0 ? 0 : i + d) + L.length) % L.length].n; } return; } hold.set(e.pointerId, sideOf(e.clientX)); pads(); }); H.addEventListener('pointermove', e => { if (hold.has(e.pointerId)) { hold.set(e.pointerId, sideOf(e.clientX)); pads(); } }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) addEventListener(n, e => { hold.delete(e.pointerId); pads(); });
  const KEY = { ArrowLeft: 'l', a: 'l', A: 'l', ArrowRight: 'r', d: 'r', D: 'r', ArrowDown: 'b', s: 'b', S: 'b', ' ': 'b' }; addEventListener('keydown', e => { const k = KEY[e.key]; if (k && (phase === 'run' || phase === 'solo')) { e.preventDefault(); keys.add(k); pads(); } }); addEventListener('keyup', e => { const k = KEY[e.key]; if (k) { keys.delete(k); pads(); } }); addEventListener('blur', () => { keys.clear(); hold.clear(); pads(); }); for (const n of ['touchmove', 'gesturestart', 'contextmenu', 'dblclick']) document.addEventListener(n, e => { if (phase === 'run') e.preventDefault(); }, { passive: false });
  function hands() { const v = new Set([...hold.values(), ...keys]); let s = (v.has('l') ? 1 : 0) - (v.has('r') ? 1 : 0), b = v.has('b') || v.has('l') && v.has('r'); for (const g of navigator.getGamepads ? navigator.getGamepads() : []) if (g) { const x = Math.abs(g.axes[0]) > .15 ? g.axes[0] : (g.buttons[15] && g.buttons[15].pressed ? 1 : 0) - (g.buttons[14] && g.buttons[14].pressed ? 1 : 0); if (x) s = -x; if (g.buttons[6] && g.buttons[6].value > .3 || g.buttons[1] && g.buttons[1].pressed) b = true; } return { steer: s, brake: b }; }

  // ---- words on the screen
  let noteT = 0; function say(t, c = '') { const n = $('note'); n.className = ''; void n.offsetWidth; n.className = 'pop ' + c; n.textContent = t; noteT = 1.3; }
  function events(t) { for (const [k, v] of me.ev) {
    if (k === 'close') { say(tx('close', { v })); snd.whoosh(0); } else if (k === 'hair') { say(tx('hair', { v }), 'hot'); snd.whoosh(1); buzz(12); } else if (k === 'thread') { say(tx('thread', { v }), 'hot'); snd.whoosh(1); snd.tone([660, 990], .08, .2); buzz(20); }
    else if (k === 'bank') { say(tx('banked', { v: nf(v) }), 'gold'); snd.tone([523, 784], .12, .25); } else if (k === 'scrape') { say(tx('scrape'), 'dim'); snd.scrape(); buzz(30); shake = .35; } else if (k === 'crash') { say(v ? tx('crashLost', { v: nf(v) }) : tx('crash'), 'bad'); snd.crash(); buzz(120); shake = 1; }
    if (k !== 'close' && k !== 'scrape' && net && phase === 'run') net.send({ t: 'ev', k, v }); } me.ev.length = 0; }
  const buzz = n => { try { navigator.vibrate && navigator.vibrate(n); } catch (e) { } };
  const mini = $('mini').getContext('2d'); let miniT = 0, box = null; function map(list) { const c = mini, W = 220; if (!box) { const a = Math.min(...ROAD.x), b = Math.max(...ROAD.x), p = Math.min(...ROAD.z), q = Math.max(...ROAD.z), k = 180 / Math.max(b - a, q - p); box = (x, z) => [W / 2 - (x - (a + b) / 2) * k, W / 2 - (z - (p + q) / 2) * k]; }
    c.clearRect(0, 0, W, W); c.beginPath(); for (let i = 0; i < ROAD.N; i += 20) c.lineTo(...box(ROAD.x[i], ROAD.z[i])); c.closePath(); c.lineWidth = 15; c.strokeStyle = '#15130fb0'; c.stroke(); c.lineWidth = 5; c.strokeStyle = '#fff'; c.stroke(); const o = {}; for (const p of list) { roadAt(p.s, 0, o); c.beginPath(); c.arc(...box(o.x, o.z), p.me ? 13 : 9, 0, 7); c.fillStyle = p.color; c.fill(); c.lineWidth = 4; c.strokeStyle = p.me ? '#fff' : '#15130f'; c.stroke(); } }
  function hud(t, list, dt, M = me) { // M: whose numbers are shown (you, or the driver you're watching)
    const SV = phase === 'replay' ? view : phase === 'solo' ? solo : null, secs = SV ? (SV.mode === 'daily' ? DAILY_SECS : 0) : room.opt.secs, left = Math.max(0, secs - Math.max(0, t)), q = secs ? Math.ceil(left) : 1, lv = SV && !secs ? Math.max(0, LIVES - (M.crashes || 0)) : 0; $('clock').textContent = secs ? Math.floor(q / 60) + ':' + String(q % 60).padStart(2, '0') : '♥'.repeat(lv) + '♡'.repeat(LIVES - lv); $('clock').classList.toggle('low', q <= 10); $('score').textContent = nf(M.score); $('kmh').firstChild.textContent = Math.round(M.v * 3.6);
    show('combo', M.pend > 1); if (M.pend > 1) { $('cm').textContent = 'x' + (M.mult.toFixed(1).replace('.0', '')); $('cp').textContent = nf(M.pend); $('cb').style.width = Math.min(100, (M.hold || 0) / 3.5 * 100) + '%'; $('combo').classList.toggle('with', M.convoy > 0); }
    if ((noteT -= dt) < 0 && $('note').textContent) $('note').textContent = ''; const n = t < 0 ? String(Math.ceil(-t)) : t < .8 ? tx('go') : q <= 0 ? tx('time') : ''; if (n !== lastCount) { lastCount = n; show('big', !!n); $('big').textContent = n; $('big').classList.toggle('word', n.length > 2); if (n) snd.tone([n === tx('go') ? 880 : n === tx('time') ? 392 : 440], .12, .3); }
    if ((miniT -= dt) < 0) { miniT = .2; map(list); const L = list.map(p => ({ ...p })).sort((a, b) => b.score - a.score); $('board').replaceChildren(...L.map(p => { const l = el('li', p.me ? 'me' : ''), d = el('i'), g = Math.round(p.s - M.s); d.style.background = p.color; l.append(d, el('b', '', p.name), el('span', '', nf(p.score)), el('small', '', p.me || !me ? '' : Math.abs(g) < 8 ? tx('beside') : tx(g > 0 ? 'ahead' : 'back', { m: Math.abs(g) }))); return l; })); }
  }

  // ---- alone: the Daily Run and Endless. Fixed steps, every input written down, so the server can drive it again.
  let solo = null, soloMode = 'daily', today = null, tape = null, acc = 0, soloT = 0, boardTab = 'day', boardReq = 0;
  const API = apiBase(), ac = () => { try { return { uid: localStorage.getItem('hr-uid') || '', token: localStorage.getItem('hr-token') || '', signed: !!localStorage.getItem('hr-acct') }; } catch (e) { return { uid: '', token: '', signed: false }; } };
  const getJ = async u => { const r = await fetch(API + u); if (!r.ok) throw new Error(r.status); return r.json(); };
  const bestKey = () => soloMode === 'daily' ? 'best.d2.' + (today ? today.key : '') : 'best.e';
  async function loadDay() { try { today = await getJ('/api/traffic/day'); } catch (e) { today = null; setTimeout(loadDay, 8000); } paintModes(); if (today) flushUnsent(); }
  function paintModes() {
    $('dInfo').textContent = today ? tx('todayIs', { p: tx('look_' + today.look), x: tx('twist_' + today.twist) }) : tx('dailyOff'); $('mDaily').disabled = !today;
    const d = today && store.get('best.d2.' + today.key, 0), e = store.get('best.e', 0); $('dBest').textContent = d ? tx('yourBest', { v: nf(d) }) : ''; $('eBest').textContent = e ? tx('yourBest', { v: nf(e) }) : '';
  }
  function openSolo(m, back) {
    if (m !== soloMode && !back) { ghosts = []; paintGhosts(); } soloMode = m; boardTab = m === 'daily' ? 'day' : 'week'; phase = 'menu'; me = null; solo = null; document.body.classList.add('solo');
    if (m === 'daily' && today) { const d = dailyOf(today.dn); sc.setLook(d.look); tr = new Solo({ mode: 'daily', day: d, car }).tr; } else { sc.setLook(null); tr = new Solo({ mode: 'endless', seed: 7, car }).tr; }
    $('sTitle').textContent = tx(m === 'daily' ? 'dailyRun' : 'endless'); $('sSub').textContent = m === 'daily' ? (today ? tx('todayIs', { p: tx('look_' + today.look), x: tx('twist_' + today.twist) }) + ' · ' : '') + tx('dailyNote') : tx('endlessNote');
    $('sTabs').replaceChildren(...(m === 'daily' ? ['day', 'yday'] : ['week', 'all']).map(b => { const x = el('button', '', tx('tab_' + b)); x.dataset.v = b; x.onclick = () => { boardTab = b; loadBoard(); }; return x; }));
    if (!back) { $('sGo').textContent = tx('start'); show('sDone', false); show('sWatch', false); show('sShare', false); } paintSign(); show('join', false); show('room', false); show('hud', false); show('solo', true); $('solo').querySelector('.in').scrollTop = 0; mark(); loadBoard();
  }
  async function loadBoard() {
    for (const b of $('sTabs').children) { const on = b.dataset.v === boardTab; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }
    const n = ++boardReq, a = ac(); $('sBoard').replaceChildren(el('li', 'note', tx('boardLoading'))); $('sMe').textContent = '';
    let j; try { j = await getJ('/api/traffic/board?b=' + boardTab + '&me=' + encodeURIComponent(a.uid)); } catch (e) { if (n === boardReq) $('sBoard').replaceChildren(el('li', 'note', tx('boardOff'))); return; }
    if (n !== boardReq) return;
    const b0 = boardTab, rowOf = r => { const l = el('li', r.id === a.uid ? 'me' : ''), d = el('i'), top = el('button', 'rowb'); d.style.background = r.c; top.append(el('span', 'rk', String(r.rank)), d, el('b', '', r.n), el('span', 'sc', nf(r.s))); top.setAttribute('aria-expanded', 'false');
      const acts = el('div', 'acts'); acts.hidden = true; const w = el('button', 'sm', tx('watch')); w.onclick = () => watchRun(b0, r.id); acts.append(w);
      if (b0 === 'day') { const g = el('button', 'sm', tx(ghosts.some(x => x.id === r.id) ? 'dropGhost' : 'addGhost')); g.onclick = async () => { g.disabled = true; await toggleGhost(r.id); g.disabled = false; g.textContent = tx(ghosts.some(x => x.id === r.id) ? 'dropGhost' : 'addGhost'); }; acts.append(g); }
      top.onclick = () => { const open = acts.hidden; for (const x of $('sBoard').querySelectorAll('.acts')) x.hidden = true; for (const x of $('sBoard').querySelectorAll('.rowb')) x.setAttribute('aria-expanded', 'false'); acts.hidden = !open; top.setAttribute('aria-expanded', String(open)); };
      l.append(top, acts); return l; };
    $('sBoard').replaceChildren(...(j.rows.length ? j.rows.slice(0, 10).map(rowOf) : [el('li', 'note', tx('noRuns'))]));
    show('sAll', (b0 === 'day' || b0 === 'yday') && j.rows.length > 1); show('sTop', b0 === 'day' && j.rows.length > 0); allIds = j.rows.slice(0, 10).map(r => r.id);
    $('sMe').textContent = j.me && j.me.rank > 10 ? tx('youRank', { r: j.me.rank, v: nf(j.me.s) }) : '';
  }
  function soloGo() {
    snd.wake(soundOn); const seed = 1 + Math.floor(Math.random() * 2147483000);
    if (soloMode === 'daily' && !today) return;
    const sd = seed; solo = soloMode === 'daily' ? new Solo({ mode: 'daily', day: dailyOf(today.dn), car }) : new Solo({ mode: 'endless', seed: sd, car }); solo.seed = sd; solo.dn = today ? today.dn : 0;
    tr = solo.tr; me = solo.me; tape = new Tape(); acc = 0; soloT = -3; phase = 'solo'; lastCount = ''; last = 0; shake = 0;
    show('solo', false); show('hud', true); show('gline', ghosts.length > 0); $('note').textContent = ''; hold.clear(); pads(); awake(); if (soloMode === 'daily') sc.setLook(dailyOf(today.dn).look); else sc.setLook(null);
    const d = document.documentElement; if (!fine && d.requestFullscreen && !cfg.noFull) d.requestFullscreen().catch(() => { });
  }
  // the countdown, then fixed steps for the time that passed (a hidden tab pauses the run)
  function soloStep(dt) {
    if (soloT < 0) { soloT = Math.min(0, soloT + dt); if (soloT === 0) acc = 0; return soloT; }
    if (!solo.over) { acc = Math.min(acc + dt, .25); while (acc >= DT && !solo.over) { acc -= DT; const k = inCode(hands()); tape.add(k); solo.step(uncode(k)); } events(solo.t); if (solo.over) soloEnd(); }
    return solo.t;
  }
  async function soloEnd() {
    const run = solo, score = Math.round(run.me.score), crashed = run.mode === 'endless' && (run.me.crashes || 0) >= LIVES, k = bestKey(), was = store.get(k, 0);
    if (score > was) store.set(k, score);
    snd.tone([crashed ? 330 : 523, crashed ? 247 : 659], .15, .3); say(crashed ? tx('crashedOut') : tx('timeUp'), crashed ? 'bad' : 'gold');
    setTimeout(() => { if (solo !== run) return; phase = 'done'; me = null; show('gline', false); show('hud', false); show('solo', true); show('sDone', true); $('solo').querySelector('.in').scrollTop = 0;
      $('sHead').textContent = crashed ? tx('crashedOut') : tx('yourScore'); $('sScore').textContent = nf(score); $('sGo').textContent = tx('playAgain'); paintModes(); }, 1400);
    $('sNote').textContent = score > was && was ? tx('newBest') : '';
    const body = { mode: run.mode, dn: run.dn, seed: run.seed, car: run.car, ins: tape.a, score, n: store.get('name', '') }; lastBody = body; keepUnsent(body); show('sWatch', true); show('sShare', true); shareInfo = { mode: run.mode, score, t: run.t, rank: 0, b: '' };
    if (!ac().signed || !ac().uid) { paintSign(); return; }
    sendRun(body, run);
  }
  // Every finished run is kept on this device (the best per mode; the Daily Run only for its day) until the server has
  // it, so a guest who signs in later, here or on another Rush Games page, still gets its points and replay.
  let lastBody = null, shareInfo = null;
  // share the score: the phone's share sheet, or copied where there is none
  async function shareScore() {
    const I = shareInfo; if (!I) return; const url = location.origin + '/traffic/', rank = I.rank ? tx('shareRank', { r: I.rank, b: tx('tab_' + I.b) }) : '';
    const text = I.mode === 'daily' ? tx('shareDaily', { p: today ? tx('look_' + today.look) : '', x: today ? tx('twist_' + today.twist) : '', v: nf(I.score), rank })
      : tx('shareEndless', { v: nf(I.score), t: Math.floor(I.t / 60) + ':' + String(Math.floor(I.t % 60)).padStart(2, '0'), rank });
    try { if (navigator.share) { await navigator.share({ text: text + '\n' + url }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(text + '\n' + url); $('sShare').textContent = tx('copied'); setTimeout(() => { $('sShare').textContent = tx('share'); }, 2000); } catch (e) { }
  }
  const unsent = () => { try { const u = JSON.parse(localStorage.getItem('trs-unsent') || '{}'); return u && typeof u === 'object' ? u : {}; } catch (e) { return {}; } };
  const putUnsent = u => { try { localStorage.setItem('trs-unsent', JSON.stringify(u)); } catch (e) { } };
  function keepUnsent(b) { const u = unsent(), o = u[b.mode]; if (!o || (b.mode === 'daily' && o.dn !== b.dn) || b.score > o.score) { u[b.mode] = b; putUnsent(u); } }
  function dropUnsent(b) { const u = unsent(), o = u[b.mode]; if (o && o.score === b.score && o.dn === b.dn && o.seed === b.seed) { delete u[b.mode]; putUnsent(u); } }
  // one run to the server -> its answer, or null when it couldn't be reached (the run stays kept)
  async function postRun(b) {
    const a = ac(); let r, j;
    try { r = await fetch(API + '/api/traffic/run', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ uid: a.uid, token: a.token, ...b }) }); j = await r.json(); } catch (e) { return null; }
    if (j && j.saved) dropUnsent(b); else if (j && j.why === 'signin') { try { localStorage.removeItem('hr-acct'); } catch (e) { } }
    else if (r.status === 400) dropUnsent(b); // a closed day or a run that can't be checked won't ever count
    return j;
  }
  async function sendRun(b, run) {
    $('sNote').textContent = tx('saving');
    const j = await postRun(b); if (solo !== run) return;
    if (!j) { $('sNote').textContent = tx('notSaved'); return; }
    if (!j.saved) { if (j.why === 'signin') { paintSign(); $('sNote').textContent = ''; } else $('sNote').textContent = tx('notSaved'); return; }
    show('sSign', false);
    const B = j.boards, first = run.mode === 'daily' ? ['day', B.day] : ['week', B.week]; if (shareInfo && shareInfo.score === j.score) { shareInfo.rank = first[1].rank; shareInfo.b = first[0]; }
    $('sNote').textContent = (j.score > (first[1].was || 0) && first[1].was ? tx('newBest') + ' ' : '') + tx('rankIs', { r: first[1].rank, b: tx('tab_' + first[0]) }) + (B.all ? ' · ' + tx('rankIs', { r: B.all.rank, b: tx('tab_all') }) : '');
    boardTab = first[0]; loadBoard();
  }
  // signed in now (here, or earlier on another page): send what this device kept
  async function flushUnsent() {
    if (!ac().signed || !ac().uid) return; const u = unsent(), cur = solo && phase === 'done' ? solo : null;
    for (const k of ['daily', 'endless']) { const b = u[k]; if (!b) continue; if (k === 'daily' && today && b.dn !== today.dn) { dropUnsent(b); continue; }
      const same = cur && lastBody && b.mode === lastBody.mode && b.score === lastBody.score && b.dn === lastBody.dn && b.seed === lastBody.seed;
      if (same) await sendRun(b, cur); else await postRun(b); }
    if (phase === 'menu' || phase === 'done') loadBoard();
  }
  // ---- signing in with Google right here: the same account as the other Rush Games pages. Google's script is only
  // fetched once the player taps our button, so opening the page tells Google nothing.
  let authCfg = null, gsiP = null, gsiDrawn = false;
  const rnd = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => b.toString(16).padStart(2, '0')).join('');
  function ids() {
    let uid = '', token = ''; try { uid = localStorage.getItem('hr-uid') || ''; token = localStorage.getItem('hr-token') || ''; if (!uid) localStorage.setItem('hr-uid', uid = 'p_' + rnd(10)); if (!token) localStorage.setItem('hr-token', token = rnd(24)); } catch (e) { }
    return { uid, token };
  }
  async function paintSign() {
    const on = !ac().signed; show('sSign', on); if (!on) return;
    if (!authCfg) { try { authCfg = await getJ('/api/auth/config?uid=' + encodeURIComponent(ac().uid)); } catch (e) { authCfg = { google: null }; } }
    if (!authCfg.google) { $('gslot').replaceChildren(el('p', 'note', tx('signInHome'))); return; }
    if (gsiDrawn) return; const b = el('button', 'gbtn'), g = el('span', 'g', 'G'); b.append(g, el('span', '', tx('gBtn'))); b.onclick = drawGsi; $('gslot').replaceChildren(b);
  }
  function loadGsi() {
    return gsiP || (gsiP = new Promise((res, rej) => {
      const sc2 = document.createElement('script'); sc2.src = 'https://accounts.google.com/gsi/client'; sc2.async = true;
      sc2.onload = () => { try { window.google.accounts.id.initialize({ client_id: authCfg.google, callback: r => onCred(r, false) }); res(); } catch (e) { rej(e); } };
      sc2.onerror = () => { gsiP = null; rej(new Error('gsi')); }; document.head.appendChild(sc2);
    }));
  }
  async function drawGsi() {
    const slot = $('gslot'); slot.replaceChildren(el('p', 'note', tx('boardLoading')));
    try { await loadGsi(); } catch (e) { $('sSignMsg').textContent = tx('signFail'); gsiDrawn = false; paintSign(); return; }
    slot.textContent = ''; gsiDrawn = true; window.google.accounts.id.renderButton(slot, { type: 'standard', theme: 'filled_black', size: 'large', text: 'signin_with', shape: 'pill', width: Math.min(360, Math.max(200, slot.clientWidth || 300)), locale: lang });
  }
  async function onCred(resp, confirm) {
    $('sSignMsg').textContent = ''; const me0 = ids();
    let r, j = null; try { r = await fetch(API + '/api/auth/google', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ credential: resp.credential, uid: me0.uid, token: me0.token, confirm: !!confirm }) }); j = await r.json(); } catch (e) { $('sSignMsg').textContent = tx('signFail'); return; }
    if (r.status === 409 && j && j.need === 'switch') { const b = el('button', 'sm', tx('switchOk')); b.onclick = () => onCred(resp, true); $('sSignMsg').replaceChildren(el('span', '', tx('switchQ') + ' '), b); return; }
    if (!r.ok) { $('sSignMsg').textContent = r.status === 409 ? tx('signTaken') : tx('signFail'); return; }
    try { localStorage.setItem('hr-acct', JSON.stringify({ email: j.email || '' })); if (j.uid && j.uid !== me0.uid) { localStorage.setItem('hr-uid', j.uid); localStorage.setItem('hr-token', j.token); } } catch (e) { }
    show('sSign', false); authCfg = null; gsiDrawn = false;
    flushUnsent();
  }

  // ---- replays: watch a player's best run (play, pause, a slider, 2×) or race it as a ghost
  let view = null, ghosts = [], dragging = false, allIds = [];
  const runOf = r => r.mode === 'daily' ? { mode: 'daily', day: dailyOf(r.dn), car: r.car } : { mode: 'endless', seed: r.seed, car: r.car };
  async function fetchReplay(b, id) { const r = await getJ('/api/traffic/replay?b=' + b + '&id=' + encodeURIComponent(id)); return { r, T: trackOf(runOf(r), r.ins) }; }
  const clockOf = x => { const q = Math.floor(x); return Math.floor(q / 60) + ':' + String(q % 60).padStart(2, '0'); };
  async function watchRun(b, ids, mine) {
    ids = [].concat(ids); const got = mine ? [mine] : (await Promise.all(ids.map(id => fetchReplay(b, id).then(x => ({ ...x, id }), () => null)))).filter(Boolean);
    if (!got.length) { $('sNote').textContent = tx('noReplay'); show('sDone', true); return; }
    const r0 = got[0].r, list = got.map(({ r, T: tk, id }) => ({ T: tk, id, car: r.car, name: r.n, c: r.c, s: r.s, M: { id: r.car, hold: 0, convoy: 0, ev: [] } }));
    view = { list, f: 0, T: { t: Math.max(...list.map(x => x.T.t)) }, mode: r0.mode, t: 0, play: true, speed: 1 };
    sc.setLook(r0.mode === 'daily' ? dailyOf(r0.dn).look : null); tr = got[0].T.tr; phase = 'replay'; solo = null; lastCount = ''; shake = 0;
    replayStep(0); paintWho(); show('solo', false); show('hud', true); show('wbar', true); document.body.classList.add('replaying'); paintBar();
  }
  const paintWho = () => { const x = view.list[view.f]; $('wwho').textContent = view.list.length > 1 ? tx('watchingAll', { n: view.list.length, who: x.name, v: nf(x.s) }) : x.id === 'mine' ? tx('yourRun', { v: nf(x.s) }) : tx('replayOf', { n: x.name, v: nf(x.s) }); };
  // the other runs being watched, drawn beside the one the camera follows
  const replayCars = () => view.list.map((x, i) => i === view.f ? null : { n: 'rp:' + x.id + x.car, name: x.name, car: x.car, color: x.c, s: x.M.s, d: x.M.d, v: x.M.v, vd: x.M.vd, steer: x.M.steer, spin: x.M.spin, ghost: x.M.ghost, brake: x.M.brake, score: Math.round(x.M.score || 0) }).filter(Boolean);
  // move the replay on by dt (when playing) and put the car where the run had it
  function replayStep(dt) {
    const V = view, was = V.t; if (V.play && !dragging) { V.t = Math.min(V.T.t, V.t + dt * V.speed); if (V.t >= V.T.t) { V.play = false; paintBar(); } }
    for (const x of V.list) trackAt(x.T, V.t, x.M); const F = V.list[V.f]; me = F.M; me.ev.length = 0;
    if (V.t > was && V.t - was < .5) for (const e of F.T.ev) if (e[0] > was && e[0] <= V.t) me.ev.push([e[1], e[2]]);
    if (!dragging && (V.n = (V.n || 0) + 1) % 6 === 0) { $('wslide').value = Math.round(V.t / V.T.t * 1000); $('wtime').textContent = clockOf(V.t) + ' / ' + clockOf(V.T.t); }
    events(V.t); return V.t;
  }
  function paintBar() { if (!view) return; $('wplay').textContent = view.play ? '❚❚' : '▶'; $('wplay').setAttribute('aria-label', tx(view.play ? 'pause' : 'play')); $('wspeed').textContent = view.speed + '×'; $('wtime').textContent = clockOf(view.t) + ' / ' + clockOf(view.T.t); }
  $('wplay').onclick = () => { if (!view) return; if (!view.play && view.t >= view.T.t) view.t = 0; view.play = !view.play; snd.wake(soundOn); paintBar(); };
  $('wspeed').onclick = () => { if (!view) return; view.speed = view.speed === 1 ? 2 : view.speed === 2 ? .5 : 1; paintBar(); };
  const seek = () => { if (view) { view.t = +$('wslide').value / 1000 * view.T.t; $('wtime').textContent = clockOf(view.t) + ' / ' + clockOf(view.T.t); } };
  $('wslide').addEventListener('input', () => { dragging = true; seek(); }); $('wslide').addEventListener('change', () => { seek(); dragging = false; });
  for (const id of ['wbar']) for (const ev of ['pointerdown', 'pointermove']) $(id).addEventListener(ev, e => e.stopPropagation());
  $('wclose').onclick = () => { const V = view; view = null; me = null; show('wbar', false); show('hud', false); document.body.classList.remove('replaying'); openSolo(soloMode, true); if (V && V.done) show('sDone', true); };
  // racing ghosts (today's Daily Run): their cars drive their runs beside yours and can't touch you
  async function toggleGhost(id) {
    const i = ghosts.findIndex(x => x.id === id); if (i >= 0) { ghosts.splice(i, 1); paintGhosts(); return; }
    if (ghosts.length >= 10) return; let got; try { got = await fetchReplay('day', id); } catch (e) { return; }
    const { r, T: tk } = got; if (!ghosts.some(x => x.id === id)) ghosts.push({ T: tk, name: r.n, c: r.c, car: r.car, s: r.s, id, M: {} }); paintGhosts();
  }
  function paintGhosts() { show('sGhost', ghosts.length > 0); $('sGhostT').textContent = ghosts.length === 1 ? tx('racing', { n: ghosts[0].name, v: nf(ghosts[0].s) }) : tx('racingN', { n: ghosts.length, names: ghosts.map(x => x.name).join(', ') }); }
  async function raceTop() { $('sTop').disabled = true; const ids = allIds.slice(0, 5); for (const id of ids) if (!ghosts.some(x => x.id === id)) await toggleGhost(id); $('sTop').disabled = false; if (ghosts.length) soloGo(); }
  function ghostCars(t) {
    let ahead = 0; const my = me ? me.score : 0, L = ghosts.map(g => { const o = trackAt(g.T, Math.max(0, t), g.M); if (my > o.score) ahead++; return { n: 'gh:' + g.id + g.car, name: g.name, car: g.car, color: g.c, s: o.s, d: o.d, v: o.v, vd: o.vd, steer: o.steer, spin: o.spin, ghost: 0, brake: o.brake, see: 1, score: Math.round(o.score) }; });
    $('gline').textContent = L.length === 1 ? tx('ghostIs', { n: L[0].name, v: nf(L[0].score) }) : tx('aheadOf', { n: ahead, of: L.length }); return L;
  }
  $('sAll').onclick = () => watchRun(boardTab, allIds); $('sShare').onclick = shareScore;
  $('sWatch').onclick = () => { const b = lastBody; if (!b) return; const r = { ...b, s: b.score, n: tx('you'), c: COLORS[0] }; watchRun('', [], { r, T: trackOf(runOf(r), b.ins), id: 'mine' }); }; $('sTop').onclick = raceTop;
  $('sGhostX').onclick = () => { ghosts = []; paintGhosts(); loadBoard(); };
  // rooms with friends sit behind Multiplayer (open straight away when the link has a room code)
  const friends = on => { show('friends', on); $('mMulti').setAttribute('aria-expanded', String(on)); $('mMulti').classList.toggle('on', on); };
  $('mMulti').onclick = () => { const on = $('friends').hidden; friends(on); if (on) $('friends').scrollIntoView({ behavior: 'smooth', block: 'start' }); }; if (code) friends(true);
  // the language: saved for every Rush Games page, then the page starts again in it
  $('langb').onclick = () => { try { localStorage.setItem('hr-lang', lang === 'ar' ? 'en' : 'ar'); } catch (e) { } const u = new URL(location.href); u.searchParams.delete('lang'); location.replace(u.toString()); };
  $('mDaily').onclick = () => openSolo('daily'); $('mEndless').onclick = () => openSolo('endless'); $('sGo').onclick = soloGo;
  $('sBack').onclick = () => { solo = null; me = null; ghosts = []; paintGhosts(); phase = 'join'; document.body.classList.remove('solo'); show('solo', false); show('join', true); paintModes(); };
  loadDay();

  // ---- every frame
  const a = new THREE.Vector3(), b = new THREE.Vector3(), O = {}, Q = {}; let last = 0, spinT = 0, cd = 0, slow = 0, warm = 0; const cam = { d: 0, v: 25 };
  function others(t) { const L = []; if (room) for (const p of room.p) { if (p.n === my) continue; const q = mates.at(p.n, t); if (q && q.late < 4) L.push({ ...q, name: p.name, car: p.car, color: COLORS[p.n] }); } return L; }
  function frame(now) {
    requestAnimationFrame(frame); if (document.hidden) return; const dt = Math.min(.1, (now - (last || now)) / 1000); last = now; spinT += dt; sc.size(); const wide = sc.cam.aspect;
    if (dt && ++warm > 60) { slow += (dt - slow) * .03; if (slow > .027 && sc.ratio > .75) { sc.ratio = Math.max(.75, sc.ratio - .25); slow = .016; warm = 0; } }
    if (phase === 'solo' && solo || phase === 'replay' && view || phase === 'run' && me && room) {
      const S1 = phase !== 'run', t = phase === 'replay' ? replayStep(dt) : S1 ? soloStep(dt) : T(), end = S1 ? 1e9 : room.opt.secs, L = phase === 'solo' && ghosts.length ? ghostCars(t) : phase === 'replay' ? replayCars() : S1 ? [] : others(t);
      if (S1) { } else if (t < 0) { me.s = grid(my).s + FLOW * t; me.v = FLOW; me.steer = 0; } else if (t <= end) { // lost time (a call, a stutter) is skipped, not replayed
        const inp = hands(), front = Math.max(0, ...L.map(p => p.s - me.s)), near = L.filter(p => Math.abs(p.s - me.s) < 30).map(p => [p.s - me.s, p.d]), n = Math.max(1, Math.ceil(dt * 90)); for (let i = 1; i <= n; i++) me.step(dt / n, inp, t - dt + dt * i / n, tr, front, near); events(t);
      } else { if (!ended) { ended = 1; me.bank(); events(t); sentAt = 0; } me.v = Math.max(FLOW, me.v - 14 * dt); me.s += me.v * dt; me.d += (Math.max(-9, Math.min(9, me.d)) - me.d) * dt; me.ghost = 1; me.steer = me.vd = 0; }
      if (!S1 && now - sentAt > 80) { sentAt = now; const r = v => Math.round(v * 100) / 100; net.send({ t: 'st', a: [Math.round(Math.min(t, end) * 1000), r(me.s), r(me.d), r(me.v), r(me.vd), r(me.steer), Math.round(me.score), Math.round(me.pend), r(me.mult), (me.ghost > 0 && !ended ? 1 : 0) | (me.spin > 0 ? 2 : 0) | me.brake * 4] }); }
      const mine = { n: phase === 'replay' ? 'rp:' + view.list[view.f].id + me.id : S1 ? 0 : my, name: S1 ? '' : who(my) ? who(my).name : '', car: me.id, color: phase === 'replay' ? view.list[view.f].c : COLORS[S1 ? 0 : my], s: me.s, d: me.d, v: me.v, vd: me.vd, steer: me.steer, spin: me.spin, ghost: ended ? 0 : me.ghost, brake: me.brake, score: Math.round(me.score), me: 1 };
      sc.at = me.s; sc.traffic(tr, Math.max(t, S1 ? 0 : t), me.s); sc.players([mine, ...L], dt, spinT, { me, noTags: S1 && !L.length }); hud(t, [mine, ...L], dt); snd.engine(me.v, phase === 'replay' && !view.play ? 0 : 1, me.brake ? .2 : 1);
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

  return { get me() { return me; }, get room() { return room; }, sc, hold, get t() { return T(); }, get tr() { return tr; }, get net() { return net; } };
}
