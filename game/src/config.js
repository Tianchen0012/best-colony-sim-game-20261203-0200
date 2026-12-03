// Emberfall Colony — configuration: tuning, building catalogue, colonist names.
// One clear job: every number and name the sim uses lives here, nowhere else.

export const TILE = 48;
export const COLS = 20;
export const ROWS = 12;
export const MAP_X = 16;
export const MAP_Y = 92;
export const MAP_W = COLS * TILE; // 960
export const MAP_H = ROWS * TILE; // 576
export const PANEL_X = 992;
export const PANEL_W = 272;
export const DAY_SECONDS = 30; // one in-game day at 1x speed
export const DAYS_PER_SEASON = 5;
export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const WIN_DAY = 30;

export const COLONIST_NAMES = ['Mara', 'Joren', 'Tamsin', 'Edda', 'Brin', 'Kofi', 'Sable', 'Odo'];
export const COLONIST_COLORS = ['#e8b04b', '#7fb069', '#e07a5f', '#81b29a', '#f2cc8f', '#b5838d', '#90be6d', '#f28482'];

// Building catalogue. cost: resources spent on placement. workers: colonists it
// can employ. produces: what a staffed building makes per production tick.
// needs: inputs consumed per tick (a chain: Farm -> Mill -> Bakery, Mine -> Forge).
export const BUILDINGS = {
  house: {
    name: 'House', key: 'house', icon: '⌂', color: '#c98f4e', roof: '#8a5a2b',
    cost: { wood: 10 }, workers: 0, desc: 'Houses 2 colonists. Rest restores energy.',
  },
  farm: {
    name: 'Farm', key: 'farm', icon: '🌾', color: '#d9a441', roof: '#8a6d1f',
    cost: { wood: 8 }, workers: 1, produces: { wheat: 1 }, desc: 'Grows wheat. Needs a worker.',
  },
  mill: {
    name: 'Mill', key: 'mill', icon: '⚙', color: '#b08968', roof: '#6c5844',
    cost: { wood: 12, stone: 6 }, workers: 1, needs: { wheat: 1 }, produces: { flour: 1 },
    desc: 'Mills wheat into flour.',
  },
  bakery: {
    name: 'Bakery', key: 'bakery', icon: '🍞', color: '#e07a5f', roof: '#7a3b2e',
    cost: { wood: 10, stone: 8 }, workers: 1, needs: { flour: 1 }, produces: { bread: 1 },
    desc: 'Bakes flour into bread. Bread feeds 3.',
  },
  lumber: {
    name: 'Lumber Camp', key: 'lumber', icon: '🪓', color: '#7fb069', roof: '#3e6b2f',
    cost: { wood: 5 }, workers: 1, produces: { wood: 1 }, desc: 'Fells trees for wood.',
  },
  mine: {
    name: 'Mine', key: 'mine', icon: '⛏', color: '#6c757d', roof: '#343a40',
    cost: { wood: 5, stone: 5 }, workers: 1, produces: { ore: 1 }, desc: 'Digs ore from rock.',
  },
  forge: {
    name: 'Forge', key: 'forge', icon: '🔨', color: '#495057', roof: '#212529',
    cost: { stone: 10, ore: 5 }, workers: 1, needs: { ore: 1 }, produces: { tools: 1 },
    desc: 'Smelts ore into tools. Tools speed all work.',
  },
  workshop: {
    name: 'Workshop', key: 'workshop', icon: '🧰', color: '#9c6644', roof: '#5e3a1e',
    cost: { wood: 15 }, workers: 1, needs: { wood: 2 }, produces: { gold: 1 },
    desc: 'Crafts goods to sell for gold.',
  },
  granary: {
    name: 'Granary', key: 'granary', icon: '🏺', color: '#dda15e', roof: '#7f4f24',
    cost: { wood: 10, stone: 5 }, workers: 0, desc: 'Stores harvest. Food spoils slower.',
  },
  well: {
    name: 'Well', key: 'well', icon: '💧', color: '#4cc9f0', roof: '#1d6f8e',
    cost: { stone: 5 }, workers: 0, desc: 'Waters nearby farms. +1 wheat each.',
  },
};

export const BUILD_ORDER = ['house', 'farm', 'mill', 'bakery', 'lumber', 'mine', 'forge', 'workshop', 'granary', 'well'];

export const RESOURCE_LABELS = {
  wood: 'Wood', stone: 'Stone', food: 'Food', gold: 'Gold',
  wheat: 'Wheat', flour: 'Flour', bread: 'Bread', ore: 'Ore', tools: 'Tools',
};
export const RESOURCE_ICONS = {
  wood: '🪵', stone: '🪨', food: '🍎', gold: '🪙',
  wheat: '🌾', flour: '🥡', bread: '🍞', ore: '⛏', tools: '🔧',
};
export const RESOURCE_ORDER = ['wood', 'stone', 'food', 'gold', 'wheat', 'flour', 'bread', 'ore', 'tools'];

// Daily events: name, flavour line, effect applied at dawn.
export const EVENTS = [
  { id: 'trader', name: 'Wandering Trader', text: 'A trader buys 10 food for 12 gold.', effect: { food: -10, gold: 12 }, need: { food: 10 } },
  { id: 'harvest', name: 'Bountiful Harvest', text: 'Wild berries abound. +15 food.', effect: { food: 15 } },
  { id: 'wolves', name: 'Wolves at Night', text: 'Wolves raid the stores. −8 food.', effect: { food: -8 } },
  { id: 'settler', name: 'A Settler Arrives', text: 'A traveller joins the colony.', effect: { settler: 1 } },
  { id: 'coldsnap', name: 'Cold Snap', text: 'Frost bites the fields. Farms idle today.', effect: { coldSnap: 1 } },
  { id: 'rain', name: 'Good Rain', text: 'Rain soaks the fields. Farms +1 wheat today.', effect: { rain: 1 } },
  { id: 'quiet', name: 'A Quiet Day', text: 'Nothing stirs beyond the palisade.', effect: {} },
];
