# Traffic Rush (سباق الزحمة)

A highway race between the traffic, played in party mode on the website (not in Discord calls yet). Everyone drives on
their phone; the big screen shows the leaderboard, a live map and a helicopter view. Up to 8 cars race at once and up
to 16 people can be in a race room: a bigger party takes turns (who sat out drives first next round).

- `shared/` the game: road, traffic (worked out by every device from a seed, with a clear path always laid first),
  cars and steering, rooms and rounds, computer drivers. ES modules, used by the server and the pages.
- `client/` the pages: `play.js` (phone), `hub.js` (big screen), `heli.js` (helicopter view), `i18n.js` (English and Arabic).
- `../traffic-server.js` runs the rooms inside the game server, on `/traffic/ws`. A room exists only for a live party
  and is named by its code; the party's host runs the rounds.
- `../site/party/index.html` opens the pages in frames: the big screen's page on the TV, the driving page over each
  phone's party page (search for "Traffic Rush").

## Changing it
1. Edit `client/` or `shared/`.
2. `npm install` then `npm run build` here: writes `site/traffic/` (commit it; the site publishes it as it is).
3. `npm run check` here (there's always a way through the traffic), then `npm test` at the top.

Easy things to change: car speed and turning in `CARS` (`shared/drive.mjs`), traffic in `LEVELS` (`shared/traffic.mjs`),
round lengths in `SECS` and the car and room limits in `MAX`/`ALL` (`shared/room.mjs`).
