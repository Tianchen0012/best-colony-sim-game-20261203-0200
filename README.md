# Emberfall Colony

[![make.fun](https://make.fun/badge/best-colony-sim-game-20261203-0200.svg)](https://make.fun/bounty/best-colony-sim-game-20261203-0200)
[![rank](https://make.fun/badge/best-colony-sim-game-20261203-0200/Tianchen0012/best-colony-sim-game-20261203-0200/rank.svg)](https://make.fun/bounty/best-colony-sim-game-20261203-0200)
[![reward](https://make.fun/badge/best-colony-sim-game-20261203-0200/Tianchen0012/best-colony-sim-game-20261203-0200/reward.svg)](https://make.fun/bounty/best-colony-sim-game-20261203-0200)

A complete colony sim game for the make.fun best-colony-sim-game bounty: found
a settlement, keep named colonists fed and housed, and survive 30 days through
four seasons.

## How to play

- **Build**: open the build menu (B), pick a building, click a tile to place it.
  Farms grow wheat, Mills turn wheat into flour, Bakeries bake bread; Mines
  yield ore, Forges make tools; Lumber Camps cut wood, Workshops turn wood
  into gold. Houses shelter colonists, Granaries slow food spoilage, Wells
  water nearby farms.
- **Colonists**: Mara, Joren, Tamsin, Edda, Brin, Kofi, Sable and Odo work the
  jobs you build for them — gathering, farming, milling, baking, mining and
  forging. They get hungry and tired: food feeds them, rest restores energy.
- **Days and seasons**: each day lasts 30 seconds at 1x speed (Space pauses,
  1/2/3 set the speed). Seasons change every 5 days; winter halves farm output.
  Dawn brings events: traders, harvests, wolves, new settlers, cold snaps.
- **Win or lose**: survive to Day 30 and the colony stands. If every colonist
  starves, Emberfall falls.

## How to run

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. The game is plain
static files under `game/` with no network requests and no build step.

## Screenshots

`screenshots/` holds four real renders of the game: the founding day, a busy
mid-game colony, the autumn harvest, and the Day 30 survival screen.
