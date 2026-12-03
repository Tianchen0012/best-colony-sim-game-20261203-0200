// Emberfall Colony — buildings: production rules and staffing.
// One clear job: decide what a staffed building makes, what it eats, and how
// fast, so the economy file can tick the world without knowing the catalogue.

import { BUILDINGS } from './config.js';
import { wellNearby, countBuildings } from './world.js';

export function buildingDef(key) {
  return BUILDINGS[key];
}

export function staffNeeded(building) {
  return BUILDINGS[building.key].workers;
}

export function isStaffed(building) {
  return building.workers.length >= staffNeeded(building);
}

// How many production ticks a staffed building completes per second. Tools
// make every worker faster; winter halves farm work; rain adds a bonus tick.
export function tickRate(state, building) {
  const def = BUILDINGS[building.key];
  if (!def.produces) return 0;
  let rate = 0.5; // one unit every 2 seconds at base
  if (state.resources.tools > 0) rate *= 1.5;
  if (building.key === 'farm') {
    if (state.season === 'Winter') rate *= 0.5;
    if (state.world.rain) rate *= 1.5;
    if (wellNearby(state.world, building.x, building.y)) rate += 0.25;
  }
  return rate;
}

// Run one production step for a staffed building. Returns a log line or null.
export function produceStep(state, building) {
  const def = BUILDINGS[building.key];
  if (!def.produces || !isStaffed(building)) return null;
  if (state.world.coldSnap && building.key === 'farm') return null;
  if (def.needs) {
    for (const [res, amount] of Object.entries(def.needs)) {
      if ((state.resources[res] || 0) < amount) return null; // starved of input
    }
    for (const [res, amount] of Object.entries(def.needs)) state.resources[res] -= amount;
  }
  for (const [res, amount] of Object.entries(def.produces)) {
    state.resources[res] = (state.resources[res] || 0) + amount;
  }
  building.progress = (building.progress + 1) % 4;
  return null;
}

// What the build menu shows for a building: cost text and a one-line summary.
export function costText(key) {
  const cost = BUILDINGS[key].cost;
  return Object.entries(cost).map(([res, n]) => `${n} ${res}`).join(' + ');
}

export function summaryText(key) {
  const def = BUILDINGS[key];
  if (def.produces) {
    const out = Object.entries(def.produces).map(([r, n]) => `+${n} ${r}`).join(', ');
    const inn = def.needs ? ` from ${Object.entries(def.needs).map(([r, n]) => `${n} ${r}`).join(', ')}` : '';
    return `${out}${inn} · ${def.workers} worker`;
  }
  return def.desc;
}

export function granaryCount(state) {
  return countBuildings(state.world, 'granary');
}
