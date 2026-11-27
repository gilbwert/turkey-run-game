# turkey-run-game

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/gilbwert/turkey-run-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/gilbwert/turkey-run-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**Pardon Me! — The Turkey's Great Escape.** Wattle the turkey bolts from the coop the moment Farmer Buck starts sharpening the carving knife. It is a side-scrolling canvas runner with no dependencies and no network requests: run 1,200 metres through the Maple Farmyard, the Barnyard, the Kitchen Yard and the Forest Edge to reach the freedom gate. Jump (or double-flap) the fences, hay bales and roasting ovens, duck the flying carving knives, splash through mud only if you dare, and eat corn for bursts of speed — while Buck and his net close in from behind every time you stumble. Three feathers, two endings (caught, or pardoned), and a farmer who finds another gear in every stage.

Controls: SPACE / ↑ jump, press again mid-air to flap, ↓ duck (and fast-fall), P pause, M mute, mouse click works too.

## Run it

```sh
node serve.ts
# then open http://localhost:8080 — or serve the game/ folder with any
# static file server and open game/index.html; it plays fully offline.

mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
# hands the game in: copies game/ and screenshots/ to out/ and writes
# out/dossier.json with the vendored make.fun library.
```

The game's source is split one job per file under `game/src/`: `config.js` (tuning), `random.js` (seeded runs), `audio.js` (WebAudio sound effects, no audio files), `input.js` (keyboard and mouse with jump buffering), `turkey.js` (the player), `farmer.js` (the chaser), `world.js` (stages, spawning, collisions, score), `render.js` (all canvas art), `hud.js` (HUD and the title, pause and end screens) and `main.js` (the state machine and frame loop).

---

<sub>Entered on [make.fun](https://make.fun/?ref=dr98bygg&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
