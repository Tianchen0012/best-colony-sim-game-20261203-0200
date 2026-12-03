// Emberfall Colony — the economy: days, seasons, events and the win/fail line.
// One clear job: advance time, run production, fire dawn events, and decide
// whether the colony survives.

import { DAY_SECONDS, DAYS_PER_SEASON, SEASONS, WIN_DAY, EVENTS, COLONIST_NAMES, COLONIST_COLORS } from './config.js';
import { makeColonist } from './colonists.js';
import { produceStep, tickRate, granaryCount } from './buildings.js';
import { housingCapacity } from './world.js';
import { makeRng, pick } from './rng.js';

export function createState(seed) {
  return {
    seed,
    day: 1,
    dayTime: 0, // seconds into the current day
    season: 'Spring',
    speed: 1, // 0 paused, 1, 3
    paused: false,
    resources: { wood: 25, stone: 15, food: 30, gold: 5, wheat: 0, flour: 0, bread: 0, ore: 0, tools: 0 },
    colonists: [],
    world: null,
    log: ['Welcome to Emberfall. Build, gather, survive 30 days.'],
    over: false,
    won: false,
    overText: '',
    eventToday: null,
    productionAcc: 0,
    stats: { built: 0, gathered: 0, daysSurvived: 0 },
  };
}

export function seasonForDay(day) {
  return SEASONS[Math.floor((day - 1) / DAYS_PER_SEASON) % SEASONS.length];
}

// Advance the clock by dt seconds of real time. Returns event lines to announce.
export function tickClock(state, dt) {
  if (state.paused || state.over || state.speed === 0) return;
  state.dayTime += dt * state.speed;
  if (state.dayTime >= DAY_SECONDS) {
    state.dayTime -= DAY_SECONDS;
    dawn(state);
  }
}

function dawn(state) {
  state.day += 1;
  state.stats.daysSurvived = state.day - 1;
  state.season = seasonForDay(state.day);
  state.world.coldSnap = false;
  state.world.rain = false;
  if (state.day > WIN_DAY) {
    endGame(state, true, `Day ${WIN_DAY} dawns. Emberfall stands — the colony survives!`);
    return;
  }
  // Food spoils overnight; a granary slows it.
  const granaries = granaryCount(state);
  const spoil = Math.max(0, Math.floor(state.resources.food * (granaries > 0 ? 0.03 : 0.08)));
  if (spoil > 0) {
    state.resources.food -= spoil;
    state.log.push(`Overnight, ${spoil} food spoiled.`);
  }
  // Dawn event, seeded by the day so a ?shot= scene is stable.
  const rng = makeRng(state.seed * 1000 + state.day);
  const event = pick(rng, EVENTS);
  state.eventToday = event;
  applyEvent(state, event);
  state.log.push(`Day ${state.day} — ${event.name}: ${event.text}`);
  if (state.log.length > 6) state.log = state.log.slice(-6);
}

function applyEvent(state, event) {
  const fx = event.effect;
  if (fx.need) {
    for (const [res, n] of Object.entries(fx.need)) {
      if ((state.resources[res] || 0) < n) { state.log.push('Too poor for the trader — he moves on.'); return; }
    }
  }
  for (const [res, n] of Object.entries(fx)) {
    if (res === 'settler' || res === 'coldSnap' || res === 'rain' || res === 'need') continue;
    state.resources[res] = Math.max(0, (state.resources[res] || 0) + n);
  }
  if (fx.settler) {
    if (state.colonists.length < housingCapacity(state.world)) {
      const idx = state.colonists.length;
      const c = makeColonist(idx, 9 + (idx % 3), 6);
      state.colonists.push(c);
      state.log.push(`${c.name} joins Emberfall!`);
    } else {
      state.log.push('A traveller passes by — no house stands empty.');
    }
  }
  if (fx.coldSnap) state.world.coldSnap = true;
  if (fx.rain) state.world.rain = true;
}

// Run production for every staffed building, on a steady beat.
export function tickProduction(state, dt) {
  if (state.paused || state.over || state.speed === 0) return;
  state.productionAcc += dt * state.speed;
  while (state.productionAcc >= 1) {
    state.productionAcc -= 1;
    for (const b of state.world.buildings) {
      b._acc = (b._acc || 0) + tickRate(state, b);
      while (b._acc >= 1) {
        b._acc -= 1;
        produceStep(state, b);
      }
    }
  }
}

export function endGame(state, won, text) {
  state.over = true;
  state.won = won;
  state.overText = text;
  state.log.push(text);
}

export function checkFail(state) {
  if (state.over) return;
  if (state.colonists.length === 0) {
    endGame(state, false, 'The last colonist has fallen. Emberfall is silent.');
  }
}
