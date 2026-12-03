// Emberfall Colony — the world: map generation, tiles, terrain and placement.
// One clear job: own the grid, what sits on each tile, and where things may go.

import { COLS, ROWS, BUILDINGS } from './config.js';
import { makeRng, rangeInt } from './rng.js';

// Tile kinds: grass is open ground; forest yields wood, rock yields stone,
// bushes yield food when a colonist gathers; water and clearing are decoration
// that shape the map. A building replaces the tile it sits on.
export const TILE_KINDS = ['grass', 'forest', 'rock', 'bush', 'water', 'clearing'];

export function createWorld(seed) {
  const rng = makeRng(seed);
  const tiles = [];
  for (let y = 0; y < ROWS; y++) {
    const row = [];
    for (let x = 0; x < COLS; x++) {
      let kind = 'grass';
      const r = rng();
      if (x === 0 || y === ROWS - 1) kind = 'water'; // river along the west and south edges
      else if (r < 0.10) kind = 'forest';
      else if (r < 0.15) kind = 'rock';
      else if (r < 0.20) kind = 'bush';
      else if (r < 0.23) kind = 'clearing';
      row.push({ kind, shade: rng(), building: null, growth: kind === 'farm' ? 0 : undefined });
    }
    tiles.push(row);
  }
  // Clear the founding clearing in the middle so the first buildings fit.
  for (let y = 4; y <= 7; y++) for (let x = 7; x <= 12; x++) tiles[y][x] = { kind: 'grass', shade: rng(), building: null };
  return { seed, tiles, buildings: [], coldSnap: false, rain: false };
}

export function tileAt(world, x, y) {
  if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return null;
  return world.tiles[y][x];
}

export function buildingAt(world, x, y) {
  const t = tileAt(world, x, y);
  return t ? t.building : null;
}

export function canPlace(world, key, x, y) {
  const t = tileAt(world, x, y);
  if (!t || t.building) return { ok: false, why: 'Tile is occupied' };
  if (t.kind === 'water') return { ok: false, why: 'Cannot build on water' };
  if (t.kind === 'rock' && key !== 'mine') return { ok: false, why: 'Rock must be mined first' };
  return { ok: true };
}

export function placeBuilding(world, key, x, y) {
  const check = canPlace(world, key, x, y);
  if (!check.ok) return check;
  const def = BUILDINGS[key];
  const building = { key, x, y, workers: [], progress: 0, built: true };
  tileAt(world, x, y).building = building;
  world.buildings.push(building);
  return { ok: true, building };
}

export function removeBuilding(world, building) {
  const t = tileAt(world, building.x, building.y);
  if (t && t.building === building) t.building = null;
  world.buildings = world.buildings.filter((b) => b !== building);
}

// A farm counts a well next to it (including diagonals) as watered.
export function wellNearby(world, x, y) {
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const b = buildingAt(world, x + dx, y + dy);
      if (b && b.key === 'well') return true;
    }
  }
  return false;
}

// Scatter a few resource nodes for the opening scene: trees and bushes the
// colonists can gather from before the first buildings go up.
export function scatterStartNodes(world, rng) {
  const spots = [];
  for (let y = 1; y < ROWS - 1; y++) {
    for (let x = 1; x < COLS; x++) {
      const t = tileAt(world, x, y);
      if (t.kind === 'forest' || t.kind === 'bush' || t.kind === 'rock') spots.push({ x, y, kind: t.kind });
    }
  }
  return spots.slice(0, 14);
}

export function countBuildings(world, key) {
  return world.buildings.filter((b) => b.key === key).length;
}

export function housingCapacity(world) {
  return countBuildings(world, 'house') * 2 + 2; // the camp tent shelters 2
}
