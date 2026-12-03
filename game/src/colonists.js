// Emberfall Colony — colonists: movement, jobs, hunger and rest.
// One clear job: own the people. A colonist walks to a job, works there, eats
// when hungry and rests when tired; the economy file only asks them to tick.

import { COLONIST_NAMES, COLONIST_COLORS, MAP_X, MAP_Y, TILE } from './config.js';
import { tileAt } from './world.js';
import { makeRng } from './rng.js';

export function makeColonist(index, x, y) {
  return {
    id: index,
    name: COLONIST_NAMES[index % COLONIST_NAMES.length],
    color: COLONIST_COLORS[index % COLONIST_COLORS.length],
    // Position in pixels; home tile is where they sleep.
    px: MAP_X + (x + 0.5) * TILE,
    py: MAP_Y + (y + 0.5) * TILE,
    tx: MAP_X + (x + 0.5) * TILE,
    ty: MAP_Y + (y + 0.5) * TILE,
    homeX: x, homeY: y,
    job: null, // building object or null
    task: 'Idle',
    hunger: 20, // 0 full, 100 starving
    energy: 80, // 0 exhausted, 100 rested
    health: 100,
    speed: 55 + (index % 3) * 8, // pixels per second
    bob: 0,
    gathering: null, // {x, y, kind} when gathering from a wild node
  };
}

export function spawnFounders(state, count) {
  const rng = makeRng(state.seed + 77);
  for (let i = 0; i < count; i++) {
    const x = 8 + (i % 4);
    const y = 5 + Math.floor(i / 4);
    state.colonists.push(makeColonist(state.colonists.length, x, y));
  }
}

// Give an idle colonist the nearest unstaffed job, or a wild node to gather.
export function autoAssign(state) {
  for (const c of state.colonists) {
    if (c.job || c.gathering) continue;
    let best = null;
    let bestD = Infinity;
    for (const b of state.world.buildings) {
      if (b.workers.length >= (b.key === 'house' || b.key === 'granary' || b.key === 'well' ? 0 : 1)) continue;
      if (b.key === 'house' || b.key === 'granary' || b.key === 'well') continue;
      const d = Math.abs(b.x - c.homeX) + Math.abs(b.y - c.homeY);
      if (d < bestD) { bestD = d; best = b; }
    }
    if (best) {
      c.job = best;
      best.workers.push(c);
      c.task = 'Working: ' + best.key;
      sendTo(state, c, best.x, best.y);
      continue;
    }
    // Nothing to staff: gather from the nearest forest, bush or rock.
    const node = nearestNode(state, c);
    if (node) {
      c.gathering = node;
      c.task = node.kind === 'forest' ? 'Gathering wood' : node.kind === 'bush' ? 'Gathering food' : 'Gathering stone';
      sendTo(state, c, node.x, node.y);
    } else {
      c.task = 'Idle';
    }
  }
}

function nearestNode(state, c) {
  let best = null;
  let bestD = Infinity;
  for (let y = 0; y < state.world.tiles.length; y++) {
    for (let x = 0; x < state.world.tiles[y].length; x++) {
      const t = state.world.tiles[y][x];
      if (t.building) continue;
      if (t.kind !== 'forest' && t.kind !== 'bush' && t.kind !== 'rock') continue;
      const d = Math.abs(x - c.homeX) + Math.abs(y - c.homeY);
      if (d < bestD) { bestD = d; best = { x, y, kind: t.kind }; }
    }
  }
  return best;
}

export function sendTo(state, c, tx, ty) {
  c.tx = MAP_X + (tx + 0.5) * TILE;
  c.ty = MAP_Y + (ty + 0.5) * TILE;
}

// One simulation tick for a colonist: walk, work, eat, rest, starve.
export function tickColonist(state, c, dt) {
  const dx = c.tx - c.px;
  const dy = c.ty - c.py;
  const dist = Math.hypot(dx, dy);
  if (dist > 2) {
    const step = Math.min(dist, c.speed * dt);
    c.px += (dx / dist) * step;
    c.py += (dy / dist) * step;
    c.bob += dt * 10;
  } else if (c.gathering) {
    // At a wild node: gather on a slow beat, then move on.
    c.gatherTimer = (c.gatherTimer || 0) + dt;
    if (c.gatherTimer > 2.5) {
      c.gatherTimer = 0;
      const res = c.gathering.kind === 'forest' ? 'wood' : c.gathering.kind === 'bush' ? 'food' : 'stone';
      state.resources[res] = (state.resources[res] || 0) + 1;
      const t = tileAt(state.world, c.gathering.x, c.gathering.y);
      if (t) { t.kind = 'grass'; } // node is used up
      c.gathering = null;
      c.task = 'Idle';
    }
  }

  c.hunger = Math.min(100, c.hunger + dt * 0.9);
  c.energy = Math.max(0, c.energy - dt * 0.7);

  // Eat when hungry and food is on hand; bread feeds best.
  if (c.hunger > 55) {
    if ((state.resources.bread || 0) > 0) { state.resources.bread -= 1; c.hunger = Math.max(0, c.hunger - 45); c.task = 'Eating bread'; }
    else if ((state.resources.food || 0) > 0) { state.resources.food -= 1; c.hunger = Math.max(0, c.hunger - 30); c.task = 'Eating'; }
  }
  // Rest at home when exhausted; a house restores energy faster.
  if (c.energy < 25 && c.job) {
    c.job.workers = c.job.workers.filter((w) => w !== c);
    c.job = null;
    c.task = 'Resting';
    sendTo(state, c, c.homeX, c.homeY);
  }
  if (c.task === 'Resting' && dist <= 2) {
    c.energy = Math.min(100, c.energy + dt * 12);
    if (c.energy > 85) c.task = 'Idle';
  }
  // Starvation hurts; a fed colonist slowly recovers.
  if (c.hunger >= 100) c.health = Math.max(0, c.health - dt * 2);
  else if (c.hunger < 60) c.health = Math.min(100, c.health + dt * 1);
}

export function removeDead(state) {
  const dead = state.colonists.filter((c) => c.health <= 0);
  for (const c of dead) {
    if (c.job) c.job.workers = c.job.workers.filter((w) => w !== c);
    state.log.push(`${c.name} starved. The colony mourns.`);
  }
  state.colonists = state.colonists.filter((c) => c.health > 0);
  return dead.length;
}
