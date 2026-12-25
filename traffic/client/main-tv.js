import { start } from './hub.js'; import { Net } from './net.js';
const Q = new URLSearchParams(location.search), room = (Q.get('r') || '').replace(/[^A-Za-z]/g, '').slice(0, 4).toUpperCase();
start((h, on) => new Net(h, on), { room, party: Q.get('embed') === '1', loadHeli: () => window.ZahmaHeli ? Promise.resolve(window.ZahmaHeli) : new Promise((ok, no) => { const s = document.createElement('script'); s.src = '/traffic/heli.js'; s.onload = () => ok(window.ZahmaHeli); s.onerror = no; document.head.appendChild(s); }) });
