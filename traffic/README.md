# Traffic Rush (سباق الزحمة)

A highway race between the traffic, on its own page at rushgames.cc/traffic (not linked from the home page). Open
rushgames.cc/traffic/tv.html on the TV: it makes a room with a 4-digit code and shows a QR code; phones scan it or type
the code. Everyone drives on their phone; the big screen shows the leaderboard, a live map and a helicopter view. Up to
8 cars race at once and up to 16 people can be in a room: more than eight take turns (who sat out drives first next
round). A phone can also make a room by itself (no TV needed).

Alone, the same page offers the **Daily Run** (two minutes on the day's road: the same seed, place and kind of traffic for
everyone, new at midnight Saudi time) and **Endless** (until the third crash; each lap round the traffic is busier).
Signed-in players go on the boards: Daily Run today/yesterday, Endless this week and all time (`../traffic-solo.js`).
The page sends the run's inputs (one per fixed 1/90 s step); the server drives the run again and keeps that score.
That only works because the road, traffic and driving use `shared/dmath.mjs` instead of Math.sin and friends, so they
come out the same to the last bit in every browser and in Node.

- `shared/` the game: road, traffic (worked out by every device from a seed, with a clear path always laid first),
  cars and steering, rooms and rounds, computer drivers. ES modules, used by the server and the pages.
- `client/` the pages: `play.js` (phone), `hub.js` (big screen), `heli.js` (helicopter view), `i18n.js` (English and Arabic).
- `../traffic-server.js` runs the rooms inside the game server, on `/traffic/ws`. Rooms live in memory only; after a
  restart the pages ask for the same code again. Whoever joined first runs the rounds.

## Changing it
1. Edit `client/` or `shared/`.
2. `npm install` then `npm run build` here: writes `site/traffic/` (commit it; the site publishes it as it is).
3. `npm run check` here (there's always a way through the traffic), then `npm test` at the top.

Easy things to change: car speed and turning in `CARS` (`shared/drive.mjs`), traffic in `LEVELS` (`shared/traffic.mjs`),
round lengths in `SECS` and the car and room limits in `MAX`/`ALL` (`shared/room.mjs`).
