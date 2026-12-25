import { start } from './hub.js'; import { Net } from './net.js';
const Q = new URLSearchParams(location.search), room = (Q.get('r') || '').replace(/\D/g, '').slice(0, 4);
start((h, on) => new Net(h, on), { room, loadHeli: () => window.ZahmaHeli ? Promise.resolve(window.ZahmaHeli) : new Promise((ok, no) => { const s = document.createElement('script'); s.src = '/traffic/heli.js'; s.onload = () => ok(window.ZahmaHeli); s.onerror = no; document.head.appendChild(s); }) });
