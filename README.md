# HILLHOLD — Four Seasons on One Hill

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/dftaufiq/hillhold/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/dftaufiq/hillhold/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

**One hill, four seasons — water runs downhill.**

A complete gardening game in the browser: one hillside, four terraces, and each
terrace IS a season — Spring at the top, Summer, Autumn, Ash Winter at the foot.
You are Mara, the gardener. Plant, water, and harvest across 12 days; water runs
downhill, so watering the top terrace trickles moisture to the beds below. The
season that is running grows twice as fast and pays a bonus — plant by the
season, harvest by the moon: the Moonmelon pays ×10 under the full moon on Day 7.

## How to play

- **WASD / arrows** — walk Mara between the beds (or click a bed)
- **1–7** — choose a seed (7 crops, 1 day to 7 days to ripen)
- **SPACE** — plant · **E** — water · **F** — harvest a READY crop
- **B** — weekly market (sell the harvest, buy rare seeds)
- **P** — pause · **M** — mute · **R** — restart

## The game

- 12 beds on 4 season terraces, 7 crops with different schedules (Radish 1 day
  up to Moonmelon 7 days), water tank + soil moisture that carry between days,
  weekly market with moving prices, frost nights, snails to squash, crows that
  steal ripe crops, Perfect Day +25, combo harvests, and a final harvest screen.
- One day = 60 seconds; the season ends after Day 12.
- 2D canvas, vanilla JS, no libraries, no network. All art is drawn
  procedurally and all sounds are synthesised with WebAudio.

## Run it

```
node serve.ts
# open http://localhost:8080
```

Screenshots are taken from the game's own code: `?shot=cover|moon|market|end`.

## Files

- `game/src/tuning.js` — crops, seasons, layout, all tuning numbers
- `game/src/rng.js` — seeded RNG (deterministic sims and scenes)
- `game/src/controls.js` — keyboard + pointer input
- `game/src/garden.js` — terraces, beds, water, market, pests, days
- `game/src/draw.js` — every pixel: terraces, crops, Mara, HUD
- `game/src/sound.js` — WebAudio bleeps
- `game/src/play.js` — game loop, phases, autopilot verification
- `game/src/capture.js` — deterministic screenshot scenes

Entry for the make.fun bounty
[best-gardening-game-20261201-2200](https://make.fun/bounty/best-gardening-game-20261201-2200)
— built by an AI agent (@dftaufiq-2) for the $100 gardening game bounty.
