// Emberfall Colony — rendering: everything the player sees, drawn on canvas.
// One clear job: turn the state into a readable top-down settlement — map,
// buildings, named colonists at work, resources, build menu and day readout.

import {
  TILE, COLS, ROWS, MAP_X, MAP_Y, MAP_W, MAP_H, PANEL_X, PANEL_W,
  BUILDINGS, BUILD_ORDER, RESOURCE_LABELS, RESOURCE_ICONS, RESOURCE_ORDER,
  DAY_SECONDS, WIN_DAY,
} from './config.js';
import { costText, summaryText } from './buildings.js';

const TILE_COLORS = {
  grass: '#7da65c', forest: '#5d8a48', rock: '#8d8d8d', bush: '#6fae5f',
  water: '#4a90b8', clearing: '#a8b06a',
};

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawGame(ctx, state, ui) {
  ctx.fillStyle = '#2c2418';
  ctx.fillRect(0, 0, 1280, 800);
  drawTopBar(ctx, state);
  drawMap(ctx, state, ui);
  drawBuildMenu(ctx, state, ui);
  drawBottomBar(ctx, state, ui);
  if (state.over) drawEndOverlay(ctx, state);
  else if (state.showTitle) drawTitleOverlay(ctx, state);
  else if (state.paused) drawPausedBadge(ctx);
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = '#3a2f22';
  ctx.fillRect(0, 0, 1280, 64);
  ctx.fillStyle = '#f4e3c2';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('🏕 Emberfall Colony', 16, 40);
  // Resources with counts, icon + number only so the whole row fits.
  let x = 300;
  ctx.font = 'bold 15px Georgia, serif';
  for (const res of RESOURCE_ORDER) {
    const n = state.resources[res] || 0;
    const label = `${RESOURCE_ICONS[res]} ${n}`;
    ctx.fillStyle = n === 0 && (res === 'food' || res === 'wood') ? '#ff9d9d' : '#f4e3c2';
    ctx.fillText(label, x, 40);
    x += ctx.measureText(label).width + 14;
  }
  // Day / season readout and time controls.
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffd97a';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText(`Day ${state.day} — ${state.season}`, 1264, 28);
  ctx.fillStyle = '#f4e3c2';
  ctx.font = '14px Georgia, serif';
  const speedLabel = state.paused ? '⏸ Paused' : state.speed === 1 ? '▶ 1×' : '⏩ 3×';
  ctx.fillText(`${speedLabel}  ·  Space pause · 1/2/3 speed · B menu`, 1264, 52);
  ctx.textAlign = 'left';
}

function drawMap(ctx, state, ui) {
  // Ground.
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const t = state.world.tiles[y][x];
      const px = MAP_X + x * TILE;
      const py = MAP_Y + y * TILE;
      ctx.fillStyle = TILE_COLORS[t.kind] || TILE_COLORS.grass;
      ctx.fillRect(px, py, TILE, TILE);
      // Subtle checker shading so the grid reads as tilled ground.
      if ((x + y) % 2 === 0) {
        ctx.fillStyle = 'rgba(255,255,255,0.05)';
        ctx.fillRect(px, py, TILE, TILE);
      }
      ctx.strokeStyle = 'rgba(0,0,0,0.15)';
      ctx.strokeRect(px + 0.5, py + 0.5, TILE - 1, TILE - 1);
      if (t.kind === 'forest') drawTree(ctx, px, py, t.shade);
      if (t.kind === 'rock') drawRock(ctx, px, py);
      if (t.kind === 'bush') drawBush(ctx, px, py);
      if (t.kind === 'water') drawWater(ctx, px, py, t.shade);
    }
  }
  // Day progress bar along the top of the map.
  ctx.fillStyle = '#3a2f22';
  ctx.fillRect(MAP_X, MAP_Y - 14, MAP_W, 8);
  ctx.fillStyle = '#ffd97a';
  ctx.fillRect(MAP_X, MAP_Y - 14, MAP_W * (state.dayTime / DAY_SECONDS), 8);

  // Buildings.
  for (const b of state.world.buildings) drawBuilding(ctx, b, state);
  // Colonists, with name and task labels.
  for (const c of state.colonists) drawColonist(ctx, c);
  // Placement ghost and selection.
  if (ui.placing && ui.hoverTile) {
    const px = MAP_X + ui.hoverTile.x * TILE;
    const py = MAP_Y + ui.hoverTile.y * TILE;
    ctx.fillStyle = 'rgba(255,217,122,0.35)';
    ctx.fillRect(px, py, TILE, TILE);
    ctx.strokeStyle = '#ffd97a';
    ctx.lineWidth = 2;
    ctx.strokeRect(px + 1, py + 1, TILE - 2, TILE - 2);
    ctx.lineWidth = 1;
  }
  if (ui.selectedTile) {
    const px = MAP_X + ui.selectedTile.x * TILE;
    const py = MAP_Y + ui.selectedTile.y * TILE;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(px + 1, py + 1, TILE - 2, TILE - 2);
    ctx.lineWidth = 1;
  }
}

function drawTree(ctx, px, py, shade) {
  ctx.fillStyle = '#2f5d2a';
  ctx.beginPath(); ctx.arc(px + 24, py + 20, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3e7a35';
  ctx.beginPath(); ctx.arc(px + 20, py + 26, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5d3a1a';
  ctx.fillRect(px + 22, py + 32, 4, 10);
}

function drawRock(ctx, px, py) {
  ctx.fillStyle = '#6e6e6e';
  ctx.beginPath();
  ctx.moveTo(px + 10, py + 36); ctx.lineTo(px + 16, py + 16); ctx.lineTo(px + 32, py + 14); ctx.lineTo(px + 40, py + 36);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#9a9a9a';
  ctx.beginPath();
  ctx.moveTo(px + 16, py + 16); ctx.lineTo(px + 24, py + 12); ctx.lineTo(px + 30, py + 20);
  ctx.closePath(); ctx.fill();
}

function drawBush(ctx, px, py) {
  ctx.fillStyle = '#4c7a3d';
  ctx.beginPath(); ctx.arc(px + 16, py + 30, 9, 0, Math.PI * 2); ctx.arc(px + 30, py + 28, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d94f4f';
  ctx.beginPath(); ctx.arc(px + 16, py + 28, 3, 0, Math.PI * 2); ctx.arc(px + 30, py + 26, 3, 0, Math.PI * 2); ctx.fill();
}

function drawWater(ctx, px, py, shade) {
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(px + 8, py + 16 + shade * 8); ctx.lineTo(px + 40, py + 16 + shade * 8);
  ctx.moveTo(px + 8, py + 32 + shade * 6); ctx.lineTo(px + 40, py + 32 + shade * 6);
  ctx.stroke();
  ctx.lineWidth = 1;
}

function drawBuilding(ctx, b, state) {
  const def = BUILDINGS[b.key];
  const px = MAP_X + b.x * TILE;
  const py = MAP_Y + b.y * TILE;
  // Footprint: coloured base with a roof band and a big readable icon.
  ctx.fillStyle = def.color;
  roundRect(ctx, px + 3, py + 6, TILE - 6, TILE - 10, 5);
  ctx.fill();
  ctx.fillStyle = def.roof;
  ctx.fillRect(px + 3, py + 6, TILE - 6, 12);
  ctx.fillStyle = '#ffffff';
  ctx.font = '20px serif';
  ctx.textAlign = 'center';
  ctx.fillText(def.icon, px + TILE / 2, py + 36);
  ctx.font = 'bold 9px Georgia, serif';
  ctx.fillStyle = '#fff8e6';
  ctx.fillText(def.name.toUpperCase(), px + TILE / 2, py + TILE - 6);
  // Farm rows / mill wheel: a working building shows its progress ticks.
  if (def.produces) {
    ctx.fillStyle = '#ffd97a';
    for (let i = 0; i < 4; i++) {
      ctx.globalAlpha = i < b.progress ? 1 : 0.25;
      ctx.fillRect(px + 8 + i * 8, py + 2, 6, 3);
    }
    ctx.globalAlpha = 1;
  }
  // Staffing dots: one per worker present.
  if (b.workers.length > 0) {
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < b.workers.length; i++) {
      ctx.beginPath(); ctx.arc(px + 10 + i * 8, py + TILE - 14, 3, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.textAlign = 'left';
}

function drawColonist(ctx, c) {
  const bob = Math.sin(c.bob) * 2;
  // Shadow and body.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(c.px, c.py + 12, 9, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = c.color;
  ctx.beginPath(); ctx.arc(c.px, c.py + bob, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2f22';
  ctx.beginPath(); ctx.arc(c.px, c.py - 4 + bob, 6, 0, Math.PI * 2); ctx.fill();
  // Name and current task, always readable above the colonist. Neighbours
  // stagger their labels so two colonists side by side stay readable.
  const lift = (c.id % 3) * 12;
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff8e6';
  ctx.strokeStyle = 'rgba(0,0,0,0.7)';
  ctx.lineWidth = 3;
  ctx.strokeText(c.name, c.px, c.py - 14 - lift + bob);
  ctx.fillText(c.name, c.px, c.py - 14 - lift + bob);
  ctx.font = '10px Georgia, serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.strokeText(c.task, c.px, c.py - 26 - lift + bob);
  ctx.fillText(c.task, c.px, c.py - 26 - lift + bob);
  ctx.lineWidth = 1;
  ctx.textAlign = 'left';
  // Hunger ring: a thin red arc when starving.
  if (c.hunger > 70) {
    ctx.strokeStyle = '#ff6b6b';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(c.px, c.py + bob, 13, -Math.PI / 2, -Math.PI / 2 + (c.hunger / 100) * Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 1;
  }
}

function drawBuildMenu(ctx, state, ui) {
  const x = PANEL_X;
  const y = MAP_Y - 14;
  const h = MAP_H + 14;
  ctx.fillStyle = '#3a2f22';
  roundRect(ctx, x, y, PANEL_W, h, 8);
  ctx.fill();
  ctx.fillStyle = '#ffd97a';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('🔨 Build Menu  (B)', x + 12, y + 24);
  ctx.fillStyle = '#c9b48a';
  ctx.font = '12px Georgia, serif';
  ctx.fillText('Click a building, then click a tile.', x + 12, y + 42);
  if (!ui.menuOpen) {
    ctx.fillStyle = '#f4e3c2';
    ctx.font = '13px Georgia, serif';
    ctx.fillText('Menu closed — press B to open.', x + 12, y + 70);
    return;
  }
  let rowY = y + 54;
  const rowH = 48;
  for (const key of BUILD_ORDER) {
    const def = BUILDINGS[key];
    const afford = canAfford(state, def.cost);
    const selected = ui.placing === key;
    ctx.fillStyle = selected ? '#6b4f2a' : '#4a3d2b';
    roundRect(ctx, x + 8, rowY, PANEL_W - 16, rowH - 6, 6);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd97a' : 'rgba(255,255,255,0.15)';
    ctx.stroke();
    ctx.font = '18px serif';
    ctx.fillText(def.icon, x + 16, rowY + 26);
    ctx.fillStyle = afford ? '#f4e3c2' : '#8a7a5e';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText(def.name, x + 44, rowY + 18);
    ctx.font = '11px Georgia, serif';
    ctx.fillStyle = '#c9b48a';
    ctx.fillText(summaryText(key), x + 44, rowY + 34);
    ctx.textAlign = 'right';
    ctx.fillStyle = afford ? '#ffd97a' : '#8a7a5e';
    ctx.font = '11px Georgia, serif';
    ctx.fillText(costText(key), x + PANEL_W - 16, rowY + 18);
    ctx.textAlign = 'left';
    ui.menuRows.push({ key, x: x + 8, y: rowY, w: PANEL_W - 16, h: rowH - 6 });
    rowY += rowH;
  }
  // Housing line at the foot of the menu.
  ctx.fillStyle = '#c9b48a';
  ctx.font = '12px Georgia, serif';
  ctx.fillText(`Colonists ${state.colonists.length} · Houses shelter ${state.colonists.length} of ${2 + 2 * state.world.buildings.filter((b) => b.key === 'house').length}`, x + 12, y + h - 12);
}

function canAfford(state, cost) {
  return Object.entries(cost).every(([res, n]) => (state.resources[res] || 0) >= n);
}

function drawBottomBar(ctx, state, ui) {
  const y = 684;
  ctx.fillStyle = '#3a2f22';
  ctx.fillRect(0, y, 1280, 116);
  ctx.fillStyle = '#ffd97a';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('Colony log', 16, y + 22);
  ctx.fillStyle = '#e8d9b8';
  ctx.font = '13px Georgia, serif';
  state.log.slice(-3).forEach((line, i) => ctx.fillText('• ' + line, 16, y + 44 + i * 18));
  // Selected tile info.
  const sel = ui.selectedTile;
  if (sel) {
    const t = state.world.tiles[sel.y][sel.x];
    ctx.fillStyle = '#ffd97a';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText(`Tile (${sel.x}, ${sel.y}) — ${t.building ? BUILDINGS[t.building.key].name : t.kind}`, 700, y + 22);
    ctx.fillStyle = '#e8d9b8';
    ctx.font = '13px Georgia, serif';
    if (t.building) {
      const b = t.building;
      const def = BUILDINGS[b.key];
      ctx.fillText(def.desc, 700, y + 44);
      ctx.fillText(`Workers: ${b.workers.map((w) => w.name).join(', ') || 'none'}`, 700, y + 62);
    } else {
      ctx.fillText('Open ground. Pick a building from the menu, then click here to build.', 700, y + 44);
    }
  } else {
    ctx.fillStyle = '#c9b48a';
    ctx.font = '13px Georgia, serif';
    ctx.fillText('Click a tile to inspect it. Click a building in the menu to place it.', 700, y + 22);
  }
  ctx.fillStyle = '#c9b48a';
  ctx.font = '12px Georgia, serif';
  ctx.fillText(`Goal: survive to Day ${WIN_DAY} · Food feeds colonists · Bread feeds 3 · Tools speed all work`, 16, y + 100);
}

function drawPausedBadge(ctx) {
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = '#ffd97a';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('⏸ Paused', 640, 400);
  ctx.fillStyle = '#f4e3c2';
  ctx.font = '18px Georgia, serif';
  ctx.fillText('Press Space to resume', 640, 436);
  ctx.textAlign = 'left';
}

function drawTitleOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(20,14,8,0.72)';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = '#ffd97a';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Emberfall Colony', 640, 300);
  ctx.fillStyle = '#f4e3c2';
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Found a settlement. Feed it. House it. Survive 30 days.', 640, 344);
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Click a building in the Build Menu, then click a tile to place it.', 640, 380);
  ctx.fillText('Colonists work on their own — your job is the plan.', 640, 406);
  ctx.fillStyle = '#ffd97a';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('Click anywhere to begin', 640, 470);
  ctx.textAlign = 'left';
}

function drawEndOverlay(ctx, state) {
  ctx.fillStyle = state.won ? 'rgba(20,40,16,0.78)' : 'rgba(40,14,8,0.78)';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = state.won ? '#a8e6a1' : '#ff9d9d';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.won ? '🏆 The Colony Survives!' : '💀 Emberfall Has Fallen', 640, 300);
  ctx.fillStyle = '#f4e3c2';
  ctx.font = '20px Georgia, serif';
  ctx.fillText(state.overText, 640, 344);
  ctx.font = '17px Georgia, serif';
  ctx.fillText(`Days survived: ${state.stats.daysSurvived} · Buildings raised: ${state.stats.built} · Colonists: ${state.colonists.length}`, 640, 384);
  ctx.fillText('Press R to found a new colony', 640, 424);
  ctx.textAlign = 'left';
}
