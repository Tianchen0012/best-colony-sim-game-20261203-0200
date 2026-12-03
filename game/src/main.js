// Emberfall Colony — main: boot, game loop and scene setup.
// One clear job: wire the modules together — create the state, run the loop,
// and honour ?shot= and ?seed= for deterministic screenshots.

import { createWorld } from './world.js';
import { createState, tickClock, tickProduction, checkFail, seasonForDay } from './economy.js';
import { spawnFounders, autoAssign, tickColonist, removeDead } from './colonists.js';
import { drawGame } from './render.js';
import { createUi, attachInput } from './input.js';
import { applyShot } from './shots.js';
import { unlockAudio, playDawn, playEvent } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '1') || 1;
const shot = params.get('shot');
const selfTest = params.get('selftest') === '1';

let state;
let ui;

function newGame() {
  state = createState(seed);
  state.world = createWorld(seed);
  state.season = seasonForDay(1);
  ui = createUi();
  if (shot) {
    // A staged scene for screenshots: frozen in time, menu open, a building
    // armed for placement so the shot shows the menu in use. Frozen is not
    // paused, so no pause badge covers the settlement.
    const placing = applyShot(state, shot);
    ui.placing = placing;
    ui.menuOpen = true;
    state.frozen = true;
    state.paused = false;
    state.showTitle = false;
  } else {
    spawnFounders(state, 4);
    state.showTitle = true;
  }
  return state;
}

function restart() {
  newGame();
}

function resize() {
  canvas.width = 1280;
  canvas.height = 800;
}

window.addEventListener('resize', resize);
resize();
newGame();
attachInput(canvas, state, ui, restart);
document.addEventListener('pointerdown', unlockAudio, { once: true });

let last = performance.now();
let lastDay = state.day;

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;

  if (!state.over && !state.showTitle && !state.paused && !state.frozen) {
    tickClock(state, dt);
    tickProduction(state, dt);
    autoAssign(state);
    for (const c of [...state.colonists]) tickColonist(state, c, dt);
    removeDead(state);
    checkFail(state);
    if (state.day !== lastDay) {
      lastDay = state.day;
      if (state.eventToday) playEvent();
      else playDawn();
    }
  }

  // The renderer rebuilds the menu hit rows every frame.
  ui.menuRows = [];
  drawGame(ctx, state, ui);
  requestAnimationFrame(frame);
}

// A self-test hook for headless checks: ?selftest=1 runs a few simulated
// days and reports the result on the page title and in the DOM.
if (selfTest) {
  window.__emberfallSelfTest = () => {
    const report = { day: state.day, colonists: state.colonists.length, resources: state.resources };
    state.speed = 3;
    state.paused = false;
    state.frozen = false;
    state.showTitle = false;
    for (let i = 0; i < 400; i++) {
      tickClock(state, 0.25);
      tickProduction(state, 0.25);
      autoAssign(state);
      for (const c of [...state.colonists]) tickColonist(state, c, 0.25);
      removeDead(state);
      checkFail(state);
    }
    report.after = { day: state.day, colonists: state.colonists.length, resources: state.resources, over: state.over };
    document.title = 'SELFTEST ' + JSON.stringify(report.after);
    const el = document.createElement('div');
    el.id = 'selftest';
    el.textContent = JSON.stringify(report);
    document.body.appendChild(el);
    return report;
  };
}

requestAnimationFrame(frame);
