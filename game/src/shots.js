// Emberfall Colony — screenshot scenes: deterministic staged settlements.
// One clear job: given ?shot=start|play|harvest|end&seed=N, arrange the world
// so a screenshot shows the game at its best — settlement, named colonists at
// work, resources, the build menu open, and the day/season readout.

import { MAP_X, MAP_Y, TILE } from './config.js';
import { placeBuilding } from './world.js';
import { makeColonist } from './colonists.js';

function forcePlace(state, key, x, y) {
  state.world.tiles[y][x].kind = 'grass';
  state.world.tiles[y][x].building = null;
  placeBuilding(state.world, key, x, y);
}

function putColonist(state, index, homeX, homeY, jobKey, task) {
  const c = makeColonist(index, homeX, homeY);
  if (jobKey) {
    const b = state.world.buildings.find((bb) => bb.key === jobKey);
    if (b) {
      c.job = b;
      b.workers.push(c);
    }
  }
  c.task = task;
  // Stand beside the job, mid-stride, so the shot shows movement. A small
  // per-colonist offset keeps neighbours' name labels from colliding.
  c.px = MAP_X + (homeX + 0.5) * TILE + ((index * 37) % 29) - 14;
  c.py = MAP_Y + (homeY + 0.5) * TILE + ((index * 53) % 23) - 11;
  c.tx = c.px;
  c.ty = c.py;
  c.bob = index * 1.3;
  state.colonists.push(c);
  return c;
}

function baseSettlement(state) {
  state.world.tiles.forEach((row) => row.forEach((t) => { if (t.kind === 'forest' || t.kind === 'bush') t.shade = 0.5; }));
}

export function applyShot(state, shot) {
  const world = state.world;
  baseSettlement(state);
  if (shot === 'start') {
    state.day = 1;
    state.season = 'Spring';
    state.dayTime = 8;
    state.resources = { wood: 32, stone: 18, food: 34, gold: 8, wheat: 6, flour: 2, bread: 1, ore: 0, tools: 0 };
    forcePlace(state, 'house', 8, 5);
    forcePlace(state, 'house', 10, 5);
    forcePlace(state, 'farm', 8, 6);
    forcePlace(state, 'lumber', 11, 6);
    forcePlace(state, 'farm', 9, 7);
    putColonist(state, 0, 8, 6, 'farm', 'Working: farm');
    putColonist(state, 1, 11, 6, 'lumber', 'Working: lumber');
    putColonist(state, 2, 9, 7, 'farm', 'Working: farm');
    putColonist(state, 3, 10, 4, null, 'Gathering wood');
    state.log = ['Day 1 — Spring: the founders raise their first houses.', 'Mara sows the first field. Joren fells timber.'];
    return 'farm';
  }
  if (shot === 'play') {
    state.day = 12;
    state.season = 'Autumn';
    state.dayTime = 18;
    state.resources = { wood: 48, stone: 26, food: 41, gold: 22, wheat: 14, flour: 9, bread: 6, ore: 7, tools: 3 };
    forcePlace(state, 'house', 8, 5);
    forcePlace(state, 'house', 10, 5);
    forcePlace(state, 'house', 12, 5);
    forcePlace(state, 'farm', 8, 6);
    forcePlace(state, 'farm', 9, 6);
    forcePlace(state, 'mill', 10, 6);
    forcePlace(state, 'bakery', 11, 6);
    forcePlace(state, 'lumber', 12, 6);
    forcePlace(state, 'mine', 8, 7);
    forcePlace(state, 'forge', 9, 7);
    forcePlace(state, 'workshop', 10, 7);
    forcePlace(state, 'granary', 11, 7);
    forcePlace(state, 'well', 9, 5);
    putColonist(state, 0, 8, 6, 'farm', 'Working: farm');
    putColonist(state, 1, 10, 6, 'mill', 'Working: mill');
    putColonist(state, 2, 11, 6, 'bakery', 'Working: bakery');
    putColonist(state, 3, 12, 6, 'lumber', 'Working: lumber');
    putColonist(state, 4, 8, 7, 'mine', 'Working: mine');
    putColonist(state, 5, 9, 7, 'forge', 'Working: forge');
    state.log = ['Day 12 — Autumn: the mill turns wheat to flour.', 'A wandering trader bought 10 food for 12 gold.', 'Tamsin bakes the first loaves of the season.'];
    return 'bakery';
  }
  if (shot === 'harvest') {
    state.day = 18;
    state.season = 'Autumn';
    state.dayTime = 12;
    state.resources = { wood: 61, stone: 33, food: 58, gold: 31, wheat: 27, flour: 15, bread: 11, ore: 12, tools: 5 };
    forcePlace(state, 'house', 8, 5);
    forcePlace(state, 'house', 10, 5);
    forcePlace(state, 'house', 12, 5);
    forcePlace(state, 'farm', 7, 6);
    forcePlace(state, 'farm', 8, 6);
    forcePlace(state, 'farm', 9, 6);
    forcePlace(state, 'farm', 10, 6);
    forcePlace(state, 'mill', 11, 6);
    forcePlace(state, 'bakery', 12, 6);
    forcePlace(state, 'lumber', 7, 7);
    forcePlace(state, 'mine', 8, 7);
    forcePlace(state, 'forge', 9, 7);
    forcePlace(state, 'workshop', 10, 7);
    forcePlace(state, 'granary', 11, 7);
    forcePlace(state, 'well', 8, 5);
    // Show the harvest: farms mid-progress.
    for (const b of state.world.buildings) if (b.key === 'farm') b.progress = 3;
    putColonist(state, 0, 7, 6, 'farm', 'Working: farm');
    putColonist(state, 1, 8, 6, 'farm', 'Working: farm');
    putColonist(state, 2, 9, 6, 'farm', 'Working: farm');
    putColonist(state, 3, 10, 6, 'farm', 'Working: farm');
    putColonist(state, 4, 11, 6, 'mill', 'Working: mill');
    putColonist(state, 5, 12, 6, 'bakery', 'Working: bakery');
    putColonist(state, 6, 7, 7, 'lumber', 'Gathering wood');
    putColonist(state, 7, 8, 7, 'mine', 'Working: mine');
    state.log = ['Day 18 — Autumn: the harvest comes in, wheat by the armful.', 'Good rain soaked the fields. Farms +1 wheat today.', 'The granary is full. Winter will not starve Emberfall.'];
    return 'farm';
  }
  if (shot === 'end') {
    state.day = 30;
    state.season = 'Winter';
    state.dayTime = 26;
    state.resources = { wood: 84, stone: 47, food: 73, gold: 58, wheat: 31, flour: 19, bread: 16, ore: 21, tools: 9 };
    forcePlace(state, 'house', 8, 5);
    forcePlace(state, 'house', 10, 5);
    forcePlace(state, 'house', 12, 5);
    forcePlace(state, 'house', 12, 7);
    forcePlace(state, 'farm', 8, 6);
    forcePlace(state, 'farm', 9, 6);
    forcePlace(state, 'mill', 10, 6);
    forcePlace(state, 'bakery', 11, 6);
    forcePlace(state, 'lumber', 12, 6);
    forcePlace(state, 'mine', 8, 7);
    forcePlace(state, 'forge', 9, 7);
    forcePlace(state, 'workshop', 10, 7);
    forcePlace(state, 'granary', 11, 7);
    forcePlace(state, 'well', 9, 5);
    putColonist(state, 0, 8, 6, 'farm', 'Working: farm');
    putColonist(state, 1, 10, 6, 'mill', 'Working: mill');
    putColonist(state, 2, 11, 6, 'bakery', 'Working: bakery');
    putColonist(state, 3, 12, 6, 'lumber', 'Working: lumber');
    putColonist(state, 4, 8, 7, 'mine', 'Working: mine');
    putColonist(state, 5, 9, 7, 'forge', 'Working: forge');
    state.stats.daysSurvived = 30;
    state.stats.built = 14;
    state.over = true;
    state.won = true;
    state.overText = 'Day 30 dawns. Emberfall stands — the colony survives!';
    state.log = ['Day 30 — Winter: thirty days, and the fires still burn.', 'The colony survived. Emberfall stands.'];
    return 'house';
  }
  return null;
}
