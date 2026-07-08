# Road Trip Party Pack — Live

Real-time multiplayer party games, Jackbox-style. One screen hosts the game,
everyone else joins from their phone with a 4-letter room code.

**Games:** Quip Clash · Trivia Doom Manor · Fib Finder · Herd Instinct (3–8 players)

## Run locally

```bash
npm install
npm start
# open http://localhost:3000 — "Host on this screen" on your laptop,
# phones on the same Wi-Fi go to http://<your-laptop-ip>:3000 and tap "Join"
```

## Run the tests

```bash
npm install --include=dev
npm test                    # full 4-game playthrough over real sockets
node tools/test-edge.js     # reconnection, force-skip, mid-game join rejection
```

## Deploy free on Render (~5 minutes)

1. Push this folder to a GitHub repo.
2. Go to https://render.com → New → **Web Service** → connect the repo.
3. Settings (Render auto-detects most of this):
   - Runtime: **Node**
   - Build command: `npm install`
   - Start command: `node server.js`
   - Instance type: **Free**
4. Deploy. You get a URL like `https://party-pack.onrender.com`.

**Free-tier gotcha:** the service spins down after 15 idle minutes and takes
~30–60s to wake on the next visit. For game night, just open the URL a minute
before everyone arrives — once you're playing, traffic keeps it warm.

## How it works

- `server.js` — server-authoritative state machines for all four games.
  The server owns all state and pushes tailored `view` objects over
  Socket.IO: one to the host screen, one per player phone. Clients are
  dumb renderers that send actions back.
- `public/host.html` — the big-screen display (lobby code, prompts,
  live vote counts, reveals, scoreboards, and a "skip stragglers" button).
- `public/play.html` — the phone controller (join form, text entry,
  choice buttons, pick-two voting, the Math-or-Die timer). Reconnecting
  with the same name reclaims your seat and current screen automatically.

## House rules encoded

- Quip Clash: 100/vote (×2 in round 2), CLASH! sweep bonus needs 2+ voters,
  Final Clash votes worth 300.
- Doom Manor: +100 per correct answer, wrong-while-alive → Killing Floor
  (Four Doors, Cut the Wire, or Math-or-Die with a 10s server-enforced timer),
  ghosts keep scoring, 3-question Final Escape, +200 per escape answer.
- Fib Finder: +1000 for the truth, +500 per friend fooled. The server rejects
  lies that duplicate another lie or accidentally equal the truth.
- Herd Instinct: +500 majority, +750 full herd (whole room), final Black Sheep
  round pays +1000 for matching the minority.
