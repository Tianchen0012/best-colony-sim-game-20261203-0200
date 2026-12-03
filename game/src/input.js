// Emberfall Colony — input: mouse clicks and keyboard shortcuts.
// One clear job: translate clicks and keys into game actions — select a tile,
// pick a building from the menu, place it, pause, change speed, restart.

import { TILE, MAP_X, MAP_Y, MAP_W, MAP_H, PANEL_X, PANEL_W, BUILDINGS } from './config.js';
import { canPlace, placeBuilding } from './world.js';
import { playClick, playBuild, playError } from './audio.js';

export function createUi() {
  return {
    menuOpen: true,
    placing: null, // building key being placed, or null
    selectedTile: null,
    hoverTile: null,
    menuRows: [], // rebuilt every frame by the renderer
  };
}

function canvasPos(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = 1280 / rect.width;
  const scaleY = 800 / rect.height;
  return { x: (event.clientX - rect.left) * scaleX, y: (event.clientY - rect.top) * scaleY };
}

function tileFromPos(pos) {
  const x = Math.floor((pos.x - MAP_X) / TILE);
  const y = Math.floor((pos.y - MAP_Y) / TILE);
  if (x < 0 || y < 0 || x >= 20 || y >= 12) return null;
  return { x, y };
}

export function attachInput(canvas, state, ui, onRestart) {
  canvas.addEventListener('mousemove', (event) => {
    const pos = canvasPos(canvas, event);
    ui.hoverTile = tileFromPos(pos);
  });

  canvas.addEventListener('click', (event) => {
    const pos = canvasPos(canvas, event);
    if (state.showTitle) {
      state.showTitle = false;
      playClick();
      return;
    }
    if (state.over) return;

    // Build menu rows are rebuilt each frame; find the row under the click.
    for (const row of ui.menuRows) {
      if (pos.x >= row.x && pos.x <= row.x + row.w && pos.y >= row.y && pos.y <= row.y + row.h) {
        ui.placing = ui.placing === row.key ? null : row.key;
        ui.menuOpen = true;
        playClick();
        state.log.push(ui.placing ? `Placing ${BUILDINGS[row.key].name} — click a tile.` : 'Placement cancelled.');
        return;
      }
    }

    const tile = tileFromPos(pos);
    if (!tile) return;
    ui.selectedTile = tile;
    if (ui.placing) {
      tryPlace(state, ui, tile);
    } else {
      playClick();
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === ' ') {
      event.preventDefault();
      if (!state.over) { state.paused = !state.paused; playClick(); }
    } else if (event.key === '1') { state.speed = 1; state.paused = false; }
    else if (event.key === '2') { state.speed = 3; state.paused = false; }
    else if (event.key === '3') { state.speed = 3; state.paused = false; }
    else if (event.key.toLowerCase() === 'b') { ui.menuOpen = !ui.menuOpen; playClick(); }
    else if (event.key === 'Escape') { ui.placing = null; ui.selectedTile = null; }
    else if (event.key.toLowerCase() === 'r' && state.over) { onRestart(); }
    else if (event.key.toLowerCase() === 'm') { toggleMute(); }
  });
}

function toggleMute() {
  // audio.js owns the mute flag; this import cycle is avoided by a window flag.
  window.__emberfallMuted = !window.__emberfallMuted;
}

export function tryPlace(state, ui, tile) {
  const key = ui.placing;
  const def = BUILDINGS[key];
  const check = canPlace(state.world, key, tile.x, tile.y);
  if (!check.ok) {
    state.log.push(check.why + '.');
    playError();
    return false;
  }
  for (const [res, n] of Object.entries(def.cost)) {
    if ((state.resources[res] || 0) < n) {
      state.log.push(`Not enough ${res} for a ${def.name} (need ${n}).`);
      playError();
      return false;
    }
  }
  for (const [res, n] of Object.entries(def.cost)) state.resources[res] -= n;
  placeBuilding(state.world, key, tile.x, tile.y);
  state.stats.built += 1;
  state.log.push(`${def.name} raised at (${tile.x}, ${tile.y}).`);
  playBuild();
  ui.placing = null;
  return true;
}
