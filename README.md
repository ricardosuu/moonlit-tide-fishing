# Moonlit Tide Fishing

[![make.fun](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/ricardosuu/moonlit-tide-fishing/rank.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/ricardosuu/moonlit-tide-fishing/reward.svg)](https://make.fun/c/best-fishing-game-20261213-1200)

A complete little fishing game that plays offline in desktop Chrome from its
own static files — no build step, no network requests, no libraries. Built for
the [make.fun best fishing game bounty](https://make.fun/c/best-fishing-game-20261213-1200).

![Moonlit Tide Fishing](screenshots/1-cover.jpg)

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static
server).

- **Cast** — hold SPACE or the mouse to charge the cast, release to throw.
  Farther casts reach deeper, heavier fish.
- **Read the bobber** — small dips are nibbles and striking at one scares the
  fish. Strike only on the big splash with the **!**.
- **Land it** — hold to reel and watch the line tension; when the fish
  telegraphs and surges, release or the line snaps. Too much slack and it
  slips the hook. Steer with A/D or the mouse to keep the line centred.
- **Three spots, four hours** — Moonlit Pier, Reed Shallows and Lantern Reef
  (keys 1/2/3), and dawn/day/dusk/night (T) each wake different fish: twelve
  original species from the Silver Minnow to the rare Golden Tidefin and the
  night-only Moon Koi.
- **The day's worth** — every catch is counted in the log with its weight and
  value. Sell the catch (B) and spend the coins in the pier shop on a better
  rod, a stronger line and a luckier lure. Fourteen casts a day, then the
  day's tally and tomorrow's dawn.

## Layout

- `game/index.html` — page, panel (catch count, day's worth, log, shop) and styles
- `game/src/species.js` — the twelve fish: looks, weights, values, fight
- `game/src/world.js` — spots, times of day, shop gear
- `game/src/fishing.js` — cast / nibble / bite / reel state machine
- `game/src/render.js` — canvas scene: sky, water, pier, angler, line, fish
- `game/src/audio.js` — synthesized WebAudio splashes and chimes (M mutes)
- `game/src/main.js` — keyboard/mouse wiring and the animation loop
- `main.ts` — hands the entry in: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` via `vendor/makefun-game.ts`
- `screenshots/` — four real renders of the game running in Chrome

## Handing in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed — see [LICENSE](LICENSE).

---

Built for [make.fun](https://make.fun) · [best fishing game bounty](https://make.fun/c/best-fishing-game-20261213-1200)
