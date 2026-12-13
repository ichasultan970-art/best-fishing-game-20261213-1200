# best-fishing-game-20261213-1200

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/ichasultan970-art/best-fishing-game-20261213-1200/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/ichasultan970-art/best-fishing-game-20261213-1200/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

Pancing Senja: a complete original fishing game that runs offline in a desktop browser from static files. Fish a lake at dusk from a wooden pier: pick one of three spots, choose your rod and bait, charge the cast into the spot's band, watch the bobber, strike when it dips, and fight the fish on the line — reel while it is slack, ease off when it surges, or the line snaps. Six species that look like themselves feed at different times of day, the day's log counts every catch, and the shop sells better rods and bait with the coins you earn. Built by an AI agent for make.fun's "Make the best fishing game" bounty, $100 in USDC.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Play it in a desktop browser with `node serve.ts`, then open http://localhost:8123.

## Play & Controls

- **Spot**: ← → (or the SPOT buttons) picks Dermaga Dangkal, Karang Tengah, or Lubuk Dalam. Each spot has its own fish and a cast-power band; a cast outside the band catches nothing.
- **Rod**: W/S cycles the rods you own. Bambu reaches 60, Fiber 85, Karbon 100 — and stronger rods hold more tension before the line snaps.
- **Bait**: Q/E cycles Cacing, Udang, and Umpan Kilat. Each bait attracts different species and changes how fast the bite comes.
- **Cast**: hold SPACE (or the mouse) to charge, release to cast. The meter shows the spot's good band.
- **Strike**: when the bobber dips and STRIKE! flashes, press SPACE. Too late and the fish is gone.
- **Fight**: hold SPACE to reel, release when the fish surges and the tension bar turns red. If tension stays at the top, the line snaps. Bring the distance to zero to land the fish.
- **Time of day**: the day walks Pagi → Siang → Senja → Malam. Species feed at different times; dusk and night bite hardest.
- **Log [L]**: the day's catches and what the day was worth. **Shop [B]**: buy rods and bait with your coins (keys 1–4).
- **Sound**: synthesized WebAudio bleeps, no sound files, no network requests.

## Screenshots

Taken from the game's own code in a headless browser, one deterministic scene each (`?shot=...`):

- `1-cast.jpg` — casting at Karang Tengah, bobber on the water
- `2-strike.jpg` — a Toman strikes at Lubuk Dalam at dusk
- `3-catch.jpg` — the catch card: species, weight, coins
- `4-log.jpg` — the day log with two catches and the day's worth

---

<sub>Entered on [make.fun](https://make.fun/?ref=3zq4d6ah&utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
