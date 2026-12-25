// Builds Traffic Rush's pages into site/traffic/ (they're published with the rest of the site; the game server runs
// the races from traffic/shared/). Run from this folder: npm install, then npm run build.
//   /traffic/          the phone (in a party it's opened inside the party page with ?embed=1)
//   /traffic/tv.html   the big screen
import { build } from 'esbuild'; import fs from 'node:fs'; import path from 'node:path';
const OUT = path.join(import.meta.dirname, '..', 'site', 'traffic');
const one = (entry, out, target) => build({ entryPoints: [entry], outfile: path.join(OUT, out), bundle: true, minify: true, format: 'iife', charset: 'utf8', target, logLevel: 'warning', legalComments: 'none' });
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(path.join(OUT, 'fonts'), { recursive: true });
await Promise.all([one('client/main-play.js', 'play.js', ['chrome90', 'safari15', 'firefox100']), one('client/main-tv.js', 'tv.js', ['chrome58']), one('client/heli.js', 'heli.js', ['chrome79'])]);
// Kufam (SIL Open Font License), served from here like the site's other fonts
const F = [500, 700, 900].flatMap(w => [['latin', 'U+0-FF,U+2000-206F,U+2212'], ['arabic', 'U+600-6FF,U+FE70-FEFF']].map(([s, u]) => { const n = `kufam-${s}-${w}.woff2`; fs.copyFileSync(`node_modules/@fontsource/kufam/files/kufam-${s}-${w}-normal.woff2`, path.join(OUT, 'fonts', n)); return `@font-face{font-family:Kufam;font-weight:${w};font-display:swap;src:url(/traffic/fonts/${n}) format('woff2');unicode-range:${u}}`; })).join('\n');
fs.copyFileSync('node_modules/@fontsource/kufam/LICENSE', path.join(OUT, 'fonts', 'OFL.txt'));
const page = (title, css, js) => `<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><title>${title}</title><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no"><meta name="theme-color" content="#0a6b47"><meta name="robots" content="noindex"><link rel="icon" href="/traffic/icon.svg"><style>\n${F}\n${fs.readFileSync('client/' + css, 'utf8')}</style></head><body><script src="/shared/config.js"></script><script src="/traffic/${js}"></script></body></html>\n`;
fs.writeFileSync(path.join(OUT, 'index.html'), page('Traffic Rush · سباق الزحمة', 'play.css', 'play.js')); fs.writeFileSync(path.join(OUT, 'tv.html'), page('Traffic Rush · سباق الزحمة', 'hub.css', 'tv.js'));
fs.writeFileSync(path.join(OUT, 'icon.svg'), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0a6b47"/><path d="M20 60 28 6h8l8 54z" fill="#3c3e44"/><path d="M32 10v9M32 27v11M32 46v14" stroke="#ffc421" stroke-width="4"/></svg>');
fs.writeFileSync(path.join(OUT, 'README.txt'), 'Built by traffic/build.mjs from traffic/client/ and traffic/shared/. Do not edit here; change the source and build again.\n');
for (const f of ['play.js', 'tv.js', 'heli.js']) console.log(f, Math.round(fs.statSync(path.join(OUT, f)).size / 1024) + ' KB');
