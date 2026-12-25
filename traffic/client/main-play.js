import { start } from './play.js'; import { Net } from './net.js'; import { isTV } from './hub.js';
// a TV that opens the phone page gets the big-screen page instead
if (isTV() && !/[?&](phone|embed)/.test(location.search)) location.replace('/traffic/tv.html' + location.search); else start((h, on) => new Net(h, on));
