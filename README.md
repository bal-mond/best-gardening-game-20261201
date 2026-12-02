# Verdant Vale — a pocket garden game

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![make.fun rank](https://make.fun/badge/best-gardening-game-20261201-2200/bal-mond/best-gardening-game-20261201/rank.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![make.fun reward](https://make.fun/badge/best-gardening-game-20261201-2200/bal-mond/best-gardening-game-20261201/reward.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

An original gardening game for the make.fun bounty **"Make the best gardening game"**
(`best-gardening-game-20261201-2200`). Vanilla JavaScript on one canvas, no
libraries, no network requests, synthesized WebAudio sound effects.

## How to play

Open `game/index.html` in a desktop browser, or serve the folder:

```sh
node serve.ts
# then open http://localhost:8080
```

- **Plant**: pick a seed in the left pouch (or click its row), take the hoe
  (`2`), click an empty bed.
- **Water**: take the watering can (`1`), click a bed. The can holds 100
  units; refill it at the well (`R`).
- **Harvest**: take the basket (`3`), click a ripe crop. Ripe beds glow gold.
- **End the day** (`Enter`): watered crops grow a stage, soil dries a little,
  rain may soak every bed, pests may arrive. A new daily goal appears.
- **Shop** (`S`): buy more seeds. **Mute** (`M`).

## The garden

- **12 beds** (4×3) with soil moisture that carries between days.
- **5 original crops** on different schedules: quick Sprout Peas (2 days),
  Ember Pepper (3), Frost Turnip (3), Moonberry (4), slow and valuable
  Sunmelon (5). Each shows 5 visible growth stages — seed, sprout, growing,
  flowering, ripe — and is recognisable at every stage.
- **4 seasons** of 7 days (Spring, Summer, Autumn, Winter). Each season pays
  **+50%** for one bonus crop, so what you plant now is a real choice.
- **Weather**: sun, cloud and rain. Rain waters every bed for free.
- **Pests**: click to shoo them before night, or they nibble a day of growth.
- **Daily goals** pay bonus coins; the harvest basket tracks counts and
  values; the season calendar sits on screen at all times.

## Screenshots

Deterministic states via URL parameters, e.g. `?shot=play&seed=1`:

| file | state |
| --- | --- |
| `screenshots/1-play.jpg` | mid-game: beds at every stage, can in hand, both inventories, calendar |
| `screenshots/2-start.jpg` | title screen over the garden |
| `screenshots/3-harvest.jpg` | ripe crops being harvested, coin popups |
| `screenshots/4-end.jpg` | day summary: harvested, earned, season progress |

## Source layout

| file | job |
| --- | --- |
| `game/index.html` | the page |
| `game/css/garden.css` | page chrome around the canvas |
| `game/js/main.js` | bootstrap, game loop, `?shot=` states |
| `game/js/state.js` | beds, tools, coins, inventories, end-of-day |
| `game/js/crops.js` | the five crops, stages, prices |
| `game/js/seasons.js` | seasons, calendar, weather, daily goals |
| `game/js/render.js` | all canvas drawing (plants, beds, panels) |
| `game/js/input.js` | mouse and keyboard |
| `game/js/audio.js` | synthesized sound effects |
| `game/js/rng.js` | seeded random numbers |
| `game/js/shots.js` | deterministic screenshot states |
| `main.ts` | the hand-in program (Node 22, stdlib only) |
| `vendor/makefun-game.ts` | the kit's dossier library, unchanged |
| `serve.ts` | serves `game/` locally |

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.

## License

MIT. See `LICENSE`.
